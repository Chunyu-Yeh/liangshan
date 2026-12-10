import {BZ,HEROES,MOVES,SPAWN,SUPN} from './data.js';
import {G} from './G.js';
import {clamp} from './util.js';
import {dropAt,itemOwner} from './items.js';
export function mk(o){return Object.assign({key:'',x:0,y:0,vx:0,vy:0,kx:0,ky:0,f:1,pc:0,st:3,mv:'',mf:0,ak:0,cg:0,chg:0,pend:0,pdir:'n',pdx:0,hs:0,hsMax:0,hstop:0,inv:0,dg:'',df:0,ddx:0,dcool:0,ldg:0,lt:0,lcool:0,lag:0,jumps:1,ground:false,onSolid:false,drop:0,ff:0,usedUp:0,usedSide:0,usedAD:0,dead:0,rd:0,slot:0,hit:[],cf:[],hero:0,pj:[],pjc:0,mt:0,bf:{spd:0,pow:0,shd:0},rg:0,fz:0,name:'',bot:false,ab:0,abDir:'n',abx:0,sb:0,sbDir:'n',sbx:0,jb:0,db:0,ub:0,roll:0,trail:[],hold:0,think:0,plan:0},o)}
export function respawn(e,fromSky){e.x=SPAWN[e.slot%4];e.y=fromSky?560:0;e.vx=e.vy=e.kx=e.ky=0;e.pc=0;e.inv=fromSky?150:60;e.mv='';e.hs=0;e.dead=0;e.dg='';e.ldg=0;e.lag=0;e.f=e.x<0?1:-1;e.ground=!fromSky;e.jumps=HEROES[e.hero].jn-1;e.usedUp=e.usedSide=e.usedAD=0;e.cg=0;e.pend=0}
export const PCOL=['#ff4b3a','#3d8fd1','#f5c518','#3fbf6f'];
export function label(e){return e===G.me?'你':e.pl?'P'+e.pl:e.bot?HEROES[e.hero].n:e.name}
export const isInv=e=>{if(e.inv>0)return true;if(e.dg){const w=e.dg==='spot'?[2,18]:e.dg==='roll'?[3,16]:[2,16];return e.df>=w[0]&&e.df<=w[1]}if(e.mv){const m=MOVES[e.hero][e.mv];if(m&&m.inv&&e.mf>=m.inv[0]&&e.mf<=m.inv[1])return true}return false};
export function ko(e){
 if(e.dead||e.st<=0)return;e.st--;e.dead=70;G.events.push({t:'ko',e});e.mv='';e.hs=0;e.cg=0;e.ldg=0;
 G.fx.push({k:'blast',x:clamp(e.x,BZ.l+60,BZ.r-60),y:clamp(e.y,BZ.b+60,BZ.t-60),t:0,c:HEROES[e.hero].c,ang:Math.atan2(-e.y*.6,-e.x)});G.shake=Math.max(G.shake,22);
 if(itemOwner())dropAt(e);e.bf={spd:0,pow:0,shd:0};
}

/* 大招橫幅與致命一擊特效：只放資料，畫面由 render 負責 */
export function supFx(e){G.events.push({t:'super',e});G.fx.push({k:'sup',t:0,c:HEROES[e.hero].c,txt:HEROES[e.hero].n+'・'+SUPN[e.hero][0]+'！'})}
export function startFinish(v){G.fin={e:v,t:0}}
