
/* ========== 場地：y 向上，主擂台頂端在 y=0 ========== */
export const EDGE=560;
export const PL=[{x:-EDGE,y:0,w:EDGE*2,s:1},{x:-430,y:190,w:240,s:0},{x:190,y:190,w:240,s:0},{x:-130,y:360,w:260,s:0}];
export const BZ={l:-1500,r:1500,t:1150,b:-780};
export const SPAWN=[-300,300,-110,110];
export const GRAV=.9,KBC=.54,DECAY=.95,STUN=.45;

/* ========== 好漢 ========== */
export const HEROES=[
 {n:'武松',t:'行者',c:'#c8372d',c2:'#e08a2c',sk:'#e9b98a',hair:'top',band:'#17151c',beard:0,wk:'fist',spd:8,air:6.6,jmp:17,wm:1,jn:2,sc:1,R:.9,S:.95,Dm:1.1,upv:22,d:'拳腳最痛，出招快',sp:['猛虎拳','虎躍撲','旋身騰踢','虎尾墜']},
 {n:'魯智深',t:'花和尚',c:'#c9852b',c2:'#8f1f1f',sk:'#e7b07d',hair:'bald',beard:1,wk:'staff',spd:6.6,air:5.7,jmp:16,wm:.78,jn:2,sc:1.12,R:1.3,S:1.15,Dm:1.15,upv:20,g:.95,d:'最重，很難被打飛',sp:['金剛震地','禪杖橫衝','旋杖登天','千斤墜']},
 {n:'林沖',t:'豹子頭',c:'#2f5fc4',c2:'#d9a441',sk:'#e9bf92',hair:'top',band:'#f2efe6',beard:2,wk:'spear',spd:7.8,air:6.3,jmp:16.8,wm:.95,jn:2,sc:1,R:1.35,S:1.05,Dm:1,upv:22,ctr:1,d:'長矛最遠，會反擊',sp:['回馬槍（反擊）','槍出如龍','挑槍上天','槍落如雨']},
 {n:'李逵',t:'黑旋風',c:'#3d404b',c2:'#b3261e',sk:'#9a6a46',hair:'wild',beard:1,wk:'axe',spd:7.3,air:6,jmp:16.5,wm:.85,jn:2,sc:1.05,R:1.05,S:1.05,Dm:1.1,upv:21,d:'雙斧又重又猛',sp:['飛斧','旋斧衝','旋風升天','斧劈華山']},
 {n:'花榮',t:'小李廣',c:'#e8e2d2',c2:'#2f8f5b',sk:'#f1c9a0',hair:'top',band:'#2f8f5b',beard:0,wk:'bow',spd:8,air:6.8,jmp:17.2,wm:1.08,jn:2,sc:.98,R:1,S:1,Dm:.9,upv:23,d:'弓箭遠攻，身手靈活',sp:['連珠箭','飛燕步','騰空翻','流星墜']},
 {n:'燕青',t:'浪子',c:'#2f9e6a',c2:'#d9483b',sk:'#f2cca6',hair:'top',band:'#d9483b',beard:0,wk:'saber',spd:9,air:7.4,jmp:17.5,wm:1.15,jn:3,sc:.95,R:1.05,S:.9,Dm:.95,upv:25,d:'最快，可三段跳',sp:['燕子穿林','穿林掠影','燕子翻雲','落葉腿']},
 {n:'宋江',t:'及時雨',c:'#6b4fa0',c2:'#d9a441',sk:'#c99a6e',hair:'cap',beard:2,wk:'sword',spd:7.6,air:6.4,jmp:16.8,wm:.95,jn:2,sc:1,R:1.1,S:1,Dm:1,upv:22,regen:1,d:'每 2 秒自動降 1%',sp:['金錢鏢','及時奔襲','雲龍上天','天罡落']}];
export const SUPN=[['醉拳打虎','往前衝的連續醉拳，最後一拳把人打飛'],['倒拔垂楊柳','舉杖重砸地面，四周的人全被震飛'],['風雪山神廟','無敵長距離突刺，一路刺穿'],['黑旋風','邊轉邊往前衝的旋風斧，連砍六下'],['百步穿楊','同時射出三支強力箭'],['浪子相撲','衝上去抓人，往背後摔出去'],['及時雨','無敵、降 35%，並把周圍的人推開']];

/* ========== 招式資料 ==========
   判定 H(開始幀, 結束幀, 前方距離, 高度, 半徑, 傷害, 發射角度, 基礎擊飛B, 擊飛成長G)
   角度以面向為準：0 水平往前、90 正上、負數往下、大於 90 往後 */
export const H_=(f0,f1,x,y,r,d,a,b,g,o)=>Object.assign({f0,f1,x,y,r,d,a,b,g},o||{});
export const BASE={
 jab:{d:16,p:'jab',h:[H_(4,6,42,64,26,3,45,10,.3)]},
 ftilt:{d:26,p:'slash',h:[H_(8,11,58,62,32,8,35,24,.8)]},
 utilt:{d:26,p:'upswing',h:[H_(6,12,12,100,36,7,88,18,.7)]},
 dtilt:{d:20,p:'low',h:[H_(6,9,56,16,28,6,22,20,.6)]},
 fsmash:{d:46,p:'bigswing',sm:1,h:[H_(15,19,70,62,42,16,38,30,1.02)]},
 usmash:{d:44,p:'upbig',sm:1,h:[H_(12,18,10,112,46,15,86,30,1)]},
 dsmash:{d:42,p:'dsplit',sm:1,h:[H_(10,14,64,16,36,14,25,28,.95,{grp:0}),H_(10,14,-64,16,36,14,155,28,.95,{grp:0})]},
 nair:{d:30,p:'spin',air:1,land:8,h:[H_(5,20,0,58,52,8,45,18,.75)]},
 fair:{d:32,p:'slash',air:1,land:12,h:[H_(8,12,56,58,38,11,40,24,.9)]},
 bair:{d:28,p:'back',air:1,land:10,h:[H_(7,10,-56,58,36,12,140,26,.95)]},
 uair:{d:26,p:'upswing',air:1,land:8,h:[H_(6,10,4,118,40,8,85,18,.75)]},
 dair:{d:36,p:'stomp',air:1,land:16,h:[H_(10,15,8,-2,38,12,-80,18,.85)]},
 side:{d:38,p:'dash',mv:[[6,20,15,1]],h:[H_(6,18,40,60,38,9,30,26,.7)]},
 up:{d:42,p:'rise',mv:[[4,18,3,22]],h:[H_(4,14,16,80,40,5,82,28,.45),H_(16,20,16,112,44,6,70,32,.75)]},
 down:{d:34,p:'pound',h:[H_(12,16,72,12,42,10,45,28,.75,{grp:0}),H_(12,16,-72,12,42,10,135,28,.75,{grp:0})]},
 downA:{d:40,p:'stomp',air:1,land:14,mv:[[6,40,0,-26]],h:[H_(6,40,8,0,38,10,-70,22,.6)]},
 ledgeAtk:{d:30,p:'slash',inv:[0,12],h:[H_(10,14,50,40,42,7,30,35,.4)]}};
export const NEU=[
 {d:42,p:'jab',h:[H_(16,19,62,64,36,15,32,34,1)]},
 {d:46,p:'pound',h:[H_(18,22,120,14,62,12,60,36,.8,{grp:0}),H_(18,22,-120,14,62,12,120,36,.8,{grp:0})]},
 {d:40,p:'counter',ctr:[4,22]},
 {d:36,p:'throw',pj:[[12,'axe',30,80,13,9]]},
 {d:24,p:'shoot',pj:[[10,'arrow',40,66,26,0]]},
 {d:36,p:'flurry',mv:[[0,30,3,null]],h:[H_(6,8,46,60,32,3,60,8,.1),H_(12,14,46,60,32,3,60,8,.1),H_(18,20,46,60,32,3,60,8,.1),H_(26,30,52,60,38,6,40,28,.8)]},
 {d:34,p:'throw',pj:[[12,'coin',34,70,18,3],[12,'coin',34,70,18,0],[12,'coin',34,70,18,-3]]}];
export const CTR2={d:26,p:'dash',inv:[0,20],h:[H_(3,7,64,62,48,13,35,36,.95)]};
export const SUP=[
 {d:60,p:'flurry',mv:[[0,40,4,null]],h:[6,14,22,30].map(f=>H_(f,f+3,50,62,42,4,60,10,.1)).concat([H_(44,50,62,62,50,14,40,40,1.1)])},
 {d:56,p:'pound',inv:[0,40],h:[H_(26,32,0,20,210,20,60,40,1,{rad:1})]},
 {d:44,p:'dash',inv:[0,34],mv:[[8,30,20,0]],h:[H_(8,30,50,60,52,20,35,40,1.05)]},
 {d:96,p:'spin',mv:[[0,96,4.5,null]],h:[0,1,2,3,4].map(k=>H_(8+16*k,12+16*k,0,58,95,5,70,14,.1,{rad:1})).concat([H_(88,92,0,58,100,10,45,40,1,{rad:1})])},
 {d:40,p:'shoot',pj:[[18,'parrow',40,70,28,3],[18,'parrow',40,66,28,0],[18,'parrow',40,62,28,-3]]},
 {d:40,p:'grab',mv:[[4,16,12,null]],h:[H_(6,18,50,60,48,18,135,40,1.1)]},
 {d:50,p:'heal',inv:[0,40],heal:[10,35],h:[H_(10,16,0,60,160,8,50,44,.5,{rad:1})]}];
export const PJ={arrow:{d:6,a:25,b:18,g:.45,gr:.05,life:70,r:10},parrow:{d:15,a:35,b:34,g:1,gr:.02,life:80,r:13},axe:{d:9,a:45,b:24,g:.7,gr:.45,life:90,r:18},coin:{d:4,a:40,b:14,g:.4,gr:.12,life:50,r:9}};
export function prep(m,R,S,Dm,noR){
 const c=JSON.parse(JSON.stringify(m)),sf=v=>Math.round(v*S);c.d=sf(c.d);
 if(c.h)for(const h of c.h){h.f0=sf(h.f0);h.f1=Math.max(h.f0,sf(h.f1));if(!noR&&!h.rad){h.x*=R;h.r*=1+(R-1)*.5}h.d=Math.round(h.d*Dm*10)/10}
 if(c.mv)c.mv=c.mv.map(v=>[sf(v[0]),sf(v[1]),v[2],v[3]]);
 if(c.pj)c.pj=c.pj.map(p=>[sf(p[0])].concat(p.slice(1)));
 if(c.ctr)c.ctr=c.ctr.map(sf);if(c.inv)c.inv=c.inv.map(sf);if(c.heal)c.heal=[sf(c.heal[0]),c.heal[1]];
 const fs=[];if(c.h)for(const h of c.h)fs.push(h.f0,h.f1);if(c.pj)for(const p of c.pj)fs.push(p[0]);if(c.ctr)fs.push(...c.ctr);if(c.heal)fs.push(c.heal[0]);
 c.a0=fs.length?Math.min(...fs):Math.round(c.d/3);c.a1=fs.length?Math.max(...fs):c.a0;return c}
export const MOVES=HEROES.map((Hh,i)=>{
 const M={};for(const k in BASE)M[k]=prep(BASE[k],Hh.R,Hh.S,Hh.Dm);
 M.up.mv[0][3]=Hh.upv;M.neu=prep(NEU[i],1,1,1,1);M.ctr2=prep(CTR2,1,1,1,1);M.sup=prep(SUP[i],1,1,1,1);return M});

/* ========== 道具 ========== */
export const ITEMS=[
 {n:'酒罈',s:'-30%',d:'% 數降 30',c:'#f0a35e',w:3},
 {n:'戰鼓',s:'氣滿！',d:'大招氣條立刻集滿',c:'#ffd76a',w:2},
 {n:'神行甲馬',s:'加速！',d:'10 秒內跑得更快，還能多跳一段',c:'#6fe0a5',w:2},
 {n:'猛虎符',s:'傷害 +50%',d:'10 秒內所有攻擊傷害 +50%',c:'#ff7a5c',w:2},
 {n:'護心鏡',s:'護體！',d:'10 秒內受到的傷害減半、擊飛減少',c:'#9fd3ff',w:2}];
export const BUFF=600,ITEM_LIFE=900,ITEM_MAX=4;

