/* Daily checklist: ใครพูดไปแล้วบ้าง · เคลียอัตโนมัติทุกวัน (จำในเบราว์เซอร์เครื่องที่เปิดจอ) */
{
const root=document.getElementById('dy-root');
if(root){
const st=document.createElement('style');st.textContent=`
.dy-top{background:#fff;border:1px solid var(--gray-200);border-radius:16px;padding:14px 18px;box-shadow:var(--shadow-xs);display:grid;gap:10px}
.dy-date{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px}.dy-date b{font-size:22px}.dy-date span{color:var(--gray-600);font-size:13px}
.dy-prog{display:flex;align-items:center;gap:12px}.dy-prog b{font-size:30px;font-variant-numeric:tabular-nums;color:var(--brand-900)}.dy-bar{flex:1;height:12px;border-radius:99px;background:var(--gray-200);overflow:hidden}.dy-bar i{display:block;height:100%;background:var(--success-700);border-radius:99px;transition:width .2s}
.dy-wait{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}.dy-wait .muted{margin-right:4px}
.dy-chip{font:inherit;font-size:13px;border:1px solid var(--gray-300);background:#fff;border-radius:99px;padding:4px 12px;cursor:pointer;min-height:36px}.dy-chip:hover{border-color:var(--brand-900);background:var(--brand-50)}
.dy-act{display:flex;flex-wrap:wrap;gap:8px}.dy-btn{font:inherit;font-size:14px;border:1px solid var(--gray-300);background:#fff;border-radius:10px;padding:8px 14px;cursor:pointer;min-height:44px}.dy-btn.pri{background:var(--brand-900);color:#fff;border-color:var(--brand-900)}.dy-btn.warn{border-color:var(--error-600);color:var(--error-600)}.dy-btn:focus-visible,.dy-chip:focus-visible,.dy-row button:focus-visible{outline:2px solid var(--brand-900);outline-offset:2px}
.dy-pick{background:var(--brand-50);border:2px solid var(--brand-900);border-radius:12px;padding:10px 14px;font-size:16px}.dy-pick b{color:var(--brand-900)}
.dy-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}
.dy-row{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:8px 10px}
.dy-row.done{background:var(--success-50);border-color:var(--success-200)}.dy-row.done .dy-nm{text-decoration:line-through;color:var(--gray-600)}
.dy-av{position:relative;width:40px;height:40px;border-radius:50%;background:var(--brand-100);display:grid;place-items:center;overflow:hidden;flex:none}.dy-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.dy-av b{color:var(--brand-900)}
.dy-nm{font-weight:600}.dy-sub{display:block;font-size:12px;color:var(--gray-600)}
.dy-tick{font:inherit;display:flex;align-items:center;gap:6px;border:2px solid var(--gray-300);background:#fff;border-radius:10px;padding:6px 12px;cursor:pointer;min-height:44px;font-size:14px;font-weight:600}.dy-row.done .dy-tick{background:var(--success-700);border-color:var(--success-700);color:#fff}
.dy-x{font:inherit;border:0;background:none;color:var(--gray-500);cursor:pointer;font-size:12px;padding:2px 6px;grid-column:1/-1;justify-self:end;min-height:24px}
.dy-add{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.dy-add input{font:inherit;padding:8px 10px;border:1px solid var(--gray-300);border-radius:8px;min-height:40px}
`;document.head.appendChild(st);
const CD=JSON.parse(document.getElementById('card-data').textContent),PEOPLE=CD.people,NICK=CD.nick||{},AV=CD.avatar||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const TH=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'],MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const fmtDay=s=>{const [y,m,d]=s.split('-').map(Number);return 'วัน'+TH[new Date(Date.UTC(y,m-1,d)).getUTCDay()]+'ที่ '+d+' '+MON[m-1]+' '+(y+543)};
const mem={}; // fallback ถ้า localStorage ใช้ไม่ได้
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return k in mem?mem[k]:null}},set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}};
const KEYP='pea-daily-',RK='pea-daily-roster';
let day=today(),pick=null,confirmReset=false;
const roster=()=>{const r=ls.get(RK)||{};if(!r.hidden)r.hidden=['Q'];if(!r.extra)r.extra=[];return r};
const people=()=>{const r=roster();return Object.keys(PEOPLE).filter(l=>!r.hidden.includes(l)).map(l=>({id:l,name:NICK[l]||PEOPLE[l].split(' ')[0],letter:l})).concat(r.extra.map((n,i)=>({id:'x'+i,name:n,extra:true})))};
const state=()=>{const s=ls.get(KEYP+day);return s&&s.spoke?s:{spoke:{}}};
function purge(){for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.startsWith(KEYP)&&k!==KEYP+day&&k!==RK)localStorage.removeItem(k)}}
const Q=()=>window.OV_QUEST?window.OV_QUEST.items.filter(i=>i.k!=='done'&&i.k!=='pending'):[];
function render(){
 const ppl=people(),S=state(),n=ppl.length,d=ppl.filter(p=>S.spoke[p.id]).length,wait=ppl.filter(p=>!S.spoke[p.id]);
 const hint=p=>{if(!p.letter)return '';const o=Q().filter(i=>(i.who||[]).includes(p.letter));return o.length?'การ์ด Overhaul ค้าง '+o.length+' ใบ':''};
 let h='<div class="dy-top"><div class="dy-date"><b>'+fmtDay(day)+'</b><span>ล้างอัตโนมัติเมื่อขึ้นวันใหม่ (เวลาไทย) · จำไว้ในเบราว์เซอร์เครื่องนี้ ไม่ซิงก์กับคนอื่น</span></div>'
 +'<div class="dy-prog"><b>'+d+'/'+n+'</b><span>พูดแล้ว</span><div class="dy-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+d+'"><i style="width:'+(n?d/n*100:0)+'%"></i></div></div>'
 +'<div class="dy-wait"><span class="muted">ยังไม่ได้พูด ('+wait.length+'):</span>'+(wait.length?wait.map(p=>'<button type="button" class="dy-chip" data-tick="'+esc(p.id)+'" aria-label="ทำเครื่องหมายว่า '+esc(p.name)+' พูดแล้ว">'+esc(p.name)+'</button>').join(''):'<b style="color:var(--success-700)">ครบทุกคนแล้ว 🎉</b>')+'</div>'
 +(pick?'<div class="dy-pick" role="status">คนถัดไป: <b>'+esc(pick)+'</b></div>':'')
 +'<div class="dy-act"><button type="button" class="dy-btn pri" data-act="rand"'+(wait.length?'':' disabled')+'>สุ่มคนถัดไป</button><button type="button" class="dy-btn'+(confirmReset?' warn':'')+'" data-act="reset">'+(confirmReset?'กดอีกครั้งเพื่อยืนยันเคลียใหม่':'เคลียใหม่ตอนนี้')+'</button></div></div>'
 +'<div class="dy-list">'+ppl.map(p=>{const t=S.spoke[p.id],av=p.letter&&AV[p.letter];return '<div class="dy-row'+(t?' done':'')+'"><span class="dy-av">'+(av?'<img src="'+esc(av)+'" alt="" onerror="this.remove()">':'')+'<b>'+esc(p.name[0])+'</b></span><div><span class="dy-nm">'+esc(p.name)+'</span><span class="dy-sub">'+(t?'พูดเมื่อ '+esc(t):esc(hint(p)))+'</span></div><button type="button" class="dy-tick" data-tick="'+esc(p.id)+'" aria-pressed="'+(!!t)+'">'+(t?'✓ พูดแล้ว':'ยังไม่พูด')+'</button><button type="button" class="dy-x" data-hide="'+esc(p.id)+'">'+(p.extra?'ลบชื่อ':'ซ่อนจากรายการ')+'</button></div>'}).join('')+'</div>';
 const r=roster();
 h+='<div class="dy-add"><input id="dy-name" placeholder="เพิ่มชื่อผู้เข้าร่วม (เช่น ลูกค้า)" aria-label="ชื่อผู้เข้าร่วมเพิ่ม"><button type="button" class="dy-btn" data-act="add">เพิ่ม</button>'+(r.hidden.length?'<button type="button" class="dy-btn" data-act="showall">แสดงที่ซ่อนไว้ ('+r.hidden.length+')</button>':'')+'</div>';
 root.innerHTML=h;
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const S=state();
 if(b.dataset.tick){const id=b.dataset.tick;if(S.spoke[id])delete S.spoke[id];else S.spoke[id]=new Date().toLocaleTimeString('th-TH',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit'});ls.set(KEYP+day,S);pick=null;confirmReset=false}
 else if(b.dataset.hide){const r=roster(),id=b.dataset.hide;if(id[0]==='x'&&!PEOPLE[id])r.extra.splice(Number(id.slice(1)),1);else r.hidden.push(id);ls.set(RK,r);delete S.spoke[id];ls.set(KEYP+day,S)}
 else if(b.dataset.act==='rand'){const w=people().filter(p=>!S.spoke[p.id]);pick=w.length?w[Math.floor(Math.random()*w.length)].name:null}
 else if(b.dataset.act==='reset'){if(!confirmReset){confirmReset=true;render();return}ls.del(KEYP+day);confirmReset=false;pick=null}
 else if(b.dataset.act==='add'){const v=(root.querySelector('#dy-name').value||'').trim().slice(0,40);if(!v)return;const r=roster();r.extra.push(v);ls.set(RK,r)}
 else if(b.dataset.act==='showall'){const r=roster();r.hidden=[];ls.set(RK,r)}
 else return;
 const f=b.dataset.tick?'[data-tick="'+b.dataset.tick+'"].dy-tick':null;render();if(f){const n=root.querySelector(f);if(n)n.focus()}});
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='dy-name'){const b=root.querySelector('[data-act="add"]');if(b)b.click()}});
function tickDay(){const t=today();if(t!==day){day=t;pick=null;confirmReset=false;try{purge()}catch(e){}render()}}
setInterval(tickDay,60000);document.addEventListener('visibilitychange',tickDay);
try{purge()}catch(e){}
render();
}}
