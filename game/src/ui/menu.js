import {HEROES,ITEMS,SUPN} from '../sim/data.js';
import {mk} from '../sim/state.js';
import {G} from '../sim/G.js';
import {menuShots,onPortrait,portraitProgress,queueAllPortraits} from '../render/portraits.js';
import {$} from './dom.js';
import {newCode} from '../net/online.js';
/* ========== 選單 ========== */
export function renderMenu(){
 $('heroes').innerHTML=HEROES.map((h,i)=>`<button type="button" class="hero" data-h="${i}" aria-pressed="${i===G.myH}"><canvas width="160" height="180" data-h="${i}"></canvas><span><b>${h.n}</b><small>${h.t}・${{fist:'拳腳',staff:'禪杖',spear:'長矛',axe:'雙板斧',bow:'弓箭',saber:'戒刀',sword:'寶劍'}[h.wk]}</small><small>${h.d}</small><small>大招：${SUPN[i][0]}</small></span></button>`).join('');
 document.querySelectorAll('.hero canvas').forEach(cc=>{const i=+cc.dataset.h;if(menuShots[i])cc.getContext('2d').drawImage(menuShots[i],0,0)});
}
$('heroes').onclick=e=>{const b=e.target.closest('.hero');if(!b)return;G.myH=+b.dataset.h;renderMenu()};
$('stab').tBodies[0].innerHTML=HEROES.map((h,i)=>`<tr><td data-l="好漢"><b>${h.n}</b></td><td data-l="必殺">${h.sp.join('／')}</td><td data-l="大招"><b>${SUPN[i][0]}</b>：${SUPN[i][1]}</td></tr>`).join('');
$('itab').tBodies[0].innerHTML=ITEMS.map(I=>`<tr><td data-l="道具"><b>${I.n}</b></td><td data-l="效果">${I.d}</td></tr>`).join('');
export function save(){try{localStorage.setItem('liangshan',JSON.stringify({n:$('nm').value,code:$('code').value,h:G.myH,nb:$('nb').value}))}catch(_){}}
try{const s=JSON.parse(localStorage.getItem('liangshan')||'{}');if(s.n)$('nm').value=String(s.n).slice(0,10);if(s.code)$('code').value=String(s.code).slice(0,20);if(s.h>=0&&s.h<HEROES.length)G.myH=s.h|0;if(s.nb!=null&&/^[0-3]$/.test(s.nb))$('nb').value=s.nb}catch(_){}
{const q=new URLSearchParams(location.search).get('room');if(q){$('code').value=q.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20);$('msg').textContent='你收到了邀請！選好好漢，按「連線對戰」就能加入房間「'+$('code').value+'」。'}else if($('code').value==='arena')$('code').value=newCode()}
addEventListener('pagehide',save);
renderMenu();
/* 頭像分批產生，載入畫面顯示進度；之後載好真實模型也會自動重拍 */
onPortrait(i=>{document.querySelectorAll(`.hero canvas[data-h="${i}"]`).forEach(cc=>{const g=cc.getContext('2d');g.clearRect(0,0,cc.width,cc.height);g.drawImage(menuShots[i],0,0)});
 const [d,n]=portraitProgress(),ld=$('load');if(ld){ld.textContent=`載入好漢 ${d}/${n}…`;if(d>=n)ld.remove()}});
queueAllPortraits();
