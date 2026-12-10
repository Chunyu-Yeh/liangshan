/* 畫質：高／中／低／自動。自動模式下，如果連續幾秒低於 45fps 就降一級 */
import * as THREE from 'three';
import {renderer,sun,MOBILE,fitRenderer,clouds,ruins,stage} from './scene.js';
export const Q={level:'auto',cur:'',fps:60,showFps:false,lowT:0,note:''};
const LV={
 high:{dpr:2,shadow:2048,soft:true,shadows:true,deco:1},
 medium:{dpr:1.5,shadow:1024,soft:false,shadows:true,deco:1},
 low:{dpr:1,shadow:512,soft:false,shadows:false,deco:0}};
export function effective(){return Q.level==='auto'?(Q.cur||(MOBILE?'medium':'high')):Q.level}
export function applyQuality(level){
 const k=level||effective(),c=LV[k];Q.cur=k;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,c.dpr));fitRenderer();
 renderer.shadowMap.type=c.soft?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
 sun.castShadow=c.shadows;sun.shadow.mapSize.set(c.shadow,c.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 clouds.forEach((g,i)=>g.visible=c.deco||i%3===0);ruins.forEach((g,i)=>g.visible=c.deco||i<3);
 stage.traverse(o=>{if(o.isPointLight)o.visible=!!c.deco});
}
/* 每幀呼叫：量 FPS，自動降畫質 */
let lastT=0,acc=0,n=0;
export function tickFps(now){
 if(lastT){acc+=now-lastT;n++;if(acc>=500){Q.fps=Math.round(n*1000/acc);acc=0;n=0;
  if(Q.level==='auto'&&!document.hidden){if(Q.fps<45)Q.lowT++;else Q.lowT=0;
   if(Q.lowT>=6){const next=Q.cur==='high'?'medium':Q.cur==='medium'?'low':'';if(next){applyQuality(next);Q.note='畫面不夠順，已自動降低畫質';Q.noteT=180}Q.lowT=0}}}}
 lastT=now}
