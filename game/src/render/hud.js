import * as THREE from 'three';
import {MOBILE,camera} from './scene.js';
import {FONT,H,SERIF,W,ctx} from './canvas.js';
import {G} from '../sim/G.js';
import {HEROES,ITEM_LIFE,MOVES,SUPN} from '../sim/data.js';
import {TAU,clamp} from '../sim/util.js';
import {PCOL,label} from '../sim/state.js';
/* ========== 2D 疊加層：投影、特效、HUD ========== */
export const V3=new THREE.Vector3();
export function proj(x,y,z){V3.set(x,y,z||0).project(camera);return [(V3.x+1)*W/2,(1-V3.y)*H/2]}
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
export const portraits=[];
export function pcColor(p){return p<35?'#ffffff':p<70?'#ffe27a':p<110?'#ffa24a':p<160?'#ff4b3a':'#c0101a'}
export function drawItem(it){
 const g=ctx,[sx,sy]=proj(it.x,it.y+(it.land?Math.sin((G.frame+it.id*23)*.08)*3+4:0));g.save();g.translate(sx,sy);g.scale(G.PPU*1.3,G.PPU*1.3);
 if(it.land&&it.t>ITEM_LIFE-180&&(G.frame>>2)%2)g.globalAlpha=.35;
 if(!it.land){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(-24,-62);g.lineTo(-10,-30);g.moveTo(24,-62);g.lineTo(10,-30);g.stroke();g.fillStyle='#b3261e';g.beginPath();g.arc(0,-62,26,Math.PI,0);g.fill();g.fillStyle='#d9a441';g.fillRect(-26,-63,52,3)}
 g.fillStyle=`rgba(255,215,106,${.25+.1*Math.sin(G.frame*.15)})`;g.beginPath();g.arc(0,-18,26,0,7);g.fill();
 const T=(t,c,sz)=>{g.fillStyle=c;g.font='900 '+sz+'px '+SERIF;g.textAlign='center';g.fillText(t,0,-12)};
 if(it.k===0){g.fillStyle='#7a4a24';g.beginPath();g.ellipse(0,-15,15,16,0,0,7);g.fill();g.fillRect(-7,-36,14,8);g.fillStyle='#b3261e';g.beginPath();g.ellipse(0,-37,10,5,0,0,7);g.fill();g.fillStyle='#f2e2b0';g.fillRect(-9,-24,18,17);T('酒','#b3261e',13)}
 else if(it.k===1){g.fillStyle='#b3261e';rr(g,-17,-32,34,28,4);g.fillStyle='#d9a441';g.fillRect(-17,-32,34,4);g.fillRect(-17,-8,34,4);g.fillStyle='#f1d9a8';g.beginPath();g.ellipse(0,-32,17,5,0,0,7);g.fill()}
 else if(it.k===4){g.fillStyle='#d9a441';g.beginPath();g.arc(0,-18,16,0,7);g.fill();g.fillStyle='#c6ccd6';g.beginPath();g.arc(0,-18,13,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(-4,-22,5,0,7);g.fill()}
 else{const tg=it.k===3;g.fillStyle=tg?'#d9483b':'#f5d24a';rr(g,-12,-40,24,38,3);g.strokeStyle=tg?'#ffe08a':'#b3261e';g.lineWidth=2;g.strokeRect(-9,-37,18,32);T(tg?'虎':'馬',tg?'#ffe08a':'#b3261e',17)}
 g.restore();
}
export function drawPJ(r){
 const [x,y]=proj(r.x,r.y),g=ctx;g.save();g.translate(x,y);g.scale(G.PPU,G.PPU);
 if(r.k==='axe'){g.rotate(G.frame*.4*(r.vx>0?1:-1));g.fillStyle='#6b4423';g.fillRect(-3,-22,6,44);g.fillStyle='#d4d9e0';g.beginPath();g.moveTo(3,-22);g.lineTo(24,-30);g.quadraticCurveTo(30,-12,22,4);g.lineTo(3,-6);g.fill()}
 else if(r.k==='coin'){g.fillStyle='#ffd76a';g.beginPath();g.arc(0,0,9,0,7);g.fill();g.fillStyle='#8a6420';g.fillRect(-3,-3,6,6)}
 else{g.rotate(Math.atan2(-r.vy,r.vx));const big=r.k==='parrow';if(big){g.shadowColor='#ffd76a';g.shadowBlur=16}g.strokeStyle='#c9a46a';g.lineWidth=big?5:3;g.beginPath();g.moveTo(-34,0);g.lineTo(8,0);g.stroke();g.fillStyle='#e6eaf0';g.beginPath();g.moveTo(8,-5);g.lineTo(18,0);g.lineTo(8,5);g.fill();g.fillStyle='#fff';g.fillRect(-36,-4,8,8)}
 g.restore()}
export function drawTrail(e,m){
 if(!e.mv||e.cg||e.st<=0||e.dead){e.trail=[];return}
 const M=MOVES[e.hero][e.mv],on=M.h&&M.h.some(h=>e.mf>=h.f0-1&&e.mf<=h.f1+2);
 if(on){m.tip.getWorldPosition(V3);const p=V3.clone().project(camera);e.trail.push([(p.x+1)*W/2,(1-p.y)*H/2]);if(e.trail.length>7)e.trail.shift()}else if(e.trail.length)e.trail.shift();
 if(e.trail.length<2)return;const c=HEROES[e.hero].c;
 ctx.lineCap='round';for(let i=1;i<e.trail.length;i++){const a=i/e.trail.length;ctx.strokeStyle=`rgba(255,255,255,${a*.85})`;ctx.lineWidth=(4+a*16)*G.PPU*1.6;ctx.beginPath();ctx.moveTo(...e.trail[i-1]);ctx.lineTo(...e.trail[i]);ctx.stroke()}
 ctx.globalAlpha=.5;ctx.strokeStyle=c;ctx.lineWidth=6*G.PPU*1.6;ctx.beginPath();ctx.moveTo(...e.trail[0]);for(const p of e.trail)ctx.lineTo(...p);ctx.stroke();ctx.globalAlpha=1;
}
export function drawWorldFx(){
 for(const s of G.smoke){const [x,y]=proj(s.x,s.y),a=1-s.t/40,r=(s.r+s.t*1.4)*G.PPU;ctx.fillStyle=`rgba(${s.t<4?'255,240,220':'200,190,200'},${a*.55})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 for(const f of G.fx){
  if(f.k==='spark'){const [x,y]=proj(f.x,f.y),a=1-f.t/14,r=(10+f.t*(f.big?7:4))*G.PPU*1.4;ctx.strokeStyle=f.big?`rgba(255,80,60,${a})`:`rgba(255,240,150,${a})`;ctx.lineWidth=(f.big?7:5)*G.PPU*1.4;ctx.beginPath();for(let q=0;q<10;q++){const t=q*TAU/10;ctx.moveTo(x+Math.cos(t)*r*.4,y+Math.sin(t)*r*.4);ctx.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}ctx.stroke();if(f.t<3){ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(x,y,r*.5,0,7);ctx.fill()}}
  else if(f.k==='ring'){const [x,y]=proj(f.x,f.y),a=1-f.t/16;ctx.strokeStyle=`rgba(255,255,255,${a*.7})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,(16+f.t*3)*G.PPU*1.4,(5+f.t)*G.PPU*1.4,0,0,7);ctx.stroke()}
  else if(f.k==='txt'){const [x,y]=proj(f.x,f.y);ctx.globalAlpha=Math.max(0,1-f.t/50);ctx.font='900 24px '+FONT;ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#17151c';ctx.strokeText(f.txt,x,y-f.t*.9);ctx.fillStyle=f.c;ctx.fillText(f.txt,x,y-f.t*.9);ctx.globalAlpha=1}
 }
}
export function drawBlast(){
 for(const f of G.fx){if(f.k!=='blast')continue;
  let [x,y]=proj(f.x,f.y);x=clamp(x,0,W);y=clamp(y,0,H);
  const a=1-f.t/50,len=(260+f.t*14),wid=60+f.t*5,ang=Math.atan2(H/2-y,W/2-x);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha=Math.max(0,a);
  const gr=ctx.createLinearGradient(0,0,len,0);gr.addColorStop(0,'#fff');gr.addColorStop(.2,f.c);gr.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(0,-wid*.2);ctx.lineTo(len,-wid);ctx.lineTo(len,wid);ctx.lineTo(0,wid*.2);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,40+f.t*2,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1;
  if(f.t<40){const tx=clamp(x,140,W-140),ty=clamp(y,90,H-160);ctx.font='900 '+(44+Math.min(f.t,10)*2)+'px '+SERIF;ctx.textAlign='center';ctx.lineWidth=8;ctx.strokeStyle='#17151c';ctx.globalAlpha=Math.min(1,(40-f.t)/10);ctx.strokeText('擊墜！',tx,ty);ctx.fillStyle='#fff';ctx.fillText('擊墜！',tx,ty);ctx.globalAlpha=1}
 }}
export function drawFinish(){
 if(!G.fin)return;const e=G.fin.e,t=G.fin.t,[x,y]=proj(e.x,e.y+60);
 if(t<3){ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(0,0,W,H)}
 const a=t<20?1:Math.max(0,(30-t)/10);ctx.save();ctx.globalAlpha=a;
 let s=G.fin.seed||(G.fin.seed=Math.random()*1e4);const rnd=()=>(s=(s*16807+7)%2147483647)/2147483647;
 for(let i=0;i<44;i++){const th=rnd()*TAU,r0=150+rnd()*120,r1=900;ctx.fillStyle=i%3?'rgba(10,0,0,.85)':'rgba(220,20,30,.9)';const w=.02+rnd()*.03;ctx.beginPath();ctx.moveTo(x+Math.cos(th-w)*r0,y+Math.sin(th-w)*r0);ctx.lineTo(x+Math.cos(th)*r1,y+Math.sin(th)*r1);ctx.lineTo(x+Math.cos(th+w)*r0,y+Math.sin(th+w)*r0);ctx.fill()}
 ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();let px=x,py=y-H;ctx.moveTo(px,py);for(let i=0;i<8;i++){px=x+(rnd()-.5)*160;py+=H/8+ (i===7?0:0);ctx.lineTo(px,Math.min(py,y))}ctx.stroke();
 ctx.restore();
}
export function drawLabels(){
 for(const e of G.ents){if(e.st<=0||e.dead)continue;const sc=HEROES[e.hero].sc,[x,y]=proj(e.x,e.y+(e.ldg?165:140)*sc);
  if(x<-20||x>W+20||y<-20||y>H+20)continue;
  ctx.font='900 15px '+FONT;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.fillStyle='#fff';const nm=label(e);ctx.strokeText(nm,x,y);ctx.fillText(nm,x,y);
  if(e===G.me||e.pl){ctx.fillStyle=e.pl?PCOL[e.pl-1]:HEROES[e.hero].c;ctx.beginPath();ctx.moveTo(x-7,y+5);ctx.lineTo(x+7,y+5);ctx.lineTo(x,y+13);ctx.fill()}
  if(e.cg){ctx.strokeStyle='#ffd76a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y+30,12,-Math.PI/2,-Math.PI/2+TAU*e.chg/60);ctx.stroke()}
 }}
export function drawEdgeMarks(){
 for(const e of G.ents){if(e.st<=0||e.dead)continue;const [sx,sy]=proj(e.x,e.y+55);if(sx>-10&&sx<W+10&&sy>-10&&sy<H-90)continue;
  const px=clamp(sx,34,W-34),py=clamp(sy,34,H-120);
  ctx.fillStyle='rgba(20,14,28,.85)';ctx.strokeStyle=HEROES[e.hero].c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py,26,0,7);ctx.fill();ctx.stroke();
  if(portraits[e.hero])ctx.drawImage(portraits[e.hero],px-22,py-24,44,44);
  ctx.font='900 13px '+FONT;ctx.textAlign='center';ctx.fillStyle=pcColor(e.pc);ctx.lineWidth=3;ctx.strokeStyle='#000';const t=Math.floor(e.pc)+'%';ctx.strokeText(t,px,py+40);ctx.fillText(t,px,py+40);
 }}
export function drawSup(){
 let n=0;
 for(const f of G.fx){if(f.k!=='sup')continue;const a=f.t<8?f.t/8:f.t>40?(55-f.t)/15:1,y=20+n*58;n++;
  ctx.globalAlpha=a*.92;const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.2,f.c);g.addColorStop(.8,f.c);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(0,y,W,50);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(0,y,W,50);ctx.globalAlpha=a;
  ctx.font='900 34px '+SERIF;ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#17151c';
  const x=W/2+(f.t<8?(8-f.t)*50:0);ctx.strokeText(f.txt,x,y+37);ctx.fillStyle='#fff';ctx.fillText(f.txt,x,y+37);ctx.globalAlpha=1}
}
export function drawHud(){
 const n=G.ents.length;if(!n)return;const cw=Math.min(270,(W-60)/n-14),x0=(W-(cw+14)*n+14)/2;
 G.ents.forEach((e,i)=>{
  const x=x0+i*(cw+14),y=H-92,Hh=HEROES[e.hero],out=e.st<=0;
  ctx.fillStyle='rgba(20,14,28,.82)';rr(ctx,x,y,cw,80,12);ctx.fillStyle=Hh.c;rr(ctx,x,y,7,80,4);
  ctx.save();ctx.beginPath();ctx.arc(x+46,y+40,32,0,7);ctx.fillStyle='#3a2a4e';ctx.fill();ctx.clip();if(portraits[e.hero]){if(out)ctx.globalAlpha=.35;ctx.drawImage(portraits[e.hero],x+12,y+6,68,68)}ctx.restore();
  ctx.textAlign='left';ctx.font='900 15px '+FONT;ctx.fillStyle=out?'#777':'#fff';if(e.pl){ctx.fillStyle=PCOL[e.pl-1];ctx.fillText('P'+e.pl,x+86,y+22);ctx.fillStyle=out?'#777':'#fff';ctx.fillText(Hh.n,x+112,y+22,cw-122)}else ctx.fillText(e===G.me?'你・'+Hh.n:e.bot?Hh.n:e.name,x+86,y+22,cw-96);
  for(let k=0;k<3;k++){ctx.fillStyle=k<e.st?Hh.c:'#444';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+92+k*16,y+38,6,0,7);ctx.fill();ctx.stroke()}
  if(e.bf){let bx=x+142;for(const [k,ch,c] of [['spd','快','#2f9e6a'],['pow','猛','#d9483b'],['shd','護','#3d8fd1']])if(e.bf[k]){ctx.fillStyle=c;rr(ctx,bx,y+29,17,17,4);ctx.fillStyle='#fff';ctx.font='900 11px '+FONT;ctx.textAlign='center';ctx.fillText(ch,bx+8.5,y+42);ctx.textAlign='left';bx+=20}}
  const pc=Math.floor(e.pc),pulse=e.hs>0&&e.hstop>0?1.2:1;
  ctx.textAlign='right';ctx.font=`900 ${Math.round(40*pulse)}px ${FONT}`;ctx.lineWidth=6;ctx.strokeStyle='#000';
  const tx=x+cw-26,ty=y+62;if(out){ctx.fillStyle='#777';ctx.font='900 26px '+FONT;ctx.fillText('出局',x+cw-12,ty)}else{ctx.strokeText(pc,tx,ty);ctx.fillStyle=pcColor(e.pc);ctx.fillText(pc,tx,ty);ctx.font='900 18px '+FONT;ctx.strokeText('%',x+cw-10,ty);ctx.fillText('%',x+cw-10,ty)}
  if(!out){const full=e.mt>=100,bw=cw-100;ctx.fillStyle='#333';ctx.fillRect(x+86,y+70,bw,5);ctx.fillStyle=full?((G.frame>>3)%2?'#fff':'#d9a441'):'#d9a441';ctx.fillRect(x+86,y+70,bw*e.mt/100,5);
   if(full&&e===G.me){ctx.textAlign='left';ctx.font='900 11px '+FONT;ctx.fillStyle='#ffd76a';ctx.fillText(MOBILE?'大招好了！':'大招好了！按 U',x+86,y+60)}}
 });
}
export function banner(t,s){ctx.textAlign='center';ctx.font='900 34px '+FONT;ctx.lineWidth=7;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle='#fff';ctx.strokeText(t,W/2,70);ctx.fillText(t,W/2,70);if(s){ctx.font='500 20px '+FONT;ctx.lineWidth=5;ctx.strokeText(s,W/2,102);ctx.fillText(s,W/2,102)}}


/* 新手提示（畫面上方的小提示條） */
export function drawHint(t){
 if(!t)return;ctx.font='900 20px '+FONT;const w=ctx.measureText(t).width+44,x=(W-w)/2,y=G.fx.some(f=>f.k==='sup')?84:18;
 ctx.fillStyle='rgba(20,14,28,.82)';rr(ctx,x,y,w,40,20);ctx.strokeStyle='#d9a441';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,w,40,20);ctx.stroke();
 ctx.fillStyle='#ffe9b4';ctx.textAlign='center';ctx.fillText(t,W/2,y+27);
}
export function drawFps(fps,level){ctx.font='700 14px '+FONT;ctx.textAlign='right';ctx.fillStyle='rgba(0,0,0,.55)';rr(ctx,W-128,8,120,24,6);ctx.fillStyle=fps>=55?'#6fe0a5':fps>=40?'#ffd76a':'#ff6b5a';ctx.fillText(fps+' FPS・'+({high:'高',medium:'中',low:'低'}[level]||''),W-14,25)}
export function drawNote(t){ctx.font='700 16px '+FONT;const w=ctx.measureText(t).width+30;ctx.fillStyle='rgba(20,14,28,.8)';rr(ctx,W-w-10,40,w,30,8);ctx.fillStyle='#fff';ctx.textAlign='right';ctx.fillText(t,W-25,61)}
