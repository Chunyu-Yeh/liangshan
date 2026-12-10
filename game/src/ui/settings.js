/* 設定列（音量、靜音、畫質、FPS、全螢幕、暫停）、暫停、分頁切換、新手提示、手機虛擬搖桿 */
import {$} from './dom.js';
import {G} from '../sim/G.js';
import {audio,applyVolume,unlock,suspend,resume,sfx} from '../audio/sfx.js';
import {Q,applyQuality} from '../render/quality.js';
import {td,tp} from './input.js';

const KEY='liangshan_set';
export function loadSettings(){
 try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');
  if(s.sfx!=null)audio.sfx=+s.sfx;if(s.music!=null)audio.music=+s.music;audio.mute=!!s.mute;
  if(['auto','high','medium','low'].includes(s.q))Q.level=s.q;Q.showFps=!!s.fps}catch(_){}
 $('vSfx').value=Math.round(audio.sfx*100);$('vMus').value=Math.round(audio.music*100);$('quality').value=Q.level;$('showFps').checked=Q.showFps;
 muteBtn();applyQuality();
}
function saveSettings(){try{localStorage.setItem(KEY,JSON.stringify({sfx:audio.sfx,music:audio.music,mute:audio.mute,q:Q.level,fps:Q.showFps}))}catch(_){}}
function muteBtn(){const b=$('bMute');b.textContent=audio.mute?'🔇 已靜音':'🔊 聲音';b.setAttribute('aria-pressed',audio.mute)}
export function toggleMute(){audio.mute=!audio.mute;applyVolume();muteBtn();saveSettings()}

/* ---------- 暫停（只在練習與本機多人；連線對戰不能暫停別人） ---------- */
export const canPause=()=>G.mode==='solo'||G.mode==='local';
export function setPause(v){
 if(v&&!canPause())return;G.paused=!!v;$('pause').classList.toggle('hide',!G.paused);
 if(G.paused){suspend();$('bResume').focus()}else if(!document.hidden)resume();
}

/* ---------- 全螢幕 ---------- */
function toggleFull(){
 const el=$('stageWrap');
 if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
 else{const r=(el.requestFullscreen||el.webkitRequestFullscreen);if(r){const p=r.call(el);if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}}
}

/* ---------- 新手提示：前 3 場顯示，第一次被打出場外時提醒返場 ---------- */
const HK='liangshan_hints';
export function startHints(){let n=0;try{n=+localStorage.getItem(HK)||0}catch(_){}
 G.hint={t:0,on:n<3,off:n<6,offShown:false};try{localStorage.setItem(HK,n+1)}catch(_){}}
export function hintText(){
 const h=G.hint;if(!h)return'';const d=G.mode==='local'?'any':G.dev||'kb';
 const T={
  kb:['把對手打出畫面就得分！% 數越高，被打得越遠','按住 J 蓄力猛擊・K 必殺技・L 閃避','被打出場外：空白鍵再跳，↑＋K 飛回來'],
  pad:['把對手打出畫面就得分！% 數越高，被打得越遠','按住 A 蓄力猛擊・B 必殺技・肩鍵閃避','被打出場外：X 再跳，↑＋B 飛回來'],
  touch:['把對手打出畫面就得分！% 數越高，被打得越遠','按住「攻」蓄力猛擊・「必」必殺技・「閃」閃避','被打出場外：「跳」再跳，搖桿往上＋「必」飛回來'],
  any:['把對手打出畫面就得分！% 數越高，被打得越遠','按住攻擊蓄力猛擊，用來把人打出場','被打出場外：再跳一次，↑＋必殺 飛回來']}[d];
 if(h.offT>0)return T[2];
 if(!h.on)return'';const i=Math.floor(h.t/300);return i<3?T[i]:''}
export function tickHints(){const h=G.hint;if(!h)return;h.t++;if(h.offT>0)h.offT--;
 const me=G.me;if(h.off&&!h.offShown&&me&&!me.dead&&me.st>0&&(Math.abs(me.x)>620||me.y<-60)&&me.hs===0){h.offShown=true;h.offT=200}}

/* ---------- 手機虛擬搖桿：拖曳方向，不會因為手指滑動誤按到其他方向鍵 ---------- */
function setupJoystick(){
 const z=$('joy');if(!z)return;const knob=z.querySelector('.knob');let id=null,cx=0,cy=0;
 const set=(dx,dy)=>{const r=Math.hypot(dx,dy),R=48,k=r>R?R/r:1;knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;
  const L=dx<-16,Rt=dx>16,U=dy<-30&&Math.abs(dy)>Math.abs(dx)*.6,D=dy>30&&Math.abs(dy)>Math.abs(dx)*.6;
  if(U&&!td.up)tp.up=true;if(D&&!td.down)tp.down=true;td.left=L;td.right=Rt;td.up=U;td.down=D};
 z.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;const r=z.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;try{z.setPointerCapture(id)}catch(_){}set(e.clientX-cx,e.clientY-cy);G.dev='touch'});
 z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;set(e.clientX-cx,e.clientY-cy)});
 const end=e=>{if(e.pointerId!==id)return;id=null;set(0,0)};
 z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);z.addEventListener('lostpointercapture',end);
 z.addEventListener('contextmenu',e=>e.preventDefault());
}

export function setupSettings(onPauseQuit){
 $('vSfx').oninput=e=>{audio.sfx=e.target.value/100;applyVolume();saveSettings()};
 $('vMus').oninput=e=>{audio.music=e.target.value/100;applyVolume();saveSettings()};
 $('bMute').onclick=()=>{unlock();toggleMute()};
 $('quality').onchange=e=>{Q.level=e.target.value;Q.cur='';applyQuality();saveSettings()};
 $('showFps').onchange=e=>{Q.showFps=e.target.checked;saveSettings()};
 $('bFull').onclick=toggleFull;
 $('bPause').onclick=()=>setPause(!G.paused);
 $('bResume').onclick=()=>setPause(false);
 $('bPauseQuit').onclick=()=>{setPause(false);onPauseQuit()};
 addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;G.dev='kb';
  if((e.code==='Escape'||e.code==='KeyP')&&canPause()){setPause(!G.paused);e.preventDefault()}
  else if(e.code==='KeyM')toggleMute()});
 const first=()=>{unlock();if(audio.mute)applyVolume()};
 addEventListener('pointerdown',first,{passive:true});addEventListener('keydown',first);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(canPause())setPause(true);suspend()}else if(!G.paused)resume()});
 document.addEventListener('fullscreenchange',()=>{$('bFull').textContent=document.fullscreenElement?'結束全螢幕':'全螢幕'});
 $('pad').addEventListener('pointerdown',()=>{G.dev='touch'},{passive:true});
 setupJoystick();loadSettings();
 return {sfx};
}
