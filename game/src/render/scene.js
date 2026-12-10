import * as THREE from 'three';
import {SERIF,gl} from './canvas.js';
import {EDGE,PL} from '../sim/data.js';
/* ========== 3D：渲染器、鏡頭 ========== */
export const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'});
export const MOBILE=matchMedia('(pointer:coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio||1,MOBILE?1.5:2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
export const scene=new THREE.Scene();scene.fog=new THREE.Fog('#c98a7a',3200,9000);
export const FOV=32,camera=new THREE.PerspectiveCamera(FOV,16/9,10,20000);
export const TANF=Math.tan(FOV*Math.PI/360);
export const cam={x:0,y:200,d:1800};
export function fitRenderer(){const r=gl.getBoundingClientRect();if(r.width>0)renderer.setSize(r.width,r.height,false)}
new ResizeObserver(fitRenderer).observe(gl);fitRenderer();
export const M_=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,flatShading:true,roughness:.85,metalness:0},o||{}));
export function mesh(g,m,x,y,z,parent){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;if(parent)parent.add(o);return o}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

/* 燈光 */
scene.add(new THREE.HemisphereLight('#ffd9b0','#3b2c52',1.1));
export const sun=new THREE.DirectionalLight('#ffe2b8',2.2);sun.position.set(-500,1300,900);sun.castShadow=true;
sun.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);Object.assign(sun.shadow.camera,{left:-1200,right:1200,top:1000,bottom:-600,near:100,far:3500});sun.shadow.bias=-.0008;
scene.add(sun);scene.add(sun.target);
export const rim=new THREE.DirectionalLight('#9fb4ff',.7);rim.position.set(600,400,-800);scene.add(rim);

/* 天空 */
{const g=new THREE.SphereGeometry(12000,32,16),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{},
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 p;void main(){float h=p.y;vec3 top=vec3(.14,.10,.27),mid=vec3(.48,.23,.35),hor=vec3(.88,.47,.29),low=vec3(.96,.76,.42);vec3 c=h>.25?mix(mid,top,smoothstep(.25,.7,h)):h>.02?mix(hor,mid,smoothstep(.02,.25,h)):mix(low,hor,smoothstep(-.2,.02,h));gl_FragColor=vec4(c,1.);}'});
 scene.add(new THREE.Mesh(g,m));
 const s=new THREE.Mesh(new THREE.CircleGeometry(520,40),new THREE.MeshBasicMaterial({color:'#ffe9b4',fog:false}));s.position.set(-1800,250,-9000);scene.add(s);
 const halo=new THREE.Mesh(new THREE.CircleGeometry(1100,40),new THREE.MeshBasicMaterial({color:'#ffcf8a',transparent:true,opacity:.25,fog:false}));halo.position.set(-1800,250,-9050);scene.add(halo);}
/* 遠山 */
{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 [['#5a3d66',-4200,900],['#4a3358',-5600,1300],['#3b2c52',-7200,1800]].forEach(([c,z,h])=>{const m=M_(c,{fog:true});for(let i=0;i<14;i++){const r=500+rnd()*900;const o=new THREE.Mesh(new THREE.ConeGeometry(r,h*(.5+rnd()*.7),5+(rnd()*3|0)),m);o.position.set(-7000+i*1050+rnd()*400,-900+h*.3,z+rnd()*600);o.rotation.y=rnd()*3;scene.add(o)}});}
/* 水面 */
export const water=new THREE.Mesh(new THREE.PlaneGeometry(30000,20000),M_('#3a4076',{roughness:.25,metalness:.35,flatShading:false}));water.rotation.x=-Math.PI/2;water.position.y=-1100;water.receiveShadow=true;scene.add(water);
/* 瀑布懸崖 */
export const fallTex=canvasTex(64,256,(g,w,h)=>{g.fillStyle='#bfe3ff';g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.fillStyle=`rgba(255,255,255,${.3+Math.random()*.6})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,10+Math.random()*40)}for(let i=0;i<60;i++){g.fillStyle='rgba(120,170,220,.5)';g.fillRect(Math.random()*w,Math.random()*h,2,30)}});
fallTex.wrapS=fallTex.wrapT=THREE.RepeatWrapping;fallTex.repeat.set(2,3);
export function cliff(x,z,w,h,fw){const g=new THREE.Group();const rock=M_('#5b4a5e');
 mesh(new THREE.BoxGeometry(w,h,500,3,6,2),rock,0,0,0,g);mesh(new THREE.ConeGeometry(w*.55,500,6),rock,0,-h/2-230,0,g).rotation.x=Math.PI;
 mesh(new THREE.BoxGeometry(w*1.05,60,520),M_('#4d7a4a'),0,h/2+20,0,g);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(fw,h+900),new THREE.MeshBasicMaterial({map:fallTex,transparent:true,opacity:.85,fog:true}));f.position.set(0,-450,252);g.add(f);
 for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(120+Math.random()*80,0),new THREE.MeshBasicMaterial({color:'#e8f2ff',transparent:true,opacity:.35}));m.position.set((Math.random()-.5)*fw*1.4,-h/2-860+Math.random()*80,260);g.add(m)}
 g.position.set(x,200,z);scene.add(g);return g}
cliff(-2600,-3200,1100,2200,360);cliff(3000,-3800,900,2600,260);
/* 浮空遺跡 */
export const ruins=[];
export function ruin(x,y,z,s){const g=new THREE.Group(),st=M_('#8a7f8f'),dk=M_('#6a5f70');
 mesh(new THREE.CylinderGeometry(140,40,160,7),M_('#5b4a5e'),0,-110,0,g);mesh(new THREE.CylinderGeometry(150,140,30,7),M_('#4d7a4a'),0,-20,0,g);
 const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const hh=80+Math.random()*180;const p=mesh(new THREE.CylinderGeometry(16,18,hh,8),st,-90+i*60,hh/2,(Math.random()-.5)*60,g);p.rotation.z=(Math.random()-.5)*.25}
 mesh(new THREE.BoxGeometry(160,22,40),dk,-30,190,0,g).rotation.z=.2;
 g.position.set(x,y,z);g.scale.setScalar(s);g.userData={y,ph:Math.random()*6};scene.add(g);ruins.push(g);return g}
ruin(-1500,300,-1500,1);ruin(1500,550,-1900,1.2);ruin(300,1100,-2600,.9);ruin(-700,-500,-1100,.8);ruin(2200,-200,-1300,.9);ruin(-2300,900,-2600,1);
/* 聚義廳 */
{const g=new THREE.Group(),red=M_('#8f1f1f'),dark=M_('#2a2140'),gold=M_('#d9a441');
 mesh(new THREE.CylinderGeometry(520,120,420,7),M_('#5b4a5e'),0,-230,0,g);mesh(new THREE.CylinderGeometry(540,520,40,7),M_('#4d7a4a'),0,-10,0,g);
 mesh(new THREE.BoxGeometry(520,40,240),M_('#cbbba0'),0,20,0,g);
 for(let i=0;i<6;i++)mesh(new THREE.CylinderGeometry(10,10,150,8),red,-200+i*80,115,90,g);
 mesh(new THREE.BoxGeometry(440,140,170),M_('#5a2a22'),0,110,0,g);
 const roof=mesh(new THREE.ConeGeometry(380,140,4),dark,0,260,0,g);roof.rotation.y=Math.PI/4;roof.scale.set(1.5,1,.75);
 const roof2=mesh(new THREE.ConeGeometry(250,110,4),dark,0,360,0,g);roof2.rotation.y=Math.PI/4;roof2.scale.set(1.4,1,.7);
 mesh(new THREE.BoxGeometry(120,40,6),gold,0,215,95,g);
 g.position.set(1700,-120,-3300);scene.add(g);}
/* 雲 */
export const clouds=[];
for(let i=0;i<16;i++){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#ffe1c8',flatShading:true,transparent:true,opacity:.85,roughness:1});
 for(let k=0;k<4;k++){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(80+Math.random()*90,0),m);o.position.set(k*110-160,Math.random()*40,Math.random()*60);g.add(o)}
 g.position.set(-5000+Math.random()*10000,Math.random()<.5?-900-Math.random()*400:900+Math.random()*900,-3600-Math.random()*2500);g.scale.setScalar(1.6);g.userData.v=.3+Math.random()*.6;scene.add(g);clouds.push(g)}

/* 主擂台 */
export const stage=new THREE.Group();scene.add(stage);
{
 const front=canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#8f1f1f';g.fillRect(0,0,w,h);g.fillStyle='#d9a441';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);for(let x=14;x<w;x+=46){g.fillRect(x,14,26,5);g.fillRect(x,h-19,26,5);g.fillRect(x+10,14,6,h-28)}});
 const top=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#9a5a32';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle=y%32?'#8a4f2c':'#a3643a';g.fillRect(0,y,w,15)}g.fillStyle='rgba(0,0,0,.2)';for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=16)g.fillRect(x+(y%32?32:0),y,2,16)});
 top.wrapS=THREE.RepeatWrapping;top.repeat.set(4,1);
 const wood=M_('#9a5a32',{map:top,flatShading:false}),fr=M_('#ffffff',{map:front,flatShading:false}),red=M_('#7a1a1a');
 const slab=new THREE.Mesh(new THREE.BoxGeometry(EDGE*2,40,320),[fr,fr,wood,red,fr,red]);slab.position.set(0,-20,0);slab.castShadow=slab.receiveShadow=true;stage.add(slab);
 mesh(new THREE.BoxGeometry(EDGE*2+16,8,330),M_('#d9a441'),0,-44,0,stage);
 const rockM=M_('#6a5566');const rock=mesh(new THREE.ConeGeometry(EDGE*1.05,520,9,3),rockM,0,-310,0,stage);rock.rotation.x=Math.PI;rock.scale.z=.42;
 mesh(new THREE.ConeGeometry(260,300,7),M_('#5b4a5e'),-180,-560,30,stage).rotation.x=Math.PI;
 mesh(new THREE.ConeGeometry(180,240,6),M_('#5b4a5e'),220,-520,-20,stage).rotation.x=Math.PI;
 const grass=M_('#4d7a4a');for(const s of [-1,1])mesh(new THREE.BoxGeometry(40,24,330),grass,s*(EDGE-10),-58,0,stage);
 /* 燈籠 */
 const lan=new THREE.MeshStandardMaterial({color:'#ff6a3a',emissive:'#ff3b1a',emissiveIntensity:1.2,flatShading:true});
 for(const s of [-1,1]){mesh(new THREE.CylinderGeometry(4,4,120,6),M_('#3a2a1e'),s*(EDGE-30),60,-130,stage);mesh(new THREE.CylinderGeometry(14,14,26,8),lan,s*(EDGE-30),112,-130,stage);
  const pl=new THREE.PointLight('#ff7a3a',2,500,1.5);pl.position.set(s*(EDGE-30),112,-110);stage.add(pl)}
 /* 替天行道大旗 */
 const flag=canvasTex(128,512,(g,w,h)=>{g.fillStyle='#d9a441';g.fillRect(0,0,w,h);g.strokeStyle='#8a6420';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#b3261e';g.font='900 90px '+SERIF;g.textAlign='center';['替','天','行','道'].forEach((c,i)=>g.fillText(c,w/2,110+i*110))});
 mesh(new THREE.CylinderGeometry(7,9,760,8),M_('#2a2140'),420,300,-700,stage);
 const fg=new THREE.Mesh(new THREE.PlaneGeometry(130,500,1,8),new THREE.MeshStandardMaterial({map:flag,side:THREE.DoubleSide,roughness:.9}));fg.position.set(488,400,-700);fg.castShadow=true;stage.add(fg);stage.userData.flag=fg;
}
/* 木台 */
for(const p of PL)if(!p.s){
 const g=new THREE.Group();
 mesh(new THREE.BoxGeometry(p.w,14,150),M_('#a0662f'),0,-7,0,g);mesh(new THREE.BoxGeometry(p.w-12,10,140),M_('#6b3f1d'),0,-19,0,g);
 for(const s of [-1,1]){mesh(new THREE.BoxGeometry(14,40,14),M_('#8f1f1f'),s*(p.w/2-12),-30,50,g);mesh(new THREE.BoxGeometry(14,40,14),M_('#8f1f1f'),s*(p.w/2-12),-30,-50,g)}
 const cm=new THREE.MeshStandardMaterial({color:'#fff4ea',flatShading:true,transparent:true,opacity:.55,roughness:1});
 for(let k=0;k<7;k++){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(14+Math.random()*10,1),cm);o.position.set(-p.w/2+20+k*(p.w-40)/6,-44-Math.random()*10,Math.random()*60-30);o.scale.y=.6;g.add(o)}
 g.position.set(p.x+p.w/2,p.y,0);g.userData={y:p.y};scene.add(g);
}

