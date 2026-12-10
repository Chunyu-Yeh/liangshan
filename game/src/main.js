import {sfx} from './audio/sfx.js';
import {rumble,pads} from './ui/input.js';
import {setupSettings,setPause,canPause,hintText,tickHints} from './ui/settings.js';
import {Q,tickFps} from './render/quality.js';
import {drawHint,drawFps,drawNote} from './render/hud.js';
import {queuePortrait} from './render/portraits.js';
import {leave} from './net/online.js';
import {mk,respawn} from './sim/state.js';
import {MOVES,HEROES} from './sim/data.js';
import {PREFIX} from './net/online.js';
import {startLobby,startSolo,clearItems,showPanel} from './ui/modes.js';
import {updCam} from './render/camera.js';
import {G} from './sim/G.js';
import {camera,clouds,fallTex,renderer,ruins,scene,stage} from './render/scene.js';
import {applyPose,modelFor,models,dropModel} from './render/pose.js';
import {loadHeroModels} from './render/glbHero.js';
import {H,W,ctx,gl} from './render/canvas.js';
import {banner,drawBlast,drawEdgeMarks,drawFinish,drawHud,drawItem,drawLabels,drawPJ,drawSup,drawTrail,drawWorldFx} from './render/hud.js';
import {drawLobby,lobbyTick,matchCheck,startDemo} from './ui/modes.js';
import {onlineTick} from './net/online.js';
import {clearPressed,readCtl,readIn} from './ui/input.js';
import {step} from './sim/physics.js';
import {botIn} from './sim/bots.js';
import {checkHits} from './sim/combat.js';
import {itemsTick} from './sim/items.js';
/* ========== 主迴圈 ========== */
export function render(){
 updCam();
 const tt=G.frame/60;
 fallTex.offset.y=-tt*1.6;for(const r of ruins){r.position.y=r.userData.y+Math.sin(tt*.6+r.userData.ph)*30;r.rotation.y=Math.sin(tt*.2+r.userData.ph)*.2}
 for(const c of clouds){c.position.x+=c.userData.v;if(c.position.x>5500)c.position.x=-5500}
 const flag=stage.userData.flag;if(flag){const p=flag.geometry.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i),xx=p.getX(i);p.setZ(i,Math.sin(tt*3+yy*.02+xx*.03)*6*((xx+55)/110))}p.needsUpdate=true}
 const live=new Set(G.ents);for(const e of [...models.keys()])if(!live.has(e))dropModel(e)
 for(const e of G.ents){const m=modelFor(e);applyPose(m,e)}
 gl.style.filter=G.fin&&G.fin.t<26?'grayscale(1) contrast(2.3) brightness(.85)':'';
 renderer.render(scene,camera);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 if(G.fin&&G.fin.t<26){ctx.fillStyle='rgba(200,0,20,.28)';ctx.fillRect(0,0,W,H)}
 for(const it of G.items)drawItem(it);
 for(const e of G.ents){const m=models.get(e);if(m)drawTrail(e,m)}
 for(const e of G.ents)for(const r of e.pj)drawPJ(r);
 drawWorldFx();drawFinish();drawLabels();drawBlast();drawEdgeMarks();drawHud();drawSup();
 if(G.mode==='lobby')drawLobby();
 else if(G.mode==='demo')banner('梁山好漢示範對打','在下方選好漢，按「連線對戰」或「打電腦練習」');
 else if(G.mode==='online'&&G.ents.length<2&&!G.spec)banner('等待對手加入…',`請朋友打開這個頁面，輸入房間代碼「${G.roomCode}」`);
 else if(G.me&&G.me.dead&&G.me.st>0)banner('重生中…');
}
export function update(){
 G.frame++;
 if(G.mode==='lobby')lobbyTick();
 else if(G.mode==='online'){if(G.R)onlineTick();else if(G.me){step(G.me,readIn());G.ents=[G.me]}}
 else{const inp=G.me?readIn():null;for(const e of G.ents)step(e,e.ctl?readCtl(e.ctl):e.bot?(e.idle?{}:botIn(e,G.ents)):inp);for(const e of G.ents)checkHits(e,G.ents);itemsTick(G.ents,G.ents)}
 clearPressed();
 for(const f of G.fx)f.t++;G.fx=G.fx.filter(f=>f.t<({spark:14,ring:16,txt:50,sup:55,blast:50}[f.k]||60));
 for(const s of G.smoke)s.t++;G.smoke=G.smoke.filter(s=>s.t<40);
 if(G.shake>0)G.shake=Math.max(0,G.shake-1.2);
 if(G.fin&&++G.fin.t>40)G.fin=null;
 matchCheck();
}

/* ---------- 事件 → 音效、手把震動 ---------- */
const human=e=>e&&(e===G.me||!!e.ctl);
function drainEvents(){
 const quiet=G.mode==='demo'||G.mode==='lobby';
 for(const ev of G.events){const e=ev.e;
  if(ev.t==='hit'){if(ev.v)rumble(ev.v,ev.dead?30:ev.K/7);if(ev.a)rumble(ev.a,Math.min(10,ev.A));if(!quiet){sfx.hit(ev.K,ev.A);if(ev.dead)sfx.finish()}continue}
  if(ev.t==='ui'){sfx.ui();continue}if(ev.t==='beep'){sfx.beep(ev.hi);continue}
  if(quiet)continue;
  const fn=sfx[ev.t];if(!fn)continue;
  if(['swing','jump','land','dodge','grab'].includes(ev.t)&&!human(e)&&Math.random()<.5)continue; // 電腦的小動作音效減半，避免太吵
  fn();
 }
 G.events.length=0;
}
/* ---------- 手把：Start 暫停、偵測玩家在用什麼裝置 ---------- */
let padPrev=[];
function pollPads(){
 pads().forEach((g,i)=>{if(!g||!g.connected)return;const any=g.buttons.some(b=>b&&b.pressed),st=!!(g.buttons[9]&&g.buttons[9].pressed);
  if(any)G.dev='pad';if(st&&!padPrev[i]&&canPause())setPause(!G.paused);padPrev[i]=st});
}
let last=performance.now(),acc=0,hiddenTimer=null;
export function loop(now){
 if(__DEBUG__&&window.__P){last=now;requestAnimationFrame(loop);return}
 tickFps(now);pollPads();
 if(G.paused){last=now;clearPressed()}
 else{acc+=Math.min(100,now-last);last=now;while(acc>=1000/60){update();tickHints();acc-=1000/60}}
 drainEvents();render();
 drawHint(G.paused?'':hintText());
 if(Q.showFps)drawFps(Q.fps,Q.cur);if(Q.noteT>0){Q.noteT--;drawNote(Q.note)}
 if(G.mode==='online'&&G.netState==='migrating')banner('連線中斷，正在重新連線…','請稍等，不要關閉頁面');
 requestAnimationFrame(loop)}
/* 分頁在背景時瀏覽器會停掉畫面更新；連線對戰時改用計時器繼續送資料，回來時不會一次補跑太多 */
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&G.mode==='online'){hiddenTimer=setInterval(()=>{update();drainEvents()},100)}
 else{clearInterval(hiddenTimer);hiddenTimer=null;last=performance.now();acc=0}
});
setupSettings(()=>{G.mode==='online'?leave():startDemo()});
startDemo();requestAnimationFrame(loop);
loadHeroModels(i=>queuePortrait(i));
/* 只在除錯建置（npm run build:debug）時掛出測試介面，正式版不會有 */
if(__DEBUG__)window.__LS={get lobby(){return G.lobby},startLobby,get mode(){return G.mode},mockOnline(r,c){G.R=r;G.roomCode=c;G.mode='online';G.myJ=1;G.remotes.clear();clearItems();G.me=mk({key:'me',name:'t',hero:G.myH,slot:0});respawn(G.me);showPanel(true)},PREFIX,render,get fin(){return G.fin},get ents(){return G.ents},get me(){return G.me},update,startSolo,MOVES,HEROES,get fx(){return G.fx},setFrame:v=>G.frame=v,camera,renderer,scene,modelFor,applyPose,G};
