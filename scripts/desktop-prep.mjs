// 把根目錄建置好的網頁（index.html、assets、models）複製到 desktop/app，給桌面版打包用
import fs from 'fs';import path from 'path';
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'desktop','app');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of ['index.html','assets','models']){
  const s=path.join(root,f);if(!fs.existsSync(s))throw new Error('找不到 '+f+'，請先執行 npm run build');
  fs.cpSync(s,path.join(out,f),{recursive:true,filter:p=>!path.basename(p).startsWith('_test')});
}
console.log('desktop/app 準備好了：',fs.readdirSync(out).join(', '));
