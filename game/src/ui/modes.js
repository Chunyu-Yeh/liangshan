import {startHints} from './settings.js';
import {$} from './dom.js';
import {PCOL,label,mk,respawn} from '../sim/state.js';
import {HEROES} from '../sim/data.js';
import {G} from '../sim/G.js';
import {save} from './menu.js';
import {menuShots} from '../render/portraits.js';
import {clamp} from '../sim/util.js';
import {pads,readCtl} from './input.js';
import {FONT,H,SERIF,W,ctx} from '../render/canvas.js';
import {rr} from '../render/hud.js';
import {codeNow,copyInvite,goOnline,leave,newCode,resetMe} from '../net/online.js';
/* ========== 模式 ========== */
export function myName(){return($('nm').value.trim()||'好漢').slice(0,10)}
export function mkBot(i,h){const e=mk({key:'b'+i,bot:true,slot:i,hero:h,name:HEROES[h].n});respawn(e);e.inv=0;return e}
export function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
export function clearItems(){G.hint=null;G.paused=false;try{document.getElementById('pause').classList.add('hide')}catch(_){}G.items=[];G.picked=[];G.itemT=480;G.fx=[];G.smoke=[];G.fin=null}
export function startDemo(){G.mode='demo';clearItems();G.me=null;G.demoT=0;G.ents=shuffle(HEROES.map((_,i)=>i)).slice(0,4).map((h,i)=>mkBot(i,h));hideOver();showPanel(false)}
export function startSolo(){
 try{$('gl').scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}
 G.mode='solo';clearItems();startHints();G.me=mk({key:'me',name:myName(),hero:G.myH,slot:0});respawn(G.me);G.ents=[G.me];
 const hs=shuffle(HEROES.map((_,i)=>i).filter(h=>h!==G.myH));
 for(let i=0;i<Math.max(1,+$('nb').value);i++)G.ents.push(mkBot(i+1,hs[i]));
 hideOver();showPanel(true);save();$('info').textContent=`練習模式：${HEROES[G.myH].n}，把電腦全部打出場外！`;
}
/* ========== 本機多人：大廳 → 對戰 ========== */
export const srcKey=s=>s.kind==='pad'?'pad'+s.i:s.kind;
export const srcName=s=>s.kind==='pad'?'手把 '+(s.i+1):s.kind==='kb1'?'鍵盤左手':'鍵盤右手';
export function startLobby(){G.mode='lobby';clearItems();G.me=null;G.ents=[];G.lobby={slots:[],watch:{},cd:0};hideOver();showPanel(true);$('info').textContent='本機多人：每位玩家用自己的鍵盤區或手把按「攻擊」加入';try{$('gl').scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}}
export function lobbyBots(){return clamp(+$('nb').value,0,4-G.lobby.slots.length)}
export function lobbyTick(){
 const cands=[{kind:'kb1'},{kind:'kb2'}];pads().forEach((g,i)=>{if(g&&g.connected)cands.push({kind:'pad',i})});
 for(const src of cands){
  const k=srcKey(src),ctl=G.lobby.watch[k]||(G.lobby.watch[k]={src,prev:{}}),r=readCtl(ctl),sl=G.lobby.slots.find(x=>srcKey(x.src)===k);
  if(!sl){if((r.atkP||r.startP)&&G.lobby.slots.length<4){const used=G.lobby.slots.map(x=>x.hero);let h=0;while(used.includes(h)&&h<6)h++;G.lobby.slots.push({src,ctl,hero:h,ready:false});G.events.push({t:'ui'})}continue}
  if(!sl.ready){if(r.leftP)sl.hero=(sl.hero+HEROES.length-1)%HEROES.length;if(r.rightP)sl.hero=(sl.hero+1)%HEROES.length;if(r.atkP||r.startP){sl.ready=true;G.events.push({t:'ui'})}else if(r.spP)G.lobby.slots.splice(G.lobby.slots.indexOf(sl),1)}
  else if(r.spP)sl.ready=false;
 }
 for(const k in G.lobby.watch)if(!cands.some(c=>srcKey(c)===k)){delete G.lobby.watch[k];const i=G.lobby.slots.findIndex(x=>srcKey(x.src)===k);if(i>=0)G.lobby.slots.splice(i,1)}
 const n=G.lobby.slots.length,ok=n>=1&&n+lobbyBots()>=2&&G.lobby.slots.every(x=>x.ready);
 G.lobby.cd=ok?G.lobby.cd+1:0;if(G.lobby.cd%60===1)G.events.push({t:'beep',hi:G.lobby.cd>100});if(G.lobby.cd>=150)startLocal();
}
export function startLocal(){
 if(!G.lobby||!G.lobby.slots.length){startLobby();return}
 G.mode='local';clearItems();startHints();G.me=null;
 G.ents=G.lobby.slots.map((sl,i)=>{const e=mk({key:'p'+i,name:'P'+(i+1),hero:sl.hero,slot:i,pl:i+1});e.ctl=sl.ctl;sl.ctl.prev={};respawn(e);return e});
 const left=shuffle(HEROES.map((_,i)=>i).filter(h=>!G.ents.some(e=>e.hero===h)));
 for(let i=0;i<lobbyBots();i++)G.ents.push(mkBot(G.ents.length,left[i]));
 hideOver();showPanel(true);$('info').textContent='本機多人對戰！把其他人打出場外';
}
export function drawLobby(){
 ctx.fillStyle='rgba(20,14,28,.55)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.font='900 40px '+SERIF;ctx.lineWidth=7;ctx.strokeStyle='#17151c';ctx.fillStyle='#fff';ctx.strokeText('本機多人',W/2,68);ctx.fillText('本機多人',W/2,68);
 ctx.font='500 18px '+FONT;ctx.fillStyle='#f2ece0';ctx.fillText('每位玩家按自己的「攻擊」加入　←→ 換好漢　再按「攻擊」準備　「必殺」取消',W/2,100);
 const cw=270,ch=330,x0=(W-(cw+16)*4+16)/2,y0=122;
 for(let i=0;i<4;i++){
  const x=x0+i*(cw+16),sl=G.lobby.slots[i];
  ctx.fillStyle=sl?'rgba(31,28,36,.92)':'rgba(31,28,36,.55)';rr(ctx,x,y0,cw,ch,14);
  ctx.strokeStyle=sl?PCOL[i]:'rgba(255,255,255,.25)';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x,y0,cw,ch,14);ctx.stroke();
  ctx.textAlign='center';ctx.font='900 26px '+FONT;ctx.fillStyle=sl?PCOL[i]:'#888';ctx.fillText('P'+(i+1),x+cw/2,y0+36);
  if(!sl){ctx.font='500 17px '+FONT;ctx.fillStyle='#bbb';ctx.fillText('按「攻擊」加入',x+cw/2,y0+ch/2);continue}
  ctx.font='500 14px '+FONT;ctx.fillStyle='#bbb';ctx.fillText(srcName(sl.src),x+cw/2,y0+58);
  if(menuShots[sl.hero])ctx.drawImage(menuShots[sl.hero],x+cw/2-80,y0+66,160,180);
  ctx.font='900 30px '+SERIF;ctx.fillStyle='#fff';ctx.fillText(HEROES[sl.hero].n,x+cw/2,y0+278);
  if(!sl.ready){ctx.font='900 26px '+FONT;ctx.fillStyle='#d9a441';ctx.fillText('◀',x+30,y0+276);ctx.fillText('▶',x+cw-30,y0+276)}
  ctx.font='900 17px '+FONT;ctx.fillStyle=sl.ready?'#6fe0a5':'#ffd76a';ctx.fillText(sl.ready?'準備好了！':'按「攻擊」準備',x+cw/2,y0+312);
 }
 ctx.textAlign='center';ctx.font='500 15px '+FONT;ctx.fillStyle='#e6dccb';
 const bots=lobbyBots();
 const lines=['鍵盤左手：WASD 移動・空白 跳・J 攻擊・K 必殺・L 閃避・U 大招','鍵盤右手：方向鍵・右 Shift 跳・, 攻擊・. 必殺・/ 閃避・\' 大招（或數字鍵盤 0／1／2／3／5）','手把：搖桿或十字鍵・A 攻擊・B 必殺・X 跳・Y 大招・肩鍵／板機 閃避'];
 lines.forEach((t,i)=>ctx.fillText(t,W/2,y0+ch+28+i*22));
 const n=G.lobby.slots.length;let msg=`電腦：${bots} 個（在下方選單調整）`;
 if(G.lobby.cd>0)msg=`全部準備好了！${Math.ceil((150-G.lobby.cd)/60)} 秒後開打`;else if(n&&n+bots<2)msg='至少要 2 位玩家，或在下方選單加電腦';
 ctx.font='900 22px '+FONT;ctx.lineWidth=5;ctx.strokeStyle='#17151c';ctx.fillStyle=G.lobby.cd>0?'#6fe0a5':'#fff';ctx.strokeText(msg,W/2,H-24);ctx.fillText(msg,W/2,H-24);
}
export function showPanel(play){$('pMenu').classList.toggle('hide',play);$('pPlay').classList.toggle('hide',!play)}
export function hideOver(){G.overShown=null;$('over').classList.add('hide')}
export function matchCheck(){
 if(G.mode==='lobby')return;
 const live=G.ents.filter(e=>e.st>0),done=G.ents.length>=2&&live.length<=1;
 if(G.mode==='demo'){if(done&&++G.demoT>150)startDemo();return}
 if(!done){if(G.overShown!==null)hideOver();return}
 const w=live[0],t=w?(w===G.me?'你贏了！':w.pl?`P${w.pl}（${HEROES[w.hero].n}）獲勝！`:`${label(w)} 獲勝！`):'平手！';
 if(G.overShown!==t){G.overShown=t;$('win').textContent=t;$('over').classList.remove('hide')}
}
$('bAgain').onclick=()=>{if(G.mode==='solo')startSolo();else if(G.mode==='local')startLocal();else if(G.mode==='online'){G.me.rd++;resetMe();hideOver()}};
$('bQuit').onclick=$('bExit').onclick=()=>{G.mode==='online'?leave():startDemo()};
$('nb').onchange=save;
$('bOn').onclick=goOnline;$('bSolo').onclick=startSolo;$('bLocal').onclick=startLobby;
$('bInv').onclick=()=>{const c=codeNow();$('code').value=c;copyInvite(c)};$('bInv2').onclick=()=>copyInvite(G.roomCode);$('bNew').onclick=()=>{$('code').value=newCode();$('msg').textContent='已換成新的房間代碼。'};

