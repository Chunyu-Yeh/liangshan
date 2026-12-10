import {TAU,ease,lerp} from '../sim/util.js';
import {HEROES,MOVES} from '../sim/data.js';
import {G} from '../sim/G.js';
import {W} from './canvas.js';
import {scene} from './scene.js';
import {buildHero} from './models.js';
import {buildGlbHero,poseGlb,glb} from './glbHero.js';
import {isInv} from '../sim/state.js';
/* ========== 姿勢（程序動畫） ========== */
export const PK=['lean','by','sA','eA','sB','eB','wr','wB','lA','kA','lB','kB','spin','roll','hd'];
export function idleOf(wk){
 const b={lean:-.08,by:-2,sA:.5,eA:.8,sB:.4,eB:.9,wr:1,wB:0,lA:.2,kA:-.35,lB:-.2,kB:-.25,spin:0,roll:0,hd:0};
 if(wk==='fist')Object.assign(b,{sA:.85,eA:1.95,sB:.7,eB:1.9,wr:0});
 else if(wk==='staff')Object.assign(b,{sA:.7,eA:.75,wr:1,sB:.9,eB:.8});
 else if(wk==='spear')Object.assign(b,{sA:.9,eA:.55,wr:.1,sB:1.1,eB:.5});
 else if(wk==='bow')Object.assign(b,{sA:1.1,eA:.25,wr:0,sB:.4,eB:1.2});
 else if(wk==='axe')Object.assign(b,{sA:.5,eA:1.1,wr:.8,sB:.6,eB:1.1,wB:.8});
 else Object.assign(b,{sA:.5,eA:.7,wr:1});
 return b}
export const POSE={
 jab:[{sA:1.1,eA:1.6,wr:.3,lean:.05},{sA:1.55,eA:.05,wr:0,lean:-.25}],
 slash:[{sA:2.9,eA:.3,wr:.4,lean:.15},{sA:.45,eA:.1,wr:.2,lean:-.35,by:-6}],
 upswing:[{sA:.1,eA:.2,wr:.2,by:-8,lean:-.1},{sA:3.1,eA:0,wr:.1,lean:.2}],
 low:[{by:-18,lean:-.3,sA:.6,eA:.3,wr:.8,lA:.7,kA:-1.4,lB:-.4,kB:-1.2},{by:-22,lean:-.45,sA:1.4,eA:0,wr:0,lA:.8,kA:-1.4,lB:-.5,kB:-1.2}],
 bigswing:[{sA:3.5,eA:.4,wr:.6,lean:.35,lA:.5,kA:-.5,lB:-.5},{sA:.2,eA:0,wr:.1,lean:-.5,by:-10,lA:.9,kA:-.3,lB:-.7}],
 upbig:[{by:-18,sA:.2,eA:.4,wr:.2,lean:-.2,lA:.7,kA:-1.4,lB:.2,kB:-1.4},{by:8,sA:3.2,eA:0,wr:0,lean:.25,lA:.1,kA:0,lB:-.2,kB:0}],
 dsplit:[{by:-16,sA:.6,eA:.4,wr:1.2,lA:.9,kA:-1.5,lB:-.9,kB:-.3},{by:-20,spin:TAU,sA:1.6,eA:0,wr:0,lA:1.2,kA:-.2,lB:-1.2,kB:-.2}],
 spin:[{sA:1.6,eA:.2,wr:.2,sB:1.6,eB:.2,lA:.8,kA:-1.5,lB:.6,kB:-1.5},{spin:TAU,sA:1.6,eA:.2,wr:.2,sB:1.6,eB:.2,lA:.8,kA:-1.5,lB:.6,kB:-1.5}],
 back:[{lA:.3,kA:-1.8,lean:-.2},{lA:-1.6,kA:0,lean:-.5,sA:-.6,eA:.2,wr:-.3}],
 stomp:[{lA:1,kA:-2,lB:.9,kB:-2,sA:2.4,eA:.5,wr:.4,by:10},{lA:.05,kA:0,lB:-.05,kB:0,sA:.15,eA:0,wr:0,by:-4}],
 dash:[{lean:.1,sA:.8,eA:1.6},{lean:-.55,sA:1.57,eA:0,wr:0,lA:1,kA:-.6,lB:-1,kB:-.2}],
 rise:[{by:-12,sA:.3,eA:.5},{roll:0,spin:TAU*2,sA:3,eA:0,wr:0,sB:2.8,eB:0,lA:.4,kA:-.8,lB:-.3,kB:-.8}],
 pound:[{sA:3.2,eA:.4,wr:.4,by:6,lean:.3},{sA:.1,eA:0,wr:.05,by:-18,lean:-.6,lA:1,kA:-1.4,lB:-.8,kB:-.5}],
 throw:[{sA:3,eA:.8,lean:.3},{sA:1.3,eA:0,lean:-.3}],
 shoot:[{sA:1.57,eA:0,wr:0,sB:1.5,eB:2.6,lean:-.05},{sA:1.57,eA:0,wr:0,sB:1.2,eB:.4,lean:-.1}],
 counter:[{sA:1.2,eA:1.3,wr:1,sB:1.2,eB:1.3,by:-10,lean:.15},{sA:1.2,eA:1.3,wr:1,sB:1.2,eB:1.3,by:-10,lean:.15}],
 flurry:[{sA:1.4,eA:1.2},{sA:1.6,eA:0,lean:-.3}],
 heal:[{sA:2.6,eA:.2,sB:2.6,eB:.2,by:6},{sA:2.7,eA:.1,sB:2.7,eB:.1,by:10}],
 grab:[{sA:1.6,eA:.2,sB:1.6,eB:.2,lean:-.4},{sA:3.2,eA:.3,sB:3.2,eB:.3,lean:.5}]};
export const SPEARP={slash:[{sA:1,eA:1.6,wr:.1,lean:.1},{sA:1.57,eA:0,wr:0,lean:-.35,lA:.7,lB:-.6}],bigswing:[{sA:1.1,eA:1.9,wr:0,lean:.3,lA:.4,lB:-.4},{sA:1.6,eA:0,wr:0,lean:-.6,by:-10,lA:1,kA:-.4,lB:-.9}],dash:[{sA:1.1,eA:1.6,wr:0},{sA:1.6,eA:0,wr:0,lean:-.6,lA:1,kA:-.6,lB:-1,kB:-.2}]};
export const FISTP={slash:[{lA:.9,kA:-1.7,lean:.1,sA:1,eA:1.8},{lA:1.65,kA:0,lean:.35,sA:.6,eA:1.8}],upswing:[{sA:.3,eA:2.3,by:-10},{sA:2.9,eA:.3,lean:.15}],low:[{by:-18,lA:.6,kA:-1.4,lB:-.4,kB:-1.3},{by:-24,lA:1.45,kA:0,lB:-.5,kB:-1.3,lean:.1}],bigswing:[{sA:.2,eA:2.4,lean:.35},{sA:1.6,eA:0,lean:-.55,lA:.9,lB:-.7}]};
export function blendP(a,b,t){const o={};for(const k of PK)o[k]=lerp(a[k],b[k],t);return o}
export function poseFor(e){
 const Hh=HEROES[e.hero],idle=idleOf(Hh.wk);let P=Object.assign({},idle),snap=.35;
 const t=G.frame;
 if(e.ldg){Object.assign(P,{sA:3,eA:.1,sB:3,eB:.1,lA:-.15,kA:-.5,lB:.15,kB:-.7,lean:.1,wr:0});return [P,.4]}
 if(e.hs>0){
  if(e.hsMax>14){e.roll+=(e.kx*e.f>0?-.32:.32);Object.assign(P,{sA:2.5,eA:.6,sB:2,eB:.4,lA:.8,kA:-.6,lB:-.5,kB:-.9,roll:e.roll})}
  else Object.assign(P,{lean:.45,hd:.3,sA:.2,eA:.6,by:-4});
  return [P,.5]}
 e.roll=0;
 if(e.dg){const D=e.dg==='spot'?24:26,p=e.df/D;
  if(e.dg==='roll')Object.assign(P,{by:-24,roll:-TAU*p*(e.ddx===e.f?1:-1),lA:1.2,kA:-2,lB:1,kB:-2,lean:-.6});
  else if(e.dg==='air')Object.assign(P,{lA:1.1,kA:-1.8,lB:.9,kB:-1.8,lean:-.4,roll:-.6*Math.sin(p*Math.PI)});
  else Object.assign(P,{by:-14,lean:.35,hd:-.2});
  return [P,.5]}
 if(e.lag){Object.assign(P,{by:-16,lA:.8,kA:-1.5,lB:-.4,kB:-1.3,lean:-.2});return [P,.5]}
 if(e.pend){const W=(Hh.wk==='fist'&&FISTP.bigswing?FISTP.bigswing:POSE.bigswing)[0];return [blendP(P,Object.assign({},idle,W),Math.min(1,e.pend/10)*.5),.4]}
 if(e.mv){
  const M=MOVES[e.hero],m=M[e.mv];let pk=(Hh.wk==='fist'&&FISTP[m.p])?FISTP[m.p]:(Hh.wk==='spear'&&SPEARP[m.p])?SPEARP[m.p]:POSE[m.p]||POSE.slash;
  const Wp=Object.assign({},idle,pk[0]),Ap=Object.assign({},idle,pk[1]);
  const f=e.mf,a0=Math.max(1,m.a0),a1=m.a1;
  if(e.cg){P=Object.assign({},Wp);P.by+=Math.sin(t*1.7)*1.5;return [P,.5]}
  if(f<a0)P=blendP(idle,Wp,ease(f/a0));
  else if(f<=a1)P=blendP(Wp,Ap,ease(Math.min(1,(f-a0+1)/(a1-a0+1))));
  else{const A2=Object.assign({},Ap,{spin:Ap.spin%TAU,roll:Ap.roll%TAU});P=blendP(A2,idle,ease(Math.min(1,(f-a1)/Math.max(1,m.d-a1))))}
  if(m.p==='flurry'&&f>=a0&&f<=a1){P.sA=1.3+Math.abs(Math.sin(f*.6))*.4;P.eA=Math.abs(Math.cos(f*.6))*1.2;P.sB=1.3+Math.abs(Math.cos(f*.6))*.4;P.eB=Math.abs(Math.sin(f*.6))*1.2}
  if(e.mv==='downA'&&f>a1-4)P.spin=0;
  if(e.mv==='sup'&&e.hero===3){P.spin=f*.55}
  return [P,.6]}
 if(!e.ground){
  const up=e.vy>0;Object.assign(P,up?{lA:.9,kA:-1.5,lB:-.1,kB:-.9,by:4}:{lA:.4,kA:-.6,lB:-.3,kB:-.4,by:0});
  if(e.jumps<HEROES[e.hero].jn-1&&up&&e.vy>8)P.roll=-(1-e.vy/17)*TAU*.0;
  return [P,.3]}
 if(Math.abs(e.vx)>1){const s=t*.38*Math.min(1.3,Math.abs(e.vx)/7),k=Math.sin(s);
  Object.assign(P,{lA:k*1,kA:-.3-Math.max(0,-Math.cos(s))*1.3,lB:-k*1,kB:-.3-Math.max(0,Math.cos(s))*1.3,lean:-.3,by:-3+Math.abs(Math.cos(s))*4});
  if(Hh.wk==='fist'){P.sA=.6+k*.4;P.sB=.6-k*.4}else P.sB=.2-k*.5;
  return [P,.35]}
 P.by+=Math.sin(t*.08)*1.2;return [P,.25]
}
export const models=new Map();
/* 釋放模型：GLB 的幾何體是共用的，只釋放複製出來的材質；程式模型全部釋放 */
export function disposeModel(m){
 if(!m)return;m.root.removeFromParent();
 const seen=new Set();
 m.root.traverse(o=>{if(!o.isMesh)return;const shared=m.kind==='glb'&&o.isSkinnedMesh;if(!shared&&o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}});
 for(const mt of m.mats||[]){if(mt.map&&m.kind!=='glb')mt.map.dispose();mt.dispose()}
}
export function makeModel(hi){return buildGlbHero(hi)||buildHero(hi)}
export function modelFor(e){let m=models.get(e);if(!m||m.hero!==e.hero||(m.kind!=='glb'&&glb.templates[e.hero])){disposeModel(m);m=makeModel(e.hero);scene.add(m.root);models.set(e,m)}return m}
export function dropModel(e){const m=models.get(e);if(m){disposeModel(m);models.delete(e)}}
export function applyPose(m,e){
 const [P,s]=poseFor(e),c=m.cur;
 for(const k of PK){if(c[k]===undefined)c[k]=P[k];if(k==='spin'||k==='roll')c[k]=P[k];else c[k]+=(P[k]-c[k])*s}
 const sc=HEROES[e.hero].sc;let jx=0;if(e.hstop>0&&e.hs>0)jx=(Math.random()-.5)*8;
 m.root.position.set(e.x+jx,e.y+c.by*sc,e.ldg?40:0);
 m.root.rotation.y=(e.f>0?-.42:Math.PI+.42)+c.spin;m.root.scale.set(sc,sc,sc*(e.f>0?1:-1));
 m.pivot.rotation.z=c.roll;
 if(m.kind==='glb')poseGlb(m,c);else{m.torso.rotation.z=c.lean;m.head.rotation.z=c.hd;
 m.arms[0].sh.rotation.z=c.sA;m.arms[0].el.rotation.z=c.eA;m.arms[0].hand.rotation.z=c.wr;
 m.arms[1].sh.rotation.z=c.sB;m.arms[1].el.rotation.z=c.eB;m.arms[1].hand.rotation.z=c.wB;
 m.legs[0].hip.rotation.z=c.lA;m.legs[0].knee.rotation.z=c.kA;m.legs[1].hip.rotation.z=c.lB;m.legs[1].knee.rotation.z=c.kB;}
 const op=isInv(e)&&(G.frame>>2)%2?.45:1;for(const mt of m.mats)mt.opacity=op;
 m.root.visible=!(e.st<=0||e.dead);
}

