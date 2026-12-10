/* 好漢頭像：共用主渲染器，畫到離屏目標再讀回，一幀只做一位，避免開場卡頓 */
import * as THREE from 'three';
import {HEROES} from '../sim/data.js';
import {mk} from '../sim/state.js';
import {renderer} from './scene.js';
import {makeModel,applyPose,disposeModel} from './pose.js';
import {portraits} from './hud.js';
export const menuShots=[];
const RW=160,RH=180,ps=new THREE.Scene(),pc=new THREE.PerspectiveCamera(30,RW/RH,1,3000);
ps.add(new THREE.HemisphereLight('#fff1dd','#3b2c52',1.6));{const dl=new THREE.DirectionalLight('#ffffff',1.8);dl.position.set(200,300,400);ps.add(dl)}
const rt=new THREE.WebGLRenderTarget(RW,RH);rt.texture.colorSpace=THREE.SRGBColorSpace;
const px=new Uint8Array(RW*RH*4);
let queue=[],busy=false,doneN=0,listeners=[];
export function onPortrait(fn){listeners.push(fn)}
export const portraitProgress=()=>[doneN,HEROES.length];
function grab(cam){
 renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(ps,cam);renderer.readRenderTargetPixels(rt,0,0,RW,RH,px);renderer.setRenderTarget(null);
 const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d'),img=g.createImageData(RW,RH);
 for(let y=0;y<RH;y++)img.data.set(px.subarray((RH-1-y)*RW*4,(RH-y)*RW*4),y*RW*4);g.putImageData(img,0,0);return c}
function shoot(i){
 const Hh=HEROES[i],m=makeModel(i);ps.add(m.root);
 const fake=mk({hero:i,ground:true,f:1,st:1});for(let k=0;k<3;k++)applyPose(m,fake);m.root.rotation.y=-.75;m.root.updateMatrixWorld(true);
 pc.position.set(0,78*Hh.sc,300);pc.lookAt(0,66*Hh.sc,0);menuShots[i]=grab(pc);
 pc.position.set(0,112*Hh.sc,190);pc.lookAt(0,100*Hh.sc,0);const head=grab(pc);
 const p=document.createElement('canvas');p.width=p.height=96;p.getContext('2d').drawImage(head,0,10,160,160,0,0,96,96);portraits[i]=p;
 disposeModel(m);
}
export function queuePortrait(i){if(!queue.includes(i))queue.push(i);if(busy)return;busy=true;
 const go=()=>{const j=queue.shift();if(j!==undefined){try{shoot(j)}catch(err){console.warn(err)}doneN=Math.min(HEROES.length,doneN+1);for(const f of listeners)f(j)}
  if(queue.length)requestAnimationFrame(go);else busy=false};requestAnimationFrame(go)}
export function queueAllPortraits(){HEROES.forEach((_,i)=>queuePortrait(i))}
