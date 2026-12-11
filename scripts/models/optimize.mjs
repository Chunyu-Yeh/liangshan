import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,simplify,textureCompress} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
const [,,inp,out,ratio]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(inp);
for(const a of doc.getRoot().listAnimations())a.dispose();
await MeshoptSimplifier.ready;
await doc.transform(dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:+ratio||0.35,error:0.002,lockBorder:true}),
 textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[1024,1024],quality:82,slots:/baseColor/}),
 textureCompress({encoder:sharp,targetFormat:'png',resize:[1024,1024],slots:/normal|metallicRoughness/}),prune());
await io.write(out,doc);
