/* 真實 3D 模型（GLB）載入與骨架動畫
   - 模型放在 game/public/models/，並在 models.json 登記；沒登記的好漢自動用程式模型
   - 支援 Mixamo 標準骨架命名（mixamorig:RightArm 等）與常見的 upperarm_r / thigh_l 命名
   - 動作沿用程式動畫的姿勢參數：每節骨頭「對準」目標方向，所以不同模型比例都能套用 */
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {HEROES} from '../sim/data.js';
import {buildWeapon} from './models.js';

export const HERO_IDS=['wusong','luzhishen','linchong','likui','huarong','yanqing','songjiang'];
export const glb={templates:[],version:0,manifest:null};
const TARGET_H=118; // 遊戲裡角色身高（單位：遊戲座標），之後再乘上好漢體型 sc

/* 骨頭名稱辨識 */
function boneRole(name){
 let n=name.replace(/^.*[:|]/,'').replace(/^mixamorig/i,'').toLowerCase();
 let side='';
 if(/^left|left$/.test(n)||/(^|[_.\s])l([_.\s]|$)/.test(n))side='L';
 else if(/^right|right$/.test(n)||/(^|[_.\s])r([_.\s]|$)/.test(n))side='R';
 n=n.replace(/left|right/g,'').replace(/(^|[_.\s])(l|r)(?=[_.\s]|$)/g,'$1').replace(/[_.\s]/g,'');
 const part=/^(hips|pelvis)$/.test(n)?'hips':/^spine0?$|^spine1$|^spine01$/.test(n)?'spine':/^(chest|spine2|spine02|spine3|upperchest)$/.test(n)?'chest':/^neck/.test(n)?'neck':/^head$/.test(n)?'head':
  /^(upperarm|arm)$/.test(n)?'arm':/^(forearm|lowerarm)$/.test(n)?'fore':/^hand$/.test(n)?'hand':/^(upleg|thigh|upperleg)$/.test(n)?'thigh':/^(leg|calf|shin|lowerleg)$/.test(n)?'shin':/^foot$/.test(n)?'foot':'';
 return part?(side&&!['hips','spine','chest','neck','head'].includes(part)?part+side:part):'';
}
function findBones(root){
 const B={};root.traverse(o=>{if(!o.isBone)return;const r=boneRole(o.name);if(r&&!B[r])B[r]=o});return B}

/* 讀取 models.json，逐一載入；每載好一位就呼叫 onEach(好漢編號) */
export async function loadHeroModels(onEach){
 let man=null;try{const r=await fetch('./models/models.json',{cache:'no-cache'});if(r.ok)man=await r.json()}catch(_){}
 glb.manifest=man;if(!man)return;
 const loader=new GLTFLoader();
 for(let i=0;i<HERO_IDS.length;i++){const cfg=man[HERO_IDS[i]];if(!cfg||!cfg.file)continue;
  try{const gltf=await loader.loadAsync('./models/'+cfg.file);const t=prepare(gltf.scene,cfg);if(t){glb.templates[i]=t;glb.version++;onEach&&onEach(i)}}
  catch(err){console.warn('模型載入失敗',cfg.file,err)}}
}
function prepare(scene,cfg){
 scene.updateMatrixWorld(true);
 const B=findBones(scene);
 const need=['hips','armR','foreR','handR','armL','foreL','handL','thighR','shinR','thighL','shinL'];
 const miss=need.filter(k=>!B[k]);if(miss.length){console.warn('模型骨架缺少：',miss.join(','));return null}
 const box=new THREE.Box3().setFromObject(scene),h=box.max.y-box.min.y;if(!(h>0))return null;
 return {scene,scale:(cfg.height||TARGET_H)/h,minY:box.min.y,yaw:(cfg.yaw||0)*Math.PI/180,cfg};
}

/* 建立一位好漢的模型實例（介面和程式模型相同，pose.js 可以共用） */
export function buildGlbHero(hi){
 const T=glb.templates[hi];if(!T)return null;
 const Hh=HEROES[hi],root=new THREE.Group(),pivot=new THREE.Group(),inner=new THREE.Group();
 root.add(pivot);pivot.position.y=55;pivot.add(inner);inner.position.y=-55;
 const holder=new THREE.Group();inner.add(holder);
 const body=cloneSkinned(T.scene);holder.add(body);
 holder.rotation.y=Math.PI/2+T.yaw;holder.scale.setScalar(T.scale);holder.position.y=-T.minY*T.scale;
 const mats=[];
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
  const cl=m=>{const c=m.clone();c.transparent=true;mats.push(c);return c};o.material=Array.isArray(o.material)?o.material.map(cl):cl(o.material)}});
 const B=findBones(body),rest=new Map();body.traverse(o=>{if(o.isBone)rest.set(o,o.quaternion.clone())});
 const ms=[];const reg={add:m=>{ms.push(m);m.transparent=true;mats.push(m);return m}};
 const hA=new THREE.Group(),hB=new THREE.Group();inner.add(hA);inner.add(hB);
 const wpn=Hh.wk==='fist'?{tip:Object.assign(new THREE.Object3D(),{}),g:null}:buildWeapon(Hh.wk,hA,reg);if(!wpn.g)hA.add(wpn.tip);if(Hh.wk==='axe')buildWeapon('axe',hB,reg,1);
 root.scale.setScalar(Hh.sc);
 return {kind:'glb',root,pivot,inner,body,B,rest,hA,hB,tip:wpn.tip,mats,cur:{},hero:hi,ver:glb.version};
}

/* 每幀把姿勢參數套到骨頭上 */
const _m=new THREE.Matrix4(),_inv=new THREE.Matrix4(),_p=new THREE.Vector3(),_c=new THREE.Vector3(),_q=new THREE.Quaternion(),_pq=new THREE.Quaternion(),_s=new THREE.Vector3(),_d=new THREE.Vector3(),_cur=new THREE.Vector3(),_rot=new THREE.Quaternion();
function rel(o,pos,quat){_m.multiplyMatrices(_inv,o.matrixWorld);_m.decompose(pos||_p,quat||_q,_s)}
function aim(bone,child,dx,dy,dz){
 if(!bone||!child)return;
 rel(bone,_p,_q);const bq=_q.clone();rel(child,_c,_pq);
 _cur.subVectors(_c,_p).normalize();_d.set(dx,dy,dz).normalize();
 _rot.setFromUnitVectors(_cur,_d);
 bone.parent.updateWorldMatrix(true,false);_m.multiplyMatrices(_inv,bone.parent.matrixWorld);_m.decompose(_c,_pq,_s);
 bone.quaternion.copy(_pq.invert().multiply(_rot.multiply(bq)));
 bone.updateWorldMatrix(false,true);
}
const dir=(a,z)=>[Math.sin(a),-Math.cos(a),z];
export function poseGlb(m,c){
 for(const [b,q] of m.rest)b.quaternion.copy(q);
 m.root.updateWorldMatrix(true,true);_inv.copy(m.inner.matrixWorld).invert();
 const B=m.B,spineTop=B.neck||B.chest,spineBase=B.spine||B.hips;
 if(spineBase&&spineTop&&spineBase!==spineTop)aim(spineBase,spineTop,-Math.sin(c.lean),Math.cos(c.lean),0);
 aim(B.armR,B.foreR,...dir(c.sA,.22));aim(B.foreR,B.handR,...dir(c.sA+c.eA,.08));
 aim(B.armL,B.foreL,...dir(c.sB,-.22));aim(B.foreL,B.handL,...dir(c.sB+c.eB,-.08));
 aim(B.thighR,B.shinR,...dir(c.lA,.05));aim(B.shinR,B.footR,...dir(c.lA+c.kA,.05));
 aim(B.thighL,B.shinL,...dir(c.lB,-.05));aim(B.shinL,B.footL,...dir(c.lB+c.kB,-.05));
 /* 兵器跟著手骨走，角度沿用程式模型的慣例 */
 rel(B.handR,_p);m.hA.position.copy(_p);m.hA.rotation.set(0,0,c.sA+c.eA+c.wr);
 rel(B.handL,_p);m.hB.position.copy(_p);m.hB.rotation.set(0,0,c.sB+c.eB+c.wB);
}
