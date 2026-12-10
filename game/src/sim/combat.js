import {BZ,DECAY,EDGE,GRAV,HEROES,KBC,MOVES,PJ,STUN} from './data.js';
import {clamp} from './util.js';
import {startMove} from './physics.js';
import {G} from './G.js';


import {isInv,startFinish} from './state.js';
/* ========== 命中 ========== */
export function boxes(a){
 if(!a.mv||a.dead||a.st<=0||a.cg)return[];const m=MOVES[a.hero][a.mv];if(!m||!m.h)return[];
 const sc=HEROES[a.hero].sc,out=[];
 m.h.forEach((h,i)=>{if(a.mf>=h.f0&&a.mf<=h.f1)out.push({x:a.x+h.x*a.f*sc,y:a.y+h.y*sc,r:h.r*sc,h,i:h.grp!=null?'g'+h.grp:i})});return out}
export function touch(b,v){const sc=HEROES[v.hero].sc,y0=v.ldg?v.y:v.y,cx=clamp(b.x,v.x-22*sc,v.x+22*sc),cy=clamp(b.y,y0,y0+110*sc);return (b.x-cx)**2+(b.y-cy)**2<=b.r*b.r}
export function lethal(x,y,kx,ky,n){let vy=0;for(let i=0;i<n;i++){vy=Math.max(vy-GRAV,-15);x+=kx;y+=vy+ky;kx*=DECAY;ky*=DECAY;if(x<BZ.l||x>BZ.r||y>BZ.t||y<BZ.b)return true;if(y<=0&&y>-40&&Math.abs(x)<EDGE&&vy+ky<0)return false}return false}
export function applyHit(v,a,h,dir,mult,key){
 v.hit.push(key);if(v.hit.length>80)v.hit.splice(0,40);
 if(v.mv==='neu'&&HEROES[v.hero].ctr&&v.mf>=MOVES[v.hero].neu.ctr[0]&&v.mf<=MOVES[v.hero].neu.ctr[1]){
  G.events.push({t:'counter',e:v});startMove(v,'ctr2');v.f=dir>0?-1:1;v.inv=20;v.hstop=10;if(a&&G.mode!=='online')a.hstop=10;
  G.fx.push({k:'txt',x:v.x,y:v.y+150,t:0,txt:'回馬槍！',c:'#ffd76a'});G.fx.push({k:'spark',x:v.x,y:v.y+60,t:0,big:1});return}
 let A=h.d*mult;if(v.bf.shd)A*=.5;A=Math.round(A*10)/10;
 const D=v.pc,Wm=HEROES[v.hero].wm;
 let K=((D/10+D*A/20)*Wm*1.4+18)*h.g+h.b;if(v.bf.shd)K*=.75;
 v.pc=Math.min(999,v.pc+A);
 let ang=h.a;if(v.ground&&ang<0)ang=30;
 const rad=ang*Math.PI/180,v0=K*KBC;
 v.kx=Math.cos(rad)*v0*dir;v.ky=Math.sin(rad)*v0;v.vx=0;v.vy=0;
 v.hs=Math.floor(K*STUN);v.hsMax=v.hs;v.mv='';v.dg='';v.cg=0;v.pend=0;v.ldg=0;v.lag=0;v.ff=0;
 if(v.ky>1||K>40)v.ground=false;
 v.usedUp=v.usedSide=v.usedAD=0;v.roll=0;
 v.mt=Math.min(100,v.mt+A*1.2);
 let stop=Math.min(14,3+Math.floor(A*.45));
 const dead=lethal(v.x,v.y,v.kx,v.ky,v.hs+25)&&v.st>0;
 if(dead){stop=24;v.fz++;startFinish(v)}
 v.hstop=stop;if(a&&a.hstop!==undefined&&(G.mode!=='online'||a===G.me))a.hstop=stop;
 G.events.push({t:'hit',v,a,K,A,dead});
 G.shake=Math.max(G.shake,Math.min(26,K/9));
 G.fx.push({k:'spark',x:v.x+(a?Math.sign(a.x-v.x)*14:0),y:v.y+60,t:0,big:K>90});
}
export function checkHits(v,all){
 if(v.dead||v.st<=0)return;
 for(const a of all){
  if(a===v||a.st<=0)continue;
  if(isInv(v))return;
  for(const b of boxes(a)){const key=a.key+':'+a.ak+':'+b.i;if(v.hit.includes(key)||!touch(b,v))continue;
   const dir=b.h.rad?(v.x>=a.x?1:-1):a.f;const mult=(MOVES[a.hero][a.mv].sm?1+.6*a.chg/60:1)*(a.bf.pow?1.5:1);
   applyHit(v,a,b.h,dir,mult,key);
   if(isInv(v)||v.hs)break}
  for(const r of a.pj){const key=a.key+':p'+r.id,P=PJ[r.k];if(v.dead||v.hit.includes(key)||isInv(v))continue;
   if(touch({x:r.x,y:r.y,r:P.r},v)){applyHit(v,a,P,r.vx>0?1:-1,r.pw?1.5:1,key);r.life=0}}
 }
}
/* 連線時：自己的招打到遠端玩家，只做頓幀手感，傷害由對方自己算 */
export function confirmHits(a,all){
 for(const v of all){if(v===a||v.dead||v.st<=0||v.inv>0)continue;
  for(const b of boxes(a)){const key=v.key+':'+a.ak+':'+b.i;if(a.cf.includes(key)||!touch(b,v))continue;a.cf.push(key);if(a.cf.length>40)a.cf.splice(0,20);
   a.hstop=Math.min(14,3+Math.floor(b.h.d*.45));G.events.push({t:'hit',v:null,a,K:b.h.d*6,A:b.h.d,dead:false});G.fx.push({k:'spark',x:v.x,y:v.y+60,t:0})}}
}

