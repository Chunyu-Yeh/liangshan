import {startHints} from '../ui/settings.js';
import {joinRoom,netErr,PREFIX} from './peer.js';
export {PREFIX};
import {G} from '../sim/G.js';
import {isInv,mk,respawn,startFinish,supFx} from '../sim/state.js';
import {clamp,num} from '../sim/util.js';
import {BZ,HEROES,ITEMS,ITEM_MAX,MOVES,PJ} from '../sim/data.js';
import {dropAt,itemsTick,tryPick} from '../sim/items.js';

import {movePJ,step} from '../sim/physics.js';
import {readIn} from '../ui/input.js';
import {checkHits,confirmHits} from '../sim/combat.js';
import {$} from '../ui/dom.js';
import {clearItems,hideOver,myName,showPanel,startDemo} from '../ui/modes.js';
import {save} from '../ui/menu.js';
/* ========== 連線 ========== */
export function syncRemote(p){
 const q=p.presence;let e=G.remotes.get(p.peer);
 if(!e){e=mk({key:p.peer,x:num(q.x),y:num(q.y)});G.remotes.set(p.peer,e)}
 if(e.src!==q){
  e.src=q;e.tx=num(q.x);e.ty=num(q.y);e.vx=num(q.vx);e.vy=num(q.vy);e.f=num(q.f)<0?-1:1;
  e.hero=clamp(num(q.h)|0,0,HEROES.length-1);
  e.bf={spd:q.fs?1:0,pow:q.pw?1:0,shd:q.sd?1:0};
  const st=clamp(num(q.st),0,3);if(st<e.st&&e.synced){G.events.push({t:'ko',e});if(G.R&&G.R.isHost())dropAt(e);G.fx.push({k:'blast',x:clamp(e.x,BZ.l+60,BZ.r-60),y:clamp(e.y,BZ.b+60,BZ.t-60),t:0,c:HEROES[e.hero].c,ang:Math.atan2(-e.y*.6,-e.x)});G.shake=Math.max(G.shake,18)}e.st=st;
  const fz=num(q.fz);if(e.synced&&fz>e.fz)startFinish(e);e.fz=fz;e.synced=1;
  e.pc=clamp(num(q.pc),0,999);
  const nmv=typeof q.mv==='string'&&MOVES[e.hero][q.mv]?q.mv:'',nak=num(q.ak);
  if(nmv==='sup'&&(e.mv!=='sup'||e.ak!==nak)&&e.lastSup!==nak){e.lastSup=nak;supFx(e)}
  e.mv=nmv;e.mf=num(q.mf);e.ak=nak;e.cg=q.cg?1:0;e.chg=clamp(num(q.ch),0,60);e.mt=clamp(num(q.mt),0,100);
  e.inv=q.i?1:0;e.dead=q.d?1:0;e.hs=q.hs?10:0;e.hsMax=10;e.ground=!!q.g;e.ldg=num(q.ld);e.dg=['','spot','roll','air'][clamp(num(q.dg)|0,0,3)];e.df=num(q.df);e.ddx=num(q.dx);
  e.name=String(q.n||'玩家').slice(0,10);e.rd=num(q.rd);
  e.pj=(Array.isArray(q.pj)?q.pj.slice(0,8):[]).filter(Array.isArray).map(a=>({id:num(a[0]),k:PJ[a[1]]?a[1]:'arrow',x:num(a[2]),y:num(a[3]),vx:num(a[4]),vy:num(a[5]),pw:a[6]?1:0,life:20}));
 }else{movePJ(e);if(e.mv&&!e.cg){e.mf++;if(e.mf>=MOVES[e.hero][e.mv].d)e.mv=''}if(e.dg)e.df++}
 e.tx+=e.vx*.5;e.ty+=e.vy*.5;e.x+=(e.tx-e.x)*.5;e.y+=(e.ty-e.y)*.5;
 return e;
}
export function onlineTick(){
 const all=G.R.peers().filter(p=>p.presence&&typeof p.presence.j==='number'&&p.presence.rc===G.roomCode).slice().sort((a,b)=>a.presence.j-b.presence.j||(a.peer<b.peer?-1:1));
 const idx=all.findIndex(p=>p.isMe&&p.sameTab);
 G.spec=idx>=4;if(idx>=0&&idx<4){if(G.me.slot!==idx){G.me.slot=idx;if(!G.me.placed)respawn(G.me)}G.me.placed=true}
 if(G.wasSpec&&!G.spec)resetMe();G.wasSpec=G.spec;
 const seen=new Set(),fighters=G.spec?[]:[G.me];
 for(const p of all.slice(0,4)){if(p.isMe&&p.sameTab)continue;seen.add(p.peer);fighters.push(syncRemote(p))}
 for(const k of [...G.remotes.keys()])if(!seen.has(k))G.remotes.delete(k);
 const maxRd=Math.max(0,...fighters.map(e=>e.rd));
 if(maxRd>G.me.rd){G.me.rd=maxRd;resetMe()}
 if(!G.spec){step(G.me,readIn());checkHits(G.me,fighters);confirmHits(G.me,fighters);if(fighters.length<2&&G.me.st<3&&!G.me.dead)G.me.st=3}
 /* 道具由房主管理：房主產生並廣播，其他人撿到後回報 id，房主再移除 */
 if(G.R.isHost()){
  for(const p of all)if(!p.isMe&&Array.isArray(p.presence.pk))for(const id of p.presence.pk.slice(0,10)){const it=G.items.find(x=>x.id===id);if(it)it.gone=1}
  itemsTick(fighters,G.spec?[]:[G.me]);
 }else{
  const hp=all.find(p=>p.peer===PREFIX+G.roomCode),list=hp&&Array.isArray(hp.presence.it)?hp.presence.it.slice(0,ITEM_MAX):[];
  G.items=list.filter(Array.isArray).map(a=>({id:num(a[0]),k:clamp(num(a[1])|0,0,ITEMS.length-1),x:num(a[2]),y:num(a[3]),land:!!a[4],t:num(a[5])}));
  G.picked=G.picked.filter(id=>G.items.some(it=>it.id===id));
  if(!G.spec)tryPick(G.me);
  G.items=G.items.filter(it=>!G.picked.includes(it.id));
 }
 if(G.frame%2===0){
  const base={j:G.myJ,rc:G.roomCode,n:G.me.name,h:G.me.hero,rd:G.me.rd,it:G.R.isHost()?G.items.map(it=>[it.id,it.k,Math.round(it.x),Math.round(it.y),it.land?1:0,it.t]):null};
  const pr=G.spec?Object.assign(base,{sp:1}):Object.assign(base,{x:Math.round(G.me.x),y:Math.round(G.me.y),vx:+(G.me.vx+G.me.kx).toFixed(1),vy:+(G.me.vy+G.me.ky).toFixed(1),f:G.me.f,pc:Math.round(G.me.pc*10)/10,st:G.me.st,mv:G.me.mv,mf:G.me.mf,ak:G.me.ak,cg:G.me.cg,ch:G.me.chg,mt:Math.round(G.me.mt),i:isInv(G.me)?1:0,d:G.me.dead?1:0,hs:G.me.hs>0?1:0,g:G.me.ground?1:0,ld:G.me.ldg,dg:['','spot','roll','air'].indexOf(G.me.dg),df:G.me.df,dx:G.me.ddx,fz:G.me.fz,sp:0,fs:G.me.bf.spd?1:0,pw:G.me.bf.pow?1:0,sd:G.me.bf.shd?1:0,pk:G.picked.slice(-10),pj:G.me.pj.map(r=>[r.id,r.k,Math.round(r.x),Math.round(r.y),+r.vx.toFixed(1),+r.vy.toFixed(2),r.pw])});
  G.R.presence(pr).catch(()=>{});
 }
 G.ents=fighters;
 $('info').textContent=G.spec?'觀戰中：房間已滿 4 人，有人離開就換你上場':`房間「${G.roomCode}」${G.R.isHost()?'（你是房主）':''}　上場 ${fighters.length}/4 人`;
}
export function codeNow(){const c=$('code').value.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20);return c||newCode()}
export function newCode(){const a='abcdefghjkmnpqrstuvwxyz23456789';let c='';for(let i=0;i<5;i++)c+=a[Math.random()*a.length|0];return c}
export function inviteLink(code){return location.origin+location.pathname+'?room='+encodeURIComponent(code)}
export function copyInvite(code){
 const link=inviteLink(code),show=()=>{$('msg').textContent='邀請連結：'+link};
 try{navigator.clipboard.writeText(link).then(()=>{$('msg').textContent='已複製邀請連結，貼給朋友就行：'+link;if(G.mode==='online')$('info').textContent='已複製邀請連結！'},show)}catch(_){show()}
}
export async function goOnline(){
 const code=codeNow();
 $('code').value=code;$('msg').textContent='連線中…';$('bOn').disabled=$('bSolo').disabled=true;
 let R;try{R=await joinRoom(code,{onStatus:t=>{$('msg').textContent='連線中… '+t}})}catch(e){$('msg').textContent=netErr(e);return}
 finally{$('bOn').disabled=$('bSolo').disabled=false}
 G.R=R;G.netState='ok';G.roomCode=code;G.mode='online';G.myJ=Date.now();G.remotes.clear();clearItems();startHints();
 G.me=mk({key:'me',name:myName(),hero:G.myH,slot:0});respawn(G.me);
 R.onLost(onLost);
 $('msg').textContent='';showPanel(true);hideOver();save();
 try{history.replaceState(null,'','?room='+encodeURIComponent(code))}catch(_){}
}
/* 斷線處理：我是玩家、房主不見了 → 換房主（加入時間最早的人接手）；其他情況 → 自動重連一次 */
function onLost(why){
 const old=G.R;if(!old||G.mode!=='online')return;
 const table=old.lastTable(),myId=old.id(),wasHost=old.isHost();
 G.R=null;G.netState='migrating';G.remotes.clear();G.items=[];G.picked=[];
 const cands=Object.entries(table).filter(([id,p])=>id!==PREFIX+G.roomCode&&p&&typeof p.j==='number').sort((a,b)=>a[1].j-b[1].j||(a[0]<b[0]?-1:1));
 const succ=!wasHost&&cands.length>0&&cands[0][0]===myId;
 const say=t=>{$('info').textContent=t};
 say(wasHost?'連線不穩，正在重新連線…':'房主離開了，正在換房主…');
 (async()=>{
  try{
   if(!succ&&!wasHost)await new Promise(r=>setTimeout(r,2500));
   const R=await joinRoom(G.roomCode,{preferHost:succ||wasHost,attempts:succ?12:10,onStatus:t=>say((wasHost?'正在重新連線… ':'正在換房主… ')+t)});
   if(G.mode!=='online'||G.R){R.close();return}
   G.R=R;G.netState='ok';R.onLost(onLost);G.events.push({t:'netok'});
  }catch(e){if(G.mode!=='online')return;G.netState='';$('msg').textContent='連線中斷了，請重新加入。（'+netErr(e)+'）';leave()}
 })();
}
export function resetMe(){G.me.st=3;respawn(G.me);G.me.hit=[];G.me.pj=[]}
export function leave(){G.netState='';if(G.R){G.R.close();G.R=null}G.remotes.clear();startDemo()}

