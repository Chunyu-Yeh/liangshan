import {G} from '../sim/G.js';
import {$} from './dom.js';
/* ========== 輸入：鍵盤（可分兩組）、觸控、手把 ========== */
export const ACTS=['left','right','up','down','jump','atk','sp','dodge','super'];
export const SETS={
 main:{left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],jump:['Space','KeyI'],atk:['KeyJ','KeyZ'],sp:['KeyK','KeyX'],dodge:['KeyL','KeyC'],super:['KeyU','KeyV']},
 kb1:{left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS'],jump:['Space','KeyI'],atk:['KeyJ'],sp:['KeyK'],dodge:['KeyL'],super:['KeyU']},
 kb2:{left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown'],jump:['ShiftRight','Numpad0'],atk:['Comma','Numpad1'],sp:['Period','Numpad2'],dodge:['Slash','Numpad3'],super:['Quote','Numpad5']}};
export const GAMEKEYS=new Set(Object.values(SETS).flatMap(S=>Object.values(S).flat()));
export const kc={},kpc=new Set(),td={},tp={};
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(!e.repeat)kpc.add(e.code);kc[e.code]=true;if((G.me||G.mode==='local'||G.mode==='lobby')&&GAMEKEYS.has(e.code))e.preventDefault()});
addEventListener('keyup',e=>{kc[e.code]=false});
addEventListener('blur',()=>{for(const k in kc)kc[k]=false});
for(const btn of $('pad').querySelectorAll('button')){
 const a=btn.dataset.a,off=()=>{td[a]=false};
 btn.addEventListener('pointerdown',e=>{e.preventDefault();td[a]=true;tp[a]=true;try{btn.setPointerCapture(e.pointerId)}catch(_){}});
 btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('lostpointercapture',off);
 btn.addEventListener('contextmenu',e=>e.preventDefault());
}
/* 手把：標準配置（Xbox／PS／Switch Pro 皆可）。A 攻擊、B 必殺、X 跳、Y 大招、LB/RB/LT/RT 閃避 */
export const pads=()=>{try{return navigator.getGamepads?[...navigator.getGamepads()]:[]}catch(_){return[]}};
export function padState(i){
 const g=pads()[i];if(!g||!g.connected)return null;
 const b=k=>!!(g.buttons[k]&&(g.buttons[k].pressed||g.buttons[k].value>.5)),ax=g.axes[0]||0,ay=g.axes[1]||0;
 return{left:ax<-.5||b(14),right:ax>.5||b(15),up:ay<-.6||b(12),down:ay>.6||b(13),atk:b(0),sp:b(1),jump:b(2),super:b(3),dodge:b(4)||b(5)||b(6)||b(7),start:b(9)}}
export const firstPad=()=>pads().findIndex(g=>g&&g.connected);
export function rawHeld(src){
 if(src.kind==='pad')return padState(src.i)||{};
 const S=SETS[src.kind],h={};for(const a of ACTS)h[a]=S[a].some(c=>kc[c]);
 if(src.kind==='main'){for(const a of ACTS)h[a]=h[a]||!!td[a];const i=firstPad(),p=i>=0?padState(i):null;if(p)for(const a of ACTS)h[a]=h[a]||!!p[a]}
 return h}
export function readCtl(ctl){
 const h=rawHeld(ctl.src),pv=ctl.prev||{},kb=ctl.src.kind==='pad'?null:SETS[ctl.src.kind];
 const P=a=>!!(kb&&kb[a].some(c=>kpc.has(c)))||(ctl.src.kind==='main'&&!!tp[a])||(!!h[a]&&!pv[a]);
 ctl.prev=h;
 return{left:!!h.left,right:!!h.right,up:!!h.up,down:!!h.down,atk:!!h.atk,jumpP:P('jump'),atkP:P('atk'),spP:P('sp'),dodgeP:P('dodge'),superP:P('super'),downP:P('down'),leftP:P('left'),rightP:P('right'),startP:!!h.start&&!pv.start}}
export const mainCtl={src:{kind:'main'},prev:{}};
export function readIn(){return readCtl(mainCtl)}
export function clearPressed(){kpc.clear();for(const k in tp)tp[k]=false}
/* 手把震動：被打或打中人時 */
export function rumble(e,str){
 let i=-1;if(e.ctl&&e.ctl.src.kind==='pad')i=e.ctl.src.i;else if(e===G.me)i=firstPad();if(i<0)return;
 const g=pads()[i];try{g&&g.vibrationActuator&&g.vibrationActuator.playEffect('dual-rumble',{duration:Math.min(420,60+str*8),strongMagnitude:Math.min(1,str/25),weakMagnitude:Math.min(1,str/12)}).catch(()=>{})}catch(_){}
}

