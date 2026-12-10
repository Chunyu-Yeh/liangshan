import * as THREE from 'three';
import {M_,mesh} from './scene.js';
import {HEROES} from '../sim/data.js';
import {TAU} from '../sim/util.js';
/* ========== 3D 角色模型 ========== */
export function limb(r1,r2,len,m,parent,seg){const g=new THREE.CylinderGeometry(r1,r2,len,seg||6);g.translate(0,-len/2,0);return mesh(g,m,0,0,0,parent)}
export function buildWeapon(wk,hand,mats,far){
 const steel=mats.add(M_('#d4d9e0',{metalness:.6,roughness:.35})),wood=mats.add(M_('#6b4423')),gold=mats.add(M_('#d9a441',{metalness:.5,roughness:.4})),red=mats.add(M_('#c62f22'));
 const g=new THREE.Group();hand.add(g);const tip=new THREE.Object3D();g.add(tip);
 if(wk==='fist'){mesh(new THREE.IcosahedronGeometry(7.5,0),mats.add(M_('#5a1d18')),0,-4,0,g);tip.position.set(0,-6,0)}
 else if(wk==='staff'){limb(3.2,3.2,190,wood,g).position.y=55;for(const y of [52,-128])mesh(new THREE.CylinderGeometry(4.2,4.2,6,8),gold,0,y,0,g);
  const ring=mesh(new THREE.TorusGeometry(13,2.4,5,12,Math.PI*1.4),steel,0,-146,0,g);ring.rotation.z=Math.PI*.8;mesh(new THREE.TorusGeometry(5,1.2,4,8),gold,9,-152,0,g);tip.position.set(0,-146,0)}
 else if(wk==='spear'){limb(2.6,2.6,190,wood,g).position.y=45;const c=mesh(new THREE.ConeGeometry(6,28,4),steel,0,-160,0,g);c.rotation.z=Math.PI;mesh(new THREE.ConeGeometry(7,16,6),red,0,-140,0,g);tip.position.set(0,-174,0)}
 else if(wk==='axe'){limb(2.4,2.4,52,wood,g).position.y=8;const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(-24,-6);s.quadraticCurveTo(-30,14,-22,30);s.lineTo(0,18);
  const blade=mesh(new THREE.ExtrudeGeometry(s,{depth:3,bevelEnabled:false}),steel,0,-30,-1.5,g);blade.rotation.z=-Math.PI/2;mesh(new THREE.BoxGeometry(8,10,6),M_('#333'),0,-38,0,g);tip.position.set(26,-38,0)}
 else if(wk==='bow'){const b=mesh(new THREE.TorusGeometry(32,2,5,16,Math.PI*.95),mats.add(M_('#8a5a2b')),0,32,0,g);b.rotation.z=-Math.PI/2-Math.PI*.475;
  const str=limb(.5,.5,62,mats.add(M_('#f2efe6')),g);str.position.set(-1,63,0);str.rotation.z=0;str.position.y=31;str.position.x=0;tip.position.set(0,-2,0)}
 else if(wk==='saber'){const s=new THREE.Shape();s.moveTo(-3,0);s.lineTo(3,0);s.quadraticCurveTo(8,40,-2,76);s.quadraticCurveTo(-1,40,-3,0);
  const bl=mesh(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}),steel,0,-10,-.8,g);bl.rotation.z=Math.PI;mesh(new THREE.BoxGeometry(14,3,7),gold,0,-9,0,g);limb(2,2,14,mats.add(M_('#3a2418')),g).position.y=6;tip.position.set(0,-84,0)}
 else if(wk==='sword'){mesh(new THREE.BoxGeometry(5,64,1.6),steel,0,-44,0,g);const c=mesh(new THREE.ConeGeometry(2.6,10,4),steel,0,-81,0,g);c.rotation.z=Math.PI;c.scale.z=.4;mesh(new THREE.BoxGeometry(16,3,7),gold,0,-10,0,g);limb(2,2,14,mats.add(M_('#2b2733')),g).position.y=5;mesh(new THREE.ConeGeometry(3,12,5),red,0,9,0,g);tip.position.set(0,-86,0)}
 return {g,tip};
}
export function buildHero(hi){
 const Hh=HEROES[hi],ms=[];const mats={add:m=>{ms.push(m);return m}};
 const robe=mats.add(M_(Hh.c)),robe2=mats.add(M_(Hh.c2)),skin=mats.add(M_(Hh.sk)),dark=mats.add(M_('#17151c')),pants=mats.add(M_('#2b2733')),boot=mats.add(M_('#1d1a22'));
 const root=new THREE.Group(),pivot=new THREE.Group(),inner=new THREE.Group();root.add(pivot);pivot.position.y=55;pivot.add(inner);inner.position.y=-55;
 const legs=[];for(const z of [8,-8]){const hip=new THREE.Group();hip.position.set(0,50,z);inner.add(hip);limb(6.5,5.5,25,pants,hip);const knee=new THREE.Group();knee.position.y=-25;hip.add(knee);limb(5.5,4.5,22,pants,knee);mesh(new THREE.BoxGeometry(17,7,10),boot,4,-24,0,knee);legs.push({hip,knee})}
 const torso=new THREE.Group();torso.position.y=50;inner.add(torso);
 mesh(new THREE.CylinderGeometry(14,17,42,7),robe,0,21,0,torso);
 mesh(new THREE.CylinderGeometry(17,22,22,7,1,true),robe,0,-8,0,torso).material.side=THREE.DoubleSide;
 mesh(new THREE.CylinderGeometry(17.6,17.6,6,7),robe2,0,6,0,torso);
 mesh(new THREE.BoxGeometry(3,30,30),robe2,12,24,0,torso).rotation.x=.0;
 if(Hh.hair==='bald'){const sash=mesh(new THREE.BoxGeometry(31,8,36),robe2,0,24,0,torso);sash.rotation.x=.7;
  const beads=mesh(new THREE.TorusGeometry(14,3,5,14),mats.add(M_('#5b3a1e')),0,40,0,torso);beads.rotation.x=Math.PI/2}
 if(Hh.wk==='bow'){const q=limb(6,5,44,mats.add(M_('#7a4a24')),torso);q.position.set(-15,52,6);q.rotation.z=-.5;for(let k=0;k<3;k++){const a=limb(.8,.8,16,mats.add(M_('#f2efe6')),torso);a.position.set(-27+k*2,66,4+k*2);a.rotation.z=Math.PI-.5}}
 const head=new THREE.Group();head.position.y=56;torso.add(head);
 mesh(new THREE.IcosahedronGeometry(14.5,1),skin,0,0,0,head);
 for(const z of [5.5,-5.5]){mesh(new THREE.BoxGeometry(2,4.5,2.5),dark,13.2,1,z,head);mesh(new THREE.BoxGeometry(2,1.8,5.5),dark,13.4,5.5,z,head).rotation.x=z>0?-.15:.15}
 mesh(new THREE.ConeGeometry(2.4,5,4),skin,15,-2,0,head).rotation.z=-Math.PI/2;
 if(Hh.hair==='top'){const cap=new THREE.Mesh(new THREE.SphereGeometry(15.2,8,6,0,TAU,0,Math.PI/2),dark);cap.position.set(-1.5,0,0);cap.rotation.z=.35;cap.castShadow=true;head.add(cap);mesh(new THREE.IcosahedronGeometry(6,0),dark,-5,17,0,head);
  const band=mesh(new THREE.TorusGeometry(14.8,1.8,4,14),mats.add(M_(Hh.band)),-1,4,0,head);band.rotation.x=Math.PI/2;band.rotation.y=.35;
  for(const z of [4,-4]){const r=mesh(new THREE.BoxGeometry(20,3.5,1.5),mats.add(M_(Hh.band)),-19,-4,z,head);r.rotation.z=.9+(z>0?.15:0)}}
 else if(Hh.hair==='bald'){for(let k=0;k<6;k++)mesh(new THREE.IcosahedronGeometry(1.4,0),mats.add(M_('#5b3a1e')),4+(k%3)*3,12-(k>2?3:0),(k%3-1)*4,head)}
 else if(Hh.hair==='wild'){for(let k=0;k<11;k++){const a=Math.PI*.15+k*Math.PI*.09,c=mesh(new THREE.ConeGeometry(5,18,4),dark,-Math.cos(a)*11-3,Math.sin(a)*11+2,(k%3-1)*7,head);c.rotation.z=a-Math.PI/2+Math.PI;c.rotation.z=Math.PI/2+a}}
 else if(Hh.hair==='cap'){mesh(new THREE.BoxGeometry(24,18,26),dark,-1,13,0,head);mesh(new THREE.BoxGeometry(28,4,30),dark,-1,6,0,head);mesh(new THREE.BoxGeometry(4,3,80),dark,-10,16,0,head)}
 if(Hh.beard===1){const b=mesh(new THREE.ConeGeometry(11,20,6),dark,6,-14,0,head);b.rotation.z=Math.PI+.25;mesh(new THREE.BoxGeometry(6,3,16),dark,12,-5,0,head)}
 else if(Hh.beard===2){mesh(new THREE.BoxGeometry(3,2,12),dark,14,-5,0,head);const b=mesh(new THREE.ConeGeometry(3,10,4),dark,11,-14,0,head);b.rotation.z=Math.PI+.2}
 const arms=[];for(const z of [19,-19]){const sh=new THREE.Group();sh.position.set(0,36,z);torso.add(sh);mesh(new THREE.IcosahedronGeometry(7.5,0),robe,0,0,0,sh);limb(6.2,5.2,21,robe,sh);
  const el=new THREE.Group();el.position.y=-21;sh.add(el);limb(4.6,4,19,mats.add(M_(Hh.hair==='bald'?Hh.sk:'#3a2a24')),el);const hand=new THREE.Group();hand.position.y=-20;el.add(hand);mesh(new THREE.IcosahedronGeometry(5,0),skin,0,0,0,hand);arms.push({sh,el,hand})}
 const wpn=buildWeapon(Hh.wk,arms[0].hand,mats);
 if(Hh.wk==='axe')buildWeapon('axe',arms[1].hand,mats,1);
 for(const m of ms){m.transparent=true}
 root.scale.setScalar(Hh.sc);
 const model={root,pivot,torso,head,legs,arms,tip:wpn.tip,mats:ms,cur:{},hero:hi};
 return model;
}

