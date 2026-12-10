/* 點對點連線層（PeerJS）
   - 同一個房間代碼：第一個人當房主，其他人連到房主；房主把大家的狀態轉發給所有人
   - 兩人同時搶房主：搶輸的改當玩家；連不上房主（剛好離開）就稍等再重試，最多重試數次
   - 心跳：超過 TIMEOUT 毫秒沒收到對方資料就當作斷線
   - 房主離開：由 online.js 決定誰接手，並用 joinRoom 重新進房 */
import Peer from 'peerjs';
export const PREFIX='liangshan-brawl-v2-';
/* STUN／TURN：幫忙穿過 NAT 與防火牆。下面是公開免費的伺服器（品質不保證）；
   之後若要上架、提高連線成功率，可以換成付費 TURN（例如 Cloudflare、Twilio、Metered），只要改這裡 */
export const ICE=[
 {urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},
 {urls:'turn:eu-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'},
 {urls:'turn:us-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'}];
const TIMEOUT=10000;
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mkPeer=id=>new Peer(id,{config:{iceServers:ICE},debug:0});

function tryHost(code){
 return new Promise((res,rej)=>{
  const p=mkPeer(PREFIX+code);let done=false;
  p.on('open',()=>{done=true;res(p)});
  p.on('error',err=>{if(done)return;done=true;try{p.destroy()}catch(_){}rej(err)});
  setTimeout(()=>{if(!done){done=true;try{p.destroy()}catch(_){}rej({type:'timeout'})}},10000);
 })}
function tryClient(code){
 return new Promise((res,rej)=>{
  const p=mkPeer();let done=false;const fail=err=>{if(done)return;done=true;try{p.destroy()}catch(_){}rej(err)};
  p.on('open',()=>{const c=p.connect(PREFIX+code,{reliable:true});c.on('open',()=>{if(done)return;done=true;res({p,c})});c.on('error',fail)});
  p.on('error',fail);setTimeout(()=>fail({type:'timeout'}),9000);
 })}

/* 進房：回傳和舊版相同的 api。preferHost=true 時優先搶房主（換房主時用） */
export async function joinRoom(code,{preferHost=false,attempts=5,onStatus=()=>{}}={}){
 let lastErr=null;
 for(let i=0;i<attempts;i++){
  if(i>0){onStatus(`重試中（${i}/${attempts-1}）…`);await sleep(600+Math.random()*900+(preferHost?0:i*400))}
  try{const p=await tryHost(code);return makeApi(p,null,true)}
  catch(e){lastErr=e;if(e.type!=='unavailable-id'){if(/browser-incompatible/.test(e.type))throw e;continue}}
  if(preferHost&&i<attempts-1)continue; // 換房主：舊房主的代號還沒釋放，等一下再搶
  try{const {p,c}=await tryClient(code);return makeApi(p,c,false)}
  catch(e){lastErr=e}
 }
 throw lastErr||{type:'timeout'};
}

function makeApi(peer,hostConn,isHost){
 const net={id:peer.id,mine:{},table:{},conns:new Map(),seen:new Map(),dead:false,lostFn:null,snap:[],dirty:true,hostSeen:Date.now()};
 const lost=why=>{if(net.dead)return;net.dead=true;clearInterval(hb);try{peer.destroy()}catch(_){}if(net.lostFn)net.lostFn(why)};
 const broadcast=()=>{const m={t:'all',tb:net.table};for(const c of net.conns.values())if(c.open)try{c.send(m)}catch(_){}};
 const api={
  presence(p){Object.assign(net.mine,p);for(const k in net.mine)if(net.mine[k]===null)delete net.mine[k];
   net.table[net.id]=Object.assign({},net.mine);net.dirty=true;
   if(isHost)broadcast();else if(hostConn&&hostConn.open)try{hostConn.send({t:'p',p:net.mine})}catch(_){}
   return Promise.resolve()},
  peers(){if(net.dirty){net.snap=Object.entries(net.table).filter(([,pr])=>isObj(pr)).map(([id,pr])=>({peer:id,isMe:id===net.id,sameTab:id===net.id,presence:pr}));net.dirty=false}return net.snap},
  lastTable(){return Object.assign({},net.table)},
  id:()=>net.id,isHost:()=>isHost,connected:()=>!net.dead,onLost(fn){net.lostFn=fn},
  close(){net.dead=true;clearInterval(hb);try{peer.destroy()}catch(_){}}
 };
 peer.on('disconnected',()=>{if(!net.dead)try{peer.reconnect()}catch(_){}});
 peer.on('error',err=>{if(net.dead)return;if(err&&/network|server|socket|disconnected/.test(err.type||''))return;if(!isHost&&err&&err.type==='peer-unavailable')lost('host');});
 if(isHost){
  peer.on('connection',c=>{
   const drop=()=>{net.conns.delete(c.peer);net.seen.delete(c.peer);delete net.table[c.peer];net.dirty=true};
   c.on('open',()=>{if(net.conns.size>=12){c.close();return}net.conns.set(c.peer,c);net.seen.set(c.peer,Date.now())});
   c.on('data',d=>{if(isObj(d)&&d.t==='p'&&isObj(d.p)&&net.conns.has(c.peer)){net.table[c.peer]=d.p;net.seen.set(c.peer,Date.now());net.dirty=true}});
   c.on('close',drop);c.on('error',drop);
  });
 }else{
  hostConn.on('data',d=>{if(isObj(d)&&d.t==='all'&&isObj(d.tb)){net.hostSeen=Date.now();const t={};for(const k in d.tb)if(k!==net.id&&isObj(d.tb[k]))t[k]=d.tb[k];if(net.table[net.id])t[net.id]=net.table[net.id];net.table=t;net.dirty=true}});
  hostConn.on('close',()=>lost('host'));hostConn.on('error',()=>lost('host'));
 }
 /* 心跳檢查：房主踢掉太久沒消息的玩家；玩家發現房主太久沒消息就當作房主離開 */
 const hb=setInterval(()=>{const now=Date.now();
  if(isHost){for(const [id,t] of net.seen)if(now-t>TIMEOUT){const c=net.conns.get(id);try{c&&c.close()}catch(_){}net.conns.delete(id);net.seen.delete(id);delete net.table[id];net.dirty=true}}
  else if(now-net.hostSeen>TIMEOUT)lost('host');
 },1000);
 return api;
}

export function netErr(e){
 const t=e&&e.type||'';
 if(t==='browser-incompatible')return '這個瀏覽器不支援連線，請改用 Chrome、Edge 或 Safari 最新版。';
 if(t==='timeout'||t==='peer-unavailable'||t==='unavailable-id')return '找不到房主或連不上房主。請確認房間代碼正確；如果房主剛離開，等幾秒再試或按「換新房間代碼」。也可能是網路擋住了，換成手機熱點試試。';
 if(/network|server|socket/.test(t))return '連不到連線服務，請稍後再試，或換個網路（例如手機熱點）。';
 return '連線失敗，請稍後再試。（'+t+'）';
}
