import {G} from './G.js';
import {BUFF,BZ,ITEMS,ITEM_LIFE,ITEM_MAX,PL} from './data.js';
/* ========== 道具邏輯 ========== */
export const itemOwner=()=>G.mode!=='online'||!!(G.R&&G.R.isHost());
export function spawnItem(x,y,vy){if(G.items.length>=ITEM_MAX)return;let r=Math.random()*ITEMS.reduce((s,I)=>s+I.w,0),k=0;while(k<ITEMS.length-1&&r>=ITEMS[k].w){r-=ITEMS[k].w;k++}G.items.push({id:++G.itemSeq,k,x,y,vy,land:false,t:0})}
export function skyDrop(){const p=PL[Math.random()*PL.length|0];spawnItem(p.x+30+Math.random()*(p.w-60),760,0)}
export function dropAt(){if(Math.random()<.5)skyDrop()}
export function useItem(e,k){G.events.push({t:'pick',e});
 if(k===0)e.pc=Math.max(0,e.pc-30);else if(k===1)e.mt=100;else e.bf[['spd','pow','shd'][k-2]]=BUFF;
 G.fx.push({k:'txt',x:e.x,y:e.y+150,t:0,txt:ITEMS[k].n+' '+ITEMS[k].s,c:ITEMS[k].c});
}
export function tryPick(e){
 if(e.dead||e.st<=0)return;
 for(const it of G.items){if(it.gone||G.picked.includes(it.id))continue;
  if(Math.abs(it.x-e.x)<40&&it.y>e.y-20&&it.y<e.y+110){useItem(e,it.k);if(itemOwner())it.gone=1;else G.picked.push(it.id)}}
}
export function itemsTick(all,pickers){
 if(itemOwner()){
  if(all.length>=2&&--G.itemT<=0){G.itemT=480+(Math.random()*360|0);skyDrop()}
  for(const it of G.items){
   if(it.land){it.t++;continue}
   it.vy=Math.max(it.vy-.3,-3.5);const oy=it.y;it.y+=it.vy;
   if(it.vy<=0)for(const p of PL)if(it.x>p.x&&it.x<p.x+p.w&&oy>=p.y&&it.y<=p.y){it.y=p.y;it.land=true;break}
  }
 }
 for(const e of pickers)tryPick(e);
 if(itemOwner())G.items=G.items.filter(it=>!it.gone&&it.t<ITEM_LIFE&&it.y>BZ.b);
}

