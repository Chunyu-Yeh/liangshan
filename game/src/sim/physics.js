import {BZ,DECAY,EDGE,GRAV,HEROES,MOVES,PJ,PL} from './data.js';
import {ko,respawn,supFx} from './state.js';

import {G} from './G.js';
import {clamp} from './util.js';
/* ========== 物理與操作 ========== */
export const dirOf=(i,dx)=>i.up?'u':i.down?'d':dx?'s':'n';
export function startMove(e,k){e.mv=k;e.mf=0;e.ak++;e.cg=0;e.chg=0;e.pend=0;e.trail=[];const m=MOVES[e.hero][k];if(m&&m.h)G.events.push({t:'swing',e})}
export function solidPush(e){
 for(const h of [12,55,100]){const y=e.y+h;if(y>=-2||y<-300)continue;
  const hw=y>=-60?EDGE:120+(y+300)/240*(EDGE-120);
  if(Math.abs(e.x)<hw+20){const s=e.x>=0?1:-1;e.x=s*(hw+20);if(e.vx*s<0)e.vx=0;if(e.kx*s<0)e.kx=-e.kx*.3}}
}
export function land(e,p){
 if(e.vy+e.ky<-9)G.events.push({t:'land',e});
 e.y=p.y;e.vy=0;e.ky=0;e.ground=true;e.onSolid=!!p.s;e.ff=0;
 e.jumps=HEROES[e.hero].jn-1+(e.bf.spd?1:0);e.usedUp=e.usedSide=e.usedAD=0;
 if(e.mv){const m=MOVES[e.hero][e.mv];if(m.air||e.mv==='up'){e.lag=m.land||12;e.mv=''}}
 if(e.dg==='air'){e.dg='';e.lag=6}
 if(e.hs>0){e.hs=0;e.lag=10}
}
export function step(e,inp){
 movePJ(e);
 if(e.dead>0){e.dead--;if(!e.dead&&e.st>0)respawn(e,true);return}
 if(e.st<=0)return;
 if(e.hstop>0){e.hstop--;return}
 const Hh=HEROES[e.hero],M=MOVES[e.hero];
 for(const k in e.bf)if(e.bf[k]>0)e.bf[k]--;
 if(e.inv>0)e.inv--;if(e.dcool>0)e.dcool--;if(e.lcool>0)e.lcool--;if(e.lag>0)e.lag--;
 if(Hh.regen&&e.pc>0&&++e.rg>=120){e.rg=0;e.pc--}
 e.mt=Math.min(100,e.mt+.06);
 const dx=(inp.right?1:0)-(inp.left?1:0);
 if(inp.atkP){e.ab=8;e.abDir=dirOf(inp,dx);e.abx=dx}
 if(inp.spP){e.sb=8;e.sbDir=dirOf(inp,dx);e.sbx=dx}
 if(inp.jumpP)e.jb=6;if(inp.dodgeP)e.db=6;if(inp.superP)e.ub=8;
 const buf=()=>{if(e.ab>0)e.ab--;if(e.sb>0)e.sb--;if(e.jb>0)e.jb--;if(e.db>0)e.db--;if(e.ub>0)e.ub--};

 /* 抓邊 */
 if(e.ldg){
  const s=e.ldg;e.lt++;e.vx=e.vy=e.kx=e.ky=0;
  const top=()=>{e.ldg=0;e.x=s*(EDGE-34);e.y=0;e.ground=true;e.onSolid=true};
  if(e.jb>0){e.ldg=0;e.vy=Hh.jmp;e.jb=0;e.lcool=20;e.x=s*(EDGE+20)}
  else if(e.ab>0||e.sb>0){top();startMove(e,'ledgeAtk');e.ab=e.sb=0}
  else if(e.lt<8){}/* 剛抓住邊緣的前幾幀不接受方向，避免還按著方向就立刻放手或爬上去 */
  else if((inp.up&&!e.lup)||(dx===-s&&e.ldx!==-s)){top();e.inv=Math.max(e.inv,12);e.lag=10}
  else if(inp.downP||(dx===s&&e.ldx!==s)||e.lt>300){e.ldg=0;e.lcool=30}
  e.ldx=dx;e.lup=inp.up;
  buf();return;
 }
 const canAct=!e.hs&&!e.mv&&!e.dg&&!e.lag&&!e.pend;
 /* 蓄力判斷：在地上按住攻擊超過 10 幀就變成猛擊 */
 if(e.pend){
  if(!e.ground){e.pend=0;e.ab=8}
  else if(inp.atk&&e.pend<10)e.pend++;
  else{
   const d=e.pdir,k=inp.atk?(d==='u'?'usmash':d==='d'?'dsmash':'fsmash'):(d==='u'?'utilt':d==='d'?'dtilt':d==='s'?'ftilt':'jab');
   if(e.pdx)e.f=e.pdx;const w=e.pend;startMove(e,k);
   if(inp.atk)e.cg=1;else e.mf=Math.max(0,Math.min(w-1,M[k].a0-2));
  }
 }
 if(e.cg){if(inp.atk&&e.chg<60)e.chg++;else e.cg=0}
 if(canAct||(e.hs===0&&!e.ground&&!e.mv&&!e.dg&&!e.pend)){
  if(e.ub>0&&e.mt>=100){startMove(e,'sup');e.mt=0;e.ub=0;supFx(e)}
  else if(e.db>0&&e.dcool<=0&&(e.ground||!e.usedAD)){
   e.db=0;e.df=0;G.events.push({t:'dodge',e});
   if(e.ground){e.dg=dx?'roll':'spot';e.ddx=dx;e.dcool=36}
   else{e.dg='air';e.usedAD=1;const uy=(inp.up?1:0)-(inp.down?1:0),l=Math.hypot(dx,uy)||1;e.vx=dx/l*13;e.vy=uy/l*13;e.kx*=.3;e.ky*=.3;e.ff=0}
  }
  else if(e.sb>0){
   const d=e.sbDir;e.sb=0;
   if(d==='u'){if(!e.usedUp){startMove(e,'up');e.usedUp=1;e.vy=0;e.ky=Math.max(0,e.ky)*.3;e.kx*=.3;if(e.sbx)e.f=e.sbx}}
   else if(d==='s'){if(e.ground||!e.usedSide){e.f=e.sbx;startMove(e,'side');if(!e.ground)e.usedSide=1}}
   else if(d==='d')startMove(e,e.ground?'down':'downA');
   else startMove(e,'neu');
  }
  else if(e.ab>0){
   const d=e.abDir;e.ab=0;
   if(e.ground){e.pend=1;e.pdir=d;e.pdx=e.abx}
   else startMove(e,d==='u'?'uair':d==='d'?'dair':d==='s'?(e.abx===e.f?'fair':'bair'):'nair');
  }
 }
 /* 跳 */
 if(e.jb>0&&!e.hs&&!e.dg&&!e.lag&&(!e.mv||e.pend)&&!e.cg){
  if(e.ground){G.events.push({t:'jump',e});e.vy=Hh.jmp;e.ground=false;e.jb=0;e.pend=0;e.jumps=Hh.jn-1+(e.bf.spd?1:0);if(dx)e.vx=dx*Hh.air}
  else if(e.jumps>0){G.events.push({t:'airjump',e});e.vy=Hh.jmp*.92;e.jumps--;e.jb=0;e.ff=0;e.kx*=.4;e.ky=Math.max(0,e.ky)*.4;if(dx){e.vx=dx*Hh.air;e.f=dx}G.fx.push({k:'ring',x:e.x,y:e.y,t:0})}
 }
 if(inp.downP&&!e.ground&&e.vy<3&&!e.hs)e.ff=1;
 if(inp.downP&&e.ground&&!e.onSolid&&!e.mv&&!e.pend)e.drop=10;
 /* 閃避 */
 if(e.dg){e.df++;const D=e.dg==='spot'?24:26;
  if(e.dg==='roll')e.vx=e.ddx*11*(1-e.df/D);
  if(e.dg==='air'){e.vx*=.88;e.vy*=.88}
  if(e.df>=D){e.dg='';if(e.ground)e.lag=4}}
 /* 移動 */
 const spd=Hh.spd*(e.bf.spd?1.3:1),air=Hh.air*(e.bf.spd?1.3:1);
 const free=!e.mv&&!e.dg&&!e.lag&&!e.pend;
 if(e.hs>0){e.hs--;e.vx=clamp(e.vx+dx*.15,-3,3);if(e.hs%2===0&&Math.hypot(e.kx,e.ky)>11)G.smoke.push({x:e.x,y:e.y+55,t:0,r:16+Math.random()*10})}
 else if(e.ground){
  const tgt=free?dx*spd:0;if(e.dg!=='roll')e.vx+=(tgt-e.vx)*(free?.3:.2);
  if(free&&dx)e.f=dx;
 }else if(e.dg!=='air'){const tgt=dx*air;e.vx+=clamp(tgt-e.vx,-.7,.7)}
 if(e.mv){const m=M[e.mv];
  if(!e.cg)e.mf++;
  if(m.mv)for(const v of m.mv)if(e.mf>=v[0]&&e.mf<=v[1]){if(v[2]!=null)e.vx=v[2]*e.f;if(v[3]!=null)e.vy=v[3]}
  if(m.pj)for(const p of m.pj)if(e.mf===p[0]&&e.pj.length<8&&G.events.push({t:'shoot',e}))e.pj.push({id:++e.pjc,k:p[1],x:e.x+p[2]*e.f,y:e.y+p[3],vx:p[4]*e.f,vy:p[5],life:PJ[p[1]].life,pw:e.bf.pow?1:0});
  if(m.heal&&e.mf===m.heal[0])e.pc=Math.max(0,e.pc-m.heal[1]);
  if(e.mf>=m.d){e.mv='';e.mf=0}
 }
 /* 重力 */
 const airDodging=e.dg==='air'&&e.df<14,mvY=e.mv&&M[e.mv].mv&&M[e.mv].mv.some(v=>v[3]!=null&&e.mf>=v[0]&&e.mf<=v[1]);
 if(!airDodging&&!mvY)e.vy=Math.max(e.vy-GRAV*(Hh.g||1),e.ff?-22:-15);
 const ox=e.x,oy=e.y;
 e.x+=e.vx+e.kx;e.y+=e.vy+e.ky;
 e.kx*=e.ground?.85:DECAY;e.ky*=DECAY;if(Math.abs(e.kx)<.3)e.kx=0;if(Math.abs(e.ky)<.3)e.ky=0;
 if(e.drop>0)e.drop--;
 const wasG=e.ground;e.ground=false;e.onSolid=false;
 if(e.vy+e.ky<=0)for(const p of PL){
  if(!p.s&&(e.drop>0||(inp.down&&!wasG&&!e.hs)))continue;
  if(e.x>p.x-12&&e.x<p.x+p.w+12&&oy>=p.y-.01&&e.y<=p.y){
   if(e.hs>0&&e.vy+e.ky<-13){e.y=p.y;e.ky=Math.abs(e.ky)*.45;e.vy=Math.abs(e.vy)*.3;e.hs=Math.floor(e.hs*.6);G.shake=Math.max(G.shake,6);G.fx.push({k:'ring',x:e.x,y:p.y,t:0})}
   else land(e,p);
   break}
 }
 solidPush(e);
 /* 抓邊：往下掉、靠近主擂台邊緣時自動抓住 */
 if(!e.ground&&!e.hs&&e.vy+e.ky<=0&&e.lcool<=0&&!e.dg&&(!e.mv||M[e.mv].air||(e.mv==='up'&&e.mf>12)))
  for(const s of [-1,1])if(s*e.x>EDGE-10&&s*e.x<EDGE+95&&e.y>-175&&e.y<-10){
   G.events.push({t:'grab',e});e.ldg=s;e.ldx=dx;e.lup=inp.up;e.x=s*(EDGE+24);e.y=-118;e.vx=e.vy=e.kx=e.ky=0;e.mv='';e.f=-s;e.lt=0;e.inv=Math.max(e.inv,30);
   e.jumps=Hh.jn-1+(e.bf.spd?1:0);e.usedUp=e.usedSide=e.usedAD=0;e.ff=0;break}
 if(e.x<BZ.l||e.x>BZ.r||e.y>BZ.t||e.y<BZ.b)ko(e);
 buf();
}
export function movePJ(e){for(const r of e.pj){r.x+=r.vx;r.vy-=PJ[r.k].gr;r.y+=r.vy;r.life--}e.pj=e.pj.filter(r=>r.life>0&&r.x>BZ.l&&r.x<BZ.r&&r.y>BZ.b)}

