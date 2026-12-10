import {G} from '../sim/G.js';
import {BZ} from '../sim/data.js';
import {TANF,cam,camera} from './scene.js';
import {clamp} from '../sim/util.js';
import {H} from './canvas.js';
/* ========== 鏡頭 ========== */
export function updCam(){
 const pts=G.ents.filter(e=>e.st>0&&!e.dead&&e.x>BZ.l+100&&e.x<BZ.r-100&&e.y>BZ.b+60&&e.y<BZ.t-60);
 let x0=-620,x1=620,y0=-120,y1=420;
 for(const e of pts){x0=Math.min(x0,e.x-220);x1=Math.max(x1,e.x+220);y0=Math.min(y0,e.y-120);y1=Math.max(y1,e.y+260)}
 let cx=(x0+x1)/2,cy=(y0+y1)/2,d=Math.max((x1-x0)/2/(TANF*16/9),(y1-y0)/2/TANF);d=clamp(d,880,2900);
 if(G.fin&&G.fin.t<26){cx=G.fin.e.x;cy=G.fin.e.y+60;d=700}
 const k=G.fin&&G.fin.t<26?.25:.07;cam.x+=(cx-cam.x)*k;cam.y+=(cy-cam.y)*k;cam.d+=(d-cam.d)*k;
 const sx=G.shake?(Math.random()-.5)*G.shake*1.6:0,sy=G.shake?(Math.random()-.5)*G.shake*1.6:0;
 camera.position.set(cam.x+sx,cam.y+70+sy,cam.d);camera.lookAt(cam.x+sx*.5,cam.y-20,0);
 G.PPU=H/(2*TANF*cam.d);
}

