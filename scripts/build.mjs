// 建置 game/ 原始碼，輸出到專案根目錄（GitHub Pages 直接讀 main 分支根目錄）
// 會覆蓋根目錄的 index.html、assets/、models/（這三個都是建置產物，不要手動改）
import {build} from 'vite';import fs from 'fs';import path from 'path';
const root=path.resolve(import.meta.dirname,'..'),dist=path.join(root,'dist');
await build({root:path.join(root,'game'),configFile:path.join(root,'game/vite.config.js'),logLevel:'warn'});
for(const d of ['assets','models'])fs.rmSync(path.join(root,d),{recursive:true,force:true});
for(const f of fs.readdirSync(dist)){
 if(f.startsWith('_test'))continue;
 fs.cpSync(path.join(dist,f),path.join(root,f),{recursive:true,filter:s=>!path.basename(s).startsWith('_test')||!!process.env.VITE_DEBUG});
}
fs.rmSync(dist,{recursive:true,force:true});
console.log('built →',fs.readdirSync(path.join(root,'assets')).join(', '));
