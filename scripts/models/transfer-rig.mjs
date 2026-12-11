// 把參考模型（已綁骨）的骨架與權重，轉移到新模型（未綁骨）上
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune} from '@gltf-transform/functions';
const [,,refPath,srcPath,outPath]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const A=await io.read(refPath),B=await io.read(srcPath);
const mul=(m,v,w)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+w*m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+w*m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+w*m[14]];
// --- 新模型：烘焙節點變換 ---
const bNode=B.getRoot().listNodes().find(n=>n.getMesh());const bm=bNode.getWorldMatrix();
const bp=bNode.getMesh().listPrimitives()[0];
const P=bp.getAttribute('POSITION'),N=bp.getAttribute('NORMAL'),UV=bp.getAttribute('TEXCOORD_0'),I=bp.getIndices();
const n=P.getCount(),pos=new Float32Array(n*3),nor=new Float32Array(n*3);let minY=1e9;
for(let i=0;i<n;i++){const p=mul(bm,P.getElement(i,[]),1);pos.set(p,i*3);minY=Math.min(minY,p[1]);if(N){let q=mul(bm,N.getElement(i,[]),0);const l=Math.hypot(...q)||1;nor.set(q.map(x=>x/l),i*3)}}
for(let i=0;i<n;i++)pos[i*3+1]-=minY;
// --- 參考模型 ---
const aNode=A.getRoot().listNodes().find(n=>n.getMesh()&&n.getSkin());const ap=aNode.getMesh().listPrimitives()[0];
const AP=ap.getAttribute('POSITION'),AJ=ap.getAttribute('JOINTS_0'),AW=ap.getAttribute('WEIGHTS_0');const an=AP.getCount();
const apos=new Float32Array(an*3);for(let i=0;i<an;i++)apos.set(AP.getElement(i,[]),i*3);
// 兩模型包圍盒對齊（只用來找對應點）
const bb=(a,c)=>{const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<c;i++)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],a[i*3+k]);mx[k]=Math.max(mx[k],a[i*3+k])}return [mn,mx]};
const [amn,amx]=bb(apos,an),[bmn,bmx]=bb(pos,n);
console.log('ref',amn,amx,'src',bmn,bmx);
// 面向檢查：頭部最前面的點 z 正負
const face=(a,c,mn,mx)=>{let z=-1e9,zm=1e9;for(let i=0;i<c;i++)if(a[i*3+1]>mn[1]+(mx[1]-mn[1])*.88){z=Math.max(z,a[i*3+2]);zm=Math.min(zm,a[i*3+2])}return [z,zm]};
console.log('head z range ref',face(apos,an,amn,amx),'src',face(pos,n,bmn,bmx));
const map=(v,k)=>amn[k]+(v-bmn[k])/(bmx[k]-bmn[k])*(amx[k]-amn[k]);
// 空間格子加速最近點搜尋
const C=0.03,grid=new Map(),key=(x,y,z)=>`${Math.floor(x/C)},${Math.floor(y/C)},${Math.floor(z/C)}`;
for(let i=0;i<an;i++){const k=key(apos[i*3],apos[i*3+1],apos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
const J=new Uint16Array(n*4),Wt=new Float32Array(n*4);
for(let i=0;i<n;i++){
 const q=[map(pos[i*3],0),map(pos[i*3+1],1),map(pos[i*3+2],2)];
 let cand=[];for(let r=1;r<=6&&cand.length<6;r++){cand=[];const cx=Math.floor(q[0]/C),cy=Math.floor(q[1]/C),cz=Math.floor(q[2]/C);
  for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)for(let dz=-r;dz<=r;dz++){const g=grid.get(`${cx+dx},${cy+dy},${cz+dz}`);if(g)cand.push(...g)}}
 const best=cand.map(j=>[j,(apos[j*3]-q[0])**2+(apos[j*3+1]-q[1])**2+(apos[j*3+2]-q[2])**2]).sort((a,b)=>a[1]-b[1]).slice(0,4);
 const acc=new Map();for(const [j,d] of best){const w=1/(Math.sqrt(d)+1e-4),jj=AJ.getElement(j,[]),ww=AW.getElement(j,[]);for(let k=0;k<4;k++)if(ww[k]>0)acc.set(jj[k],(acc.get(jj[k])||0)+ww[k]*w)}
 const top=[...acc].sort((a,b)=>b[1]-a[1]).slice(0,4),s=top.reduce((t,x)=>t+x[1],0)||1;
 top.forEach(([j,w],k)=>{J[i*4+k]=j;Wt[i*4+k]=w/s});
}
// --- 寫進參考文件：換掉網格資料與貼圖 ---
const buf=A.getRoot().listBuffers()[0];
const acc=(type,arr)=>A.createAccessor().setType(type).setArray(arr).setBuffer(buf);
ap.setAttribute('POSITION',acc('VEC3',pos));ap.setAttribute('NORMAL',acc('VEC3',nor));
const uv=new Float32Array(n*2);for(let i=0;i<n;i++)uv.set(UV.getElement(i,[]),i*2);ap.setAttribute('TEXCOORD_0',acc('VEC2',uv));
ap.setAttribute('JOINTS_0',acc('VEC4',J));ap.setAttribute('WEIGHTS_0',acc('VEC4',Wt));
const idx=new Uint32Array(I.getCount());for(let i=0;i<idx.length;i++)idx[i]=I.getScalar(i);ap.setIndices(acc('SCALAR',idx));
const am=ap.getMaterial(),bmat=bp.getMaterial();
am.getBaseColorTexture().setImage(bmat.getBaseColorTexture().getImage()).setMimeType(bmat.getBaseColorTexture().getMimeType());
if(bmat.getNormalTexture()&&am.getNormalTexture())am.getNormalTexture().setImage(bmat.getNormalTexture().getImage()).setMimeType(bmat.getNormalTexture().getMimeType());
am.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(.85);
for(const a of A.getRoot().listAnimations())a.dispose();
await A.transform(prune());
await io.write(outPath,A);console.log('wrote',outPath,n,'verts');
