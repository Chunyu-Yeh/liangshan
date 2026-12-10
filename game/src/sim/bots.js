import {EDGE,HEROES} from './data.js';
import {G} from './G.js';
/* ========== 電腦 ========== */
export function botIn(b,all){
 const i={};if(b.dead||b.st<=0)return i;
 const Hh=HEROES[b.hero];
 if(b.ldg){if(Math.random()<.06){const r=Math.random();if(r<.45)i.up=true;else if(r<.75)i.jumpP=true;else i.atkP=true}return i}
 const off=Math.abs(b.x)>EDGE-5||(!b.ground&&b.y<-5);
 if(off&&!b.hs){
  i.right=b.x<0;i.left=!i.right;
  if(b.vy+b.ky<-1&&b.y<150){
   if(b.jumps>0){if(Math.random()<.3)i.jumpP=true}
   else if(!b.usedUp&&b.y<-30){i.up=true;i.spP=true}
   else if(!b.usedSide&&Math.abs(b.x)>650&&b.y>-150)i.spP=true;
   else if(!b.usedAD&&b.y<-60&&Math.random()<.3){i.up=true;i.dodgeP=true}
  }
  return i}
 if(b.hold>0){b.hold--;i.atk=true;return i}
 let gi=null,gd=300;for(const it of G.items){if(!it.land||it.gone)continue;const dd=Math.abs(it.x-b.x);if(dd<gd&&Math.abs(it.y-b.y)<60){gd=dd;gi=it}}
 let t=null,d=1e9;for(const o of all){if(o===b||o.dead||o.st<=0)continue;const dd=Math.abs(o.x-b.x)+Math.abs(o.y-b.y)*1.3;if(dd<d){d=dd;t=o}}
 if(gi&&(!t||Math.abs(t.x-b.x)>260)){i.right=gi.x>b.x;i.left=!i.right;return i}
 if(!t)return i;
 const dx=t.x-b.x,dy=t.y-b.y,ad=Math.abs(dx),go=dx>0?1:-1;
 const tOff=Math.abs(t.x)>EDGE||t.y<-30;
 const ranged=b.hero===4||b.hero===3||b.hero===6;
 if(b.mt>=100&&ad<240&&Math.abs(dy)<100&&!tOff){b.f=go;i.superP=Math.random()<.15;return i}
 if(tOff){
  const s=Math.sign(t.x)||1;
  if(Math.abs(b.x)<EDGE-90){i.right=s>0;i.left=s<0}
  else if(ad<150&&Math.abs(dy)<140&&Math.random()<.12){b.f=go;i.atkP=true;i.atk=true;if(dy<-40)i.down=true;else if(dy>40)i.up=true}
  else if(ranged&&Math.random()<.04){b.f=go;i.spP=true}
  return i}
 const reach=75*Hh.R+25;
 if(ranged&&ad>320&&Math.abs(dy)<70&&b.ground&&Math.random()<.05){b.f=go;i.spP=true;return i}
 if(ad>reach){
  i.right=go>0;i.left=go<0;
  if(dy>90&&b.ground&&Math.random()<.07)i.jumpP=true;
  if(!b.ground&&dy>40&&b.jumps>0&&Math.random()<.04)i.jumpP=true;
 }else if(!b.mv&&!b.pend&&Math.random()<.16){
  if(dy>70){i.up=true;i.atkP=true}
  else if(!b.ground&&dy<-40){i.down=true;i.atkP=true}
  else if(b.ground&&t.pc>85&&Math.random()<.35){i.right=go>0;i.left=go<0;i.atkP=true;b.hold=12+(Math.random()*26|0)}
  else if(Math.random()<.2){i.right=go>0;i.left=go<0;i.spP=b.hero!==3}
  else{b.f=go;if(Math.random()<.6){i.right=go>0;i.left=go<0}i.atkP=true}
  i.atk=i.atkP;
 }else if(t.mv&&ad<160&&Math.random()<.04)i.dodgeP=true;
 else if(Math.random()<.01&&b.ground)i.jumpP=true;
 if(b.ground&&b.onSolid&&Math.abs(b.x)>EDGE-40&&!i.spP){if(i.right&&b.x>0)i.right=false;if(i.left&&b.x<0)i.left=false}
 return i;
}

