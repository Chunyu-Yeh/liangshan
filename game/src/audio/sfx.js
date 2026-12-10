/* 音效與背景音樂：全部用 Web Audio 即時合成，不需要音檔
   瀏覽器規定要等玩家第一次點擊或按鍵後才能出聲，unlock() 會在那時被呼叫 */
let ac=null,master,sfxBus,musBus,noiseBuf=null,musicOn=false,nextBeat=0,step=0,timer=null;
export const audio={sfx:.8,music:.45,mute:false};
function init(){
 if(ac)return true;
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 ac=new C();master=ac.createGain();master.connect(ac.destination);
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(master);
 sfxBus=ac.createGain();sfxBus.connect(comp);musBus=ac.createGain();musBus.connect(comp);
 noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 applyVolume();return true;
}
export function applyVolume(){if(!ac)return;master.gain.value=audio.mute?0:1;sfxBus.gain.value=audio.sfx;musBus.gain.value=audio.music*.55}
export function unlock(){if(!init())return;if(ac.state==='suspended')ac.resume();if(!musicOn)startMusic()}
export function suspend(){if(ac&&ac.state==='running')ac.suspend()}
export function resume(){if(ac&&ac.state==='suspended')ac.resume()}

/* ---------- 合成小工具 ---------- */
const now=()=>ac.currentTime;
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(type,f0,f1,t,dur,vol,bus){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,.004,vol,dur);o.connect(g);g.connect(bus||sfxBus);o.start(t);o.stop(t+dur+.05)}
function noise(t,dur,vol,type,f0,f1,q,bus){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type||'bandpass';f.frequency.setValueAtTime(f0||1200,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;env(g,t,.003,vol,dur);s.connect(f);f.connect(g);g.connect(bus||sfxBus);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const ok=()=>ac&&ac.state==='running'&&!audio.mute;

/* ---------- 遊戲音效 ---------- */
export const sfx={
 hit(K,A){if(!ok())return;const t=now(),p=Math.min(1,K/150);
  noise(t,.06+p*.12,.35+p*.4,'bandpass',2400-p*1400,500,.8);tone('sine',140-p*50,40,t,.12+p*.25,.5+p*.5);
  if(A>=12)tone('square',90,35,t,.2+p*.2,.18)},
 finish(){if(!ok())return;const t=now();tone('sine',90,22,t,1.3,1);noise(t,1.1,.6,'lowpass',3000,120,.5);tone('sawtooth',55,30,t+.05,.9,.15);noise(t+.02,.25,.5,'highpass',6000,2000,.5)},
 ko(){if(!ok())return;const t=now();tone('sine',70,25,t,1,.9);noise(t,.9,.55,'lowpass',2500,80,.4);noise(t,.15,.4,'highpass',5000,3000,.5)},
 swing(){if(!ok())return;noise(now(),.12,.12,'bandpass',600,2600,2.5)},
 jump(){if(!ok())return;noise(now(),.1,.1,'bandpass',500,1600,2)},
 airjump(){if(!ok())return;const t=now();noise(t,.14,.13,'bandpass',800,2800,3);tone('triangle',660,990,t,.12,.06)},
 dodge(){if(!ok())return;noise(now(),.16,.12,'bandpass',2600,700,3)},
 land(){if(!ok())return;tone('sine',110,60,now(),.07,.12)},
 pick(){if(!ok())return;const t=now();tone('triangle',880,0,t,.12,.22);tone('triangle',1320,0,t+.08,.2,.2)},
 shoot(){if(!ok())return;const t=now();tone('triangle',420,180,t,.12,.25);noise(t,.15,.1,'bandpass',1500,3000,2)},
 counter(){if(!ok())return;const t=now();for(const f of [1200,1810,2650])tone('square',f,0,t,.35,.06);noise(t,.08,.4,'highpass',4000,0,1)},
 super(){if(!ok())return;const t=now();for(const [f,v] of [[98,.5],[147,.3],[262,.18],[389,.12],[523,.08]])tone('sine',f,f*.98,t,1.6,v);noise(t,.3,.25,'bandpass',900,300,1)},
 ui(){if(!ok())return;tone('triangle',1046,0,now(),.06,.15)},
 beep(hi){if(!ok())return;tone('square',hi?1046:784,0,now(),.12,.1)},
 grab(){if(!ok())return;tone('sine',300,200,now(),.08,.15)},
};

/* ---------- 背景音樂：五聲音階撥弦＋太鼓，隨機但有規律的樂句 ---------- */
const SCALE=[0,3,5,7,10];// 羽調式（A 小調五聲）
const ROOT=220;let phrase=[],seed=7;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function newPhrase(){phrase=[];let deg=0;for(let i=0;i<16;i++){deg=Math.max(-2,Math.min(8,deg+Math.round((rnd()-.5)*3)));phrase.push(rnd()<.72?deg:null)}phrase[0]=0;phrase[15]=null}
function pluck(t,deg,vol){const o=Math.floor(deg/5),s=SCALE[(deg%5+5)%5],f=ROOT*Math.pow(2,(s+12*o)/12);
 const osc=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();osc.type='triangle';o2.type='sawtooth';osc.frequency.value=f;o2.frequency.value=f*2.003;
 fl.type='lowpass';fl.frequency.setValueAtTime(3200,t);fl.frequency.exponentialRampToValueAtTime(500,t+.4);
 const g2=ac.createGain();g2.gain.value=.25;env(g,t,.003,vol,.9);osc.connect(g);o2.connect(g2);g2.connect(g);g.connect(fl);fl.connect(musBus);osc.start(t);o2.start(t);osc.stop(t+1);o2.stop(t+1)}
function taiko(t,vol){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.3);env(g,t,.003,vol,.35);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+.4);noise(t,.05,vol*.3,'lowpass',900,0,1,musBus)}
function bell(t,vol){noise(t,.08,vol,'highpass',7000,0,1,musBus)}
function schedule(){
 const spb=60/112/2;// 八分音符
 while(nextBeat<ac.currentTime+.25){
  const b=step%16,bar=Math.floor(step/16);
  if(b===0&&bar%2===0)newPhrase();
  const deg=phrase[b];if(deg!=null)pluck(nextBeat,deg+(bar%4===3?2:0),.22);
  if(b%8===0)taiko(nextBeat,.55);else if(b%8===6||b%8===7&&bar%2)taiko(nextBeat,.28);
  if(b%4===2)bell(nextBeat,.05);
  if(b===0)pluck(nextBeat,-5,.16);if(b===8)pluck(nextBeat,bar%2?-3:-5,.14);
  nextBeat+=spb;step++;
 }
}
function startMusic(){if(musicOn||!ac)return;musicOn=true;newPhrase();nextBeat=ac.currentTime+.1;timer=setInterval(()=>{if(ac.state==='running')schedule()},40)}
