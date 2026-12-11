// 梁山大亂鬥 桌面版（Electron）
// 把建置好的網頁（app/ 資料夾）用 app:// 協定載入，讓 3D 模型等檔案可以正常讀取
const {app,BrowserWindow,protocol,net,Menu,shell}=require('electron');
const path=require('path');const {pathToFileURL}=require('url');

protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);

if(!app.requestSingleInstanceLock())app.quit();

function createWindow(){
  const w=new BrowserWindow({
    width:1280,height:800,minWidth:800,minHeight:500,
    backgroundColor:'#1a1020',title:'梁山大亂鬥',autoHideMenuBar:true,
    icon:path.join(__dirname,'build','icon.png'),
    webPreferences:{contextIsolation:true,sandbox:true,backgroundThrottling:false}
  });
  w.loadURL('app://game/index.html');
  // 外部連結（例如授權說明）用系統瀏覽器開，不在遊戲視窗裡開
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return {action:'deny'};});
  w.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('app://')){e.preventDefault();if(/^https?:/.test(url))shell.openExternal(url);}});
  // F11 切換全螢幕
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){w.setFullScreen(!w.isFullScreen());e.preventDefault();}});
  return w;
}

app.whenReady().then(()=>{
  const root=path.join(__dirname,'app');
  protocol.handle('app',req=>{
    let p=decodeURIComponent(new URL(req.url).pathname);
    if(!p||p==='/')p='/index.html';
    const f=path.normalize(path.join(root,p));
    if(!f.startsWith(root+path.sep))return new Response('forbidden',{status:403});
    return net.fetch(pathToFileURL(f).toString());
  });
  Menu.setApplicationMenu(null);
  const w=createWindow();
  app.on('second-instance',()=>{if(w.isMinimized())w.restore();w.focus();});
});
app.on('window-all-closed',()=>app.quit());
