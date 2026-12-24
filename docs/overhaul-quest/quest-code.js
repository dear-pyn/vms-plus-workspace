{
const D=window.OV_QUEST, root=document.getElementById('qs-root');
if(root&&D){
const CD=JSON.parse(document.getElementById('card-data').textContent), PEOPLE=CD.people, NICK=CD.nick||{}, AV=CD.avatar||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={done:['เสร็จแล้ว','#067647','#ECFDF3',1],deploy:['รอทดสอบ','#3538CD','#EEF4FF',.8],doing:['กำลังทำ','#B54708','#FFFAEB',.5],proto:['ต้นแบบเสร็จ · ยังไม่เข้า dev','#A80689','#FFF5FD',.25],todo:['เป็นการ์ดแล้ว · รอทำ','#475467','#F2F4F7',0],nocard:['ยังไม่เป็นการ์ด','#D92D20','#FEF3F2',0],pending:['รอตัดสิน/รอลูกค้า','#667085','#fff',null]};
const ORDER=['doing','deploy','proto','todo','nocard','pending','done'];
D.items.forEach(i=>{i.k=i.pending?'pending':(i.state==='off'?'todo':i.state)});
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'], WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
const pd=iso=>{const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10), add=(s,n)=>iso(new Date(pd(s).getTime()+n*864e5));
const TODAY=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const fs=s=>{const d=pd(s);return d.getUTCDate()+' '+MON[d.getUTCMonth()]};
const fd=s=>fs(s)+' '+(pd(s).getUTCFullYear()+543);
const nm=l=>NICK[l]||(PEOPLE[l]||l).split(' ')[0];
const HOLS=new Set(['2026-12-31','2027-01-01','2027-04-06','2027-04-13','2027-04-14','2027-04-15','2027-05-03','2027-05-04']);
const isOff=s=>{const w=pd(s).getUTCDay();return w===0||w===6||HOLS.has(s)};
const prevWork=s=>{while(isOff(s))s=add(s,-1);return s};
const DLN={D1:['P0','ส่ง 29 ม.ค.'],D2:['P1','ส่ง 14 ก.พ.'],D3:['P2','ส่ง 6 พ.ค.'],D4:['P3','ถึง 13 พ.ค.'],W:['—','รอตัดสิน']};
let cmode='w',selWho='',selState='',cm=0,selDay='',util=50,team=12,mdDef={nocard:4,todo:3,proto:2,doing:2,deploy:1};
const est=i=>i.md!=null?i.md:(mdDef[i.k]!=null?mdDef[i.k]:2);
const score=a=>{const c=a.filter(i=>ST[i.k][3]!==null&&!i.defect);return c.length?c.reduce((s,i)=>s+ST[i.k][3],0)/c.length*100:0};
const av1=l=>{const src=AV[l];return '<span class="qs-av" title="'+esc(PEOPLE[l]||l)+' · ผู้รับผิดชอบในการ์ด FLO">'+(src?'<img src="'+esc(src)+'" alt="" onerror="this.remove()">':'')+'<b>'+esc(nm(l)[0])+'</b></span>'};
const hasW=i=>i.who&&i.who.length;
const avs=i=>hasW(i)?'<span class="qs-avs">'+i.who.map(av1).join('')+'</span>':'<span class="qs-noas">'+(i.flo?'การ์ดยังไม่มี assignee':'ยังไม่มีผู้รับ')+'</span>';
const floA=k=>'<a target="_blank" rel="noopener" href="https://flo.odt.co.th/products/205/items/'+esc(k.replace('MTD-',''))+'">'+esc(k)+'</a>';
const link=i=>i.flo?floA(i.flo):(i.parent?'<span class="qs-nc">'+(i.partial?'การ์ดครอบแค่บางส่วน':'ยังไม่มีการ์ดของตัวเอง')+'</span> <span class="qs-par">('+(i.partial?'ดู ':'การ์ดใกล้เคียง ')+floA(i.parent)+')</span>':'<span class="qs-nc">ไม่มีการ์ด</span>');
const vis=i=>(!selState||i.k===selState)&&(!selWho||(selWho==='_none'?!hasW(i):(i.who||[]).includes(selWho)));
const prb=i=>i.dl&&i.dl!=='W'?'<span class="qs-pr p'+DLN[i.dl][0].slice(1)+'" title="'+DLN[i.dl][0]+' · '+DLN[i.dl][1]+(i.rank?' · ลำดับที่ '+i.rank:'')+'">'+DLN[i.dl][0]+(i.rank?' #'+i.rank:'')+'</span>':'';
const GK=k=>(k==='deploy'||k==='proto')?'doing':k;
const MI=k=>({ship:'🚩',end:'🏁',freeze:'🧊',uat:'🧪',ntf:'📣',cmt:'👥'}[k]||'🚩');
const card=i=>'<div class="qs-c k-'+GK(i.k)+'" style="--c:'+ST[GK(i.k)][1]+';--bg:'+ST[GK(i.k)][2]+'"><div class="qs-ct"><span class="qs-pill">'+ST[i.k][0]+(i.defect?' · Defect':'')+'</span>'+prb(i)+avs(i)+'</div><b>'+esc(i.title)+'</b><small>'+link(i)+(i.cat?' · '+esc(i.cat):'')+(i.code?' · รีวิว '+esc(i.code):'')+(i.jo?' · JO1 '+esc(i.jo):'')+(i.md?' · '+i.md+' MD':'')+'</small>'+(i.covers&&i.covers.length?'<small class="qs-par">ครอบคลุมข้อ: '+i.covers.map(esc).join(' · ')+'</small>':'')+(i.why?'<small class="qs-par">'+esc(i.why)+'</small>':'')+(i.due?'<em>เสร็จภายใน '+fs(i.due)+' <i>(ร่าง)</i></em>':(i.k==='pending'?'<em class="nd">ยังไม่กำหนดวัน</em>':''))+'</div>';
const open=()=>D.items.filter(i=>i.k!=='done'&&i.k!=='pending');
function capDay(){return team*util/100}
function forecast(){ // คิวต่อกันตามลำดับ P0>P1>P2>P3 ใช้กำลังรวม
 const res={};let cum=0;const o=open();
 D.deliveries.forEach(dv=>{const a=o.filter(i=>i.dl===dv.id);const md=a.reduce((s,i)=>s+est(i),0);cum+=md;res[dv.id]={a,md,known:a.reduce((s,i)=>s+(i.md!=null?i.md:0),0),unk:a.filter(i=>i.md==null).length,cum}});
 const fin=m=>{let need=m,d=TODAY,n=0;if(need<=0)return TODAY;while(need>0&&n<500){d=add(d,1);n++;if(!isOff(d))need-=capDay()}return d};
 D.deliveries.forEach(dv=>{const r=res[dv.id];r.fast=fin(r.cum*.7);r.exp=fin(r.cum);r.slow=fin(r.cum*1.3);r.dead=prevWork(dv.d);r.rag=r.slow<=r.dead?'g':(r.exp<=r.dead?'a':'r')});
 return res}
function weekRows(){const rows=[];const o=open().filter(i=>i.due);for(let w='2026-12-28';w<='2027-05-10';w=add(w,7)){const e=add(w,6),its=o.filter(i=>i.due>=w&&i.due<=e),md=its.reduce((s,i)=>s+est(i),0),wdn=[0,1,2,3,4].filter(k=>!isOff(add(w,k))).length;rows.push({w,e,n:its.length,md,cap:capDay()*wdn,unk:its.filter(i=>i.md==null).length})}return rows}
function render(){
 const keep={sc:(root.querySelector('.qs-flow')||{}).scrollLeft||0,open:[...root.querySelectorAll('details[data-k]')].filter(d=>d.open).map(d=>d.dataset.k),foc:document.activeElement&&root.contains(document.activeElement)?document.activeElement.getAttribute('data-f'):null};
 const all=D.items,scope=all.filter(i=>i.k!=='pending'&&!i.defect),P=Math.round(score(all)),cnt={};ORDER.forEach(k=>cnt[k]=all.filter(i=>i.k===k).length);
 const fc=forecast(),o=open(),noas=o.filter(i=>!hasW(i)).length,wk=weekRows(),peak=wk.slice().sort((a,b)=>b.md/(b.cap||1)-a.md/(a.cap||1))[0];
 let h='<div class="qs-help"><b>อ่านหน้านี้ยังไง</b> ① สรุปว่าส่งทันไหม ② เส้นทาง E2E = คอลัมน์ตามขั้นของ flow ใต้ขั้นคือการ์ด (กรอบประแดง = ยังไม่เป็นการ์ด) ③ ปฏิทิน = งานต้องเสร็จวันไหน · <b>P0</b> ส่ง 29 ม.ค. · <b>P1</b> ส่ง 14 ก.พ. พร้อมเอกสาร · <b>P2</b> ส่ง 6 พ.ค. · <b>P3</b> หลังส่งมอบ · วันที่ที่มี "(ร่าง)" เป็นข้อเสนอของ Claude ทีมต้องยืนยัน</div>';
 // ---- สรุป PM
 h+='<div class="sec-head"><h2>สรุปสำหรับ PM</h2><span class="muted">ข้อมูล ณ '+fd(D.updated)+' · วันนี้ '+fd(TODAY)+'</span></div><div class="qs-top"><div class="qs-big"><div><b>เสร็จแล้ว '+cnt.done+'</b><span>ใบ</span></div><div><b>เหลือ '+o.length+'</b><span>ใบ</span></div><div><b class="g">รอตัดสิน '+cnt.pending+'</b><span>ไม่นับในเหลือ</span></div><div><b class="g">'+P+'%</b><span>ถ่วงน้ำหนักสถานะ (นับตามจำนวนใบ ไม่ใช่ตามขนาดงาน)</span></div></div>'
 +'<div class="qs-xp" role="img" aria-label="สัดส่วนสถานะ">'+['done','deploy','doing','proto','todo','nocard'].map(k=>{const n=scope.filter(i=>i.k===k).length;return n?'<i style="width:'+(n/scope.length*100)+'%;background:'+ST[k][1]+'" title="'+ST[k][0]+' '+n+'"></i>':''}).join('')+'</div>'
 +'<div class="qs-stats">'+ORDER.map(k=>'<button type="button" data-f="st'+k+'" aria-pressed="'+(selState===k)+'" class="qs-stat'+(selState===k?' on':'')+'" data-st="'+k+'" style="--c:'+ST[k][1]+'"><i></i><b>'+cnt[k]+'</b><span>'+ST[k][0]+'</span></button>').join('')+'</div></div>';
 h+='<div class="qs-dl">'+D.deliveries.map(dv=>{const r=fc[dv.id],left=Math.round((pd(dv.d)-pd(TODAY))/864e5),rg={g:['เขียว · น่าจะทัน','ok'],a:['เหลือง · เสี่ยง','mid'],r:['แดง · คาดว่าไม่ทัน','no']}[r.rag],nc=r.a.filter(i=>i.k==='nocard').length,na=r.a.filter(i=>!hasW(i)).length;
  return '<div class="qs-dv '+rg[1]+'"><div class="qs-dvh"><b class="qs-pr p'+dv.p.slice(1)+'">'+dv.p+'</b><span>'+esc(dv.t)+'</span></div><div class="qs-rag '+rg[1]+'">'+rg[0]+'</div><ul><li>กำหนดส่ง <b>'+fd(dv.d)+'</b> · อีก '+left+' วัน'+(isOff(dv.d)?' <span class="qs-bad">(ตรงวันหยุด → ต้องเสร็จ '+WD[pd(r.dead).getUTCDay()]+'. '+fs(r.dead)+')</span>':'')+'</li><li>เหลือ <b>'+r.a.length+' ใบ</b> · ยังไม่เป็นการ์ด '+nc+' · ยังไม่มีผู้รับ '+na+'</li><li>ขนาดงาน <b>'+Math.round(r.known)+' MD</b> ที่ประเมินแล้ว + <b>'+Math.round(r.md-r.known)+' MD</b> ประเมินหยาบ ('+r.unk+' ใบไม่มี MD)</li><li>คาดเสร็จ <b>'+fs(r.exp)+'</b> <small>(เร็วสุด '+fs(r.fast)+' · ช้าสุด '+fs(r.slow)+' · คิวต่อจากรอบก่อนหน้า)</small></li></ul></div>'}).join('')+'</div>';
 h+='<details class="qs-set" data-k="set"><summary>ตั้งค่าสมมติของการพยากรณ์ (แก้ได้)</summary><div class="qs-sg"><label>คนที่ลง Overhaul <input type="number" min="1" max="30" value="'+team+'" data-set="team"> คน<small>Dev 8 + QA 2 + BA 2</small></label><label>ใช้เวลากับ Overhaul จริง <input type="number" min="10" max="100" step="5" value="'+util+'" data-set="util"> %<small>JO1 ยังมีงานซ่อม/บำรุงรักษาด้วย</small></label><label>MD เริ่มต้นเมื่อยังไม่มีประมาณการ ไม่มีการ์ด <input type="number" min="0" step=".5" value="'+mdDef.nocard+'" data-set="nocard"><small>รอทำ '+mdDef.todo+' · ต้นแบบ '+mdDef.proto+' · กำลังทำ '+mdDef.doing+'</small></label></div><p class="qs-note">กำลังรวม = '+capDay().toFixed(1)+' MD/วันทำงาน · ข้ามเสาร์-อาทิตย์และวันหยุดที่ Hub รู้ · ตัวเลข MD ประเมินหยาบเป็นค่าสมมติ ไม่ใช่ประมาณการของทีม</p></details>';
 // ---- ภาระต่อสัปดาห์
 const mx=Math.max.apply(null,wk.map(r=>Math.max(r.md,r.cap)))||1;
 h+='<div class="sec-head"><h2>ภาระรายสัปดาห์เทียบกำลังคน</h2><span class="muted">แท่ง = MD ที่ครบกำหนดสัปดาห์นั้น · เส้นดำ = กำลังที่มี · แดง = เกินกำลัง</span></div><div class="qs-ld">'+wk.filter(r=>r.n||r.w<='2027-02-15').map(r=>{const q=r.cap?r.md/r.cap:0,c=q>1.3?'no':q>1?'mid':'ok';return '<div class="qs-lr"><span>'+fs(r.w)+'–'+fs(r.e)+'</span><div class="qs-lb"><i class="'+c+'" style="width:'+(r.md/mx*100)+'%"></i><u style="left:'+(r.cap/mx*100)+'%"></u></div><b class="'+c+'">'+Math.round(r.md)+' / '+Math.round(r.cap)+' MD</b><small>'+r.n+' ใบ'+(r.unk?' · '+r.unk+' ใบ MD ประเมินหยาบ':'')+'</small></div>'}).join('')+'</div>';
 // ---- ความเสี่ยง + ต้องตัดสินใจ
 const dear=o.filter(i=>(i.who||[]).includes('D')).length,p1=fc.D2,w=cnt.pending;
 h+='<div class="sec-head"><h2>ความเสี่ยง และต้องตัดสินใจสัปดาห์นี้</h2><span class="muted">สรุปโดย senior PM agent 23/12 · ตัวเลขคำนวณสดจากข้อมูล</span></div><div class="qs-rk"><div><h3>ต้องตัดสินใจ/ลงมือก่อน</h3><ol>'
 +'<li><b>มอบหมายคน + สร้างการ์ด</b> งานที่เหลือ '+noas+'/'+o.length+' ใบยังไม่มีผู้รับ · '+o.filter(i=>i.k==='nocard').length+' ใบยังไม่เป็นการ์ด <small>ขอบเขต: PM/BA · เสนอเสร็จ 28 ธ.ค.</small></li>'
 +'<li><b>ให้ dev ประเมิน MD</b> '+o.filter(i=>i.md==null).length+' ใบยังไม่มีประมาณการ (P1 ไม่มีเลยสักใบ) <small>เสนอ 30 ธ.ค.</small></li>'
 +'<li><b>ตัดขอบเขต P0</b> สัปดาห์ '+fs(peak.w)+' หนักสุด '+Math.round(peak.md)+' MD เทียบกำลัง '+Math.round(peak.cap)+' → เลื่อนอะไรไป P1/P2 <small>เสนอ 4 ม.ค.</small></li>'
 +'<li><b>ยืนยันกำหนดส่งกับ กฟภ.</b> 14 ก.พ. เป็นวันอาทิตย์ และต้องแจ้งล่วงหน้า 5 วันทำการ → <b>22 ม.ค.</b> (ส่ง 29 ม.ค.) · <b>5 ก.พ.</b> (ส่งศุกร์ 12 ก.พ.)</li>'
 +'<li><b>ขอสิทธิ์เครื่องสแกน Security</b> (Fortify SCA · Black Duck · WebInspect) จาก กฟภ. ก่อน 25 ม.ค.</li></ol></div><div><h3>ความเสี่ยงที่ทำให้ไม่ทัน</h3><ol>'
 +'<li><b>P0 เกินกำลัง</b> เหลือ '+fc.D1.a.length+' ใบ ≈ '+Math.round(fc.D1.md)+' MD เทียบกำลัง ~'+Math.round(capDay()*5)+' MD/สัปดาห์ และ SIT/UAT เหลือ 22–28 ม.ค.</li>'
 +'<li><b>คอขวดที่คน</b> Dear ถือ '+dear+' ใบ (เจ้าของการ์ดรีวิว v3 ทั้งหมด) ส่วน dev ยังไม่ถูกมอบหมาย</li>'
 +'<li><b>P1 วันอาทิตย์ + เอกสาร</b> '+p1.a.length+' ใบ ยังไม่มีประมาณการ '+p1.unk+' ใบ · KT, รายงานทดสอบ, Hard copy/Thumb drive/Time Sheet ยังไม่เสร็จ</li>'
 +'<li><b>รอ กฟภ.</b> '+w+' ใบรอตัดสิน · สิทธิ์ Security · กำหนดส่ง 14 ก.พ. ยังเป็นข้อเสนอ</li>'
 +'<li><b>ค่าปรับ</b> ส่งช้า 0.20%/วันของวงเงิน JO (ข้อ 13.2) · แก้ defect เกิน 72 ชม. ปรับ 1,500 บาท/ชม.</li></ol></div></div>';
 // ---- กรองคน
 const pc={};all.forEach(i=>{if(i.k==='done')return;(i.who||[]).forEach(l=>pc[l]=(pc[l]||0)+1)});const none=all.filter(i=>i.k!=='done'&&i.k!=='pending'&&!hasW(i)).length;
 h+='<div class="qs-ppl"><span class="muted">กรองตามผู้รับผิดชอบใน FLO:</span>'+Object.keys(pc).sort((a,b)=>pc[b]-pc[a]).map(l=>'<button type="button" data-f="w'+l+'" aria-pressed="'+(selWho===l)+'" class="qs-p'+(selWho===l?' on':'')+'" data-who="'+l+'">'+av1(l)+'<b>'+esc(nm(l))+'</b><small>ค้าง '+pc[l]+'</small></button>').join('')+'<button type="button" data-f="wnone" aria-pressed="'+(selWho==='_none')+'" class="qs-p'+(selWho==='_none'?' on':'')+'" data-who="_none"><b>ยังไม่มีผู้รับ</b><small>'+none+'</small></button></div><p class="qs-note">ผู้รับผิดชอบดึงจากช่อง assignee ของการ์ดใน FLO ตามจริง · รายการที่ยังไม่เป็นการ์ดจึงไม่มีชื่อ · ผู้รับใน FLO อาจเป็นเจ้าของการ์ด ไม่ใช่คนลงมือทำ</p>';

 // ---- แผนที่เส้นทาง + ตารางรายขั้น
 const SG=D.stages.map((s,ix)=>{const a=all.filter(i=>i.stage===s.name),c={};ORDER.forEach(k=>c[k]=a.filter(i=>i.k===k).length);const op=a.filter(i=>i.k!=='done'&&i.k!=='pending');const health=(c.nocard>0)?'r':(op.length>0?'y':'g');const dl={};['D1','D2','D3','D4'].forEach(d=>dl[d]=op.filter(i=>i.dl===d).length);const last=op.map(i=>i.due).filter(Boolean).sort().pop();return {s,ix,a,c,op,health,dl,last,noas:op.filter(i=>!hasW(i)).length,md:Math.round(op.reduce((t,i)=>t+est(i),0))}});
 const HL={g:['ครบแล้ว','#067647'],y:['ยังไม่เสร็จ แต่เป็นการ์ดครบแล้ว','#B54708'],r:['มีรายการยังไม่เป็นการ์ด','#D92D20']};
 h+='<div class="sec-head"><h2>ภาพรวมเส้นทาง E2E: แต่ละขั้นอยู่ตรงไหน</h2><span class="muted">กดแถวเพื่อเลื่อนไปดูการ์ดของขั้นนั้น</span></div>'
 +'<div class="qs-tw"><table class="qs-tb"><caption class="sr-only">ตารางรายขั้นของเส้นทาง E2E</caption><thead><tr><th scope="col">ขั้น</th><th scope="col">เสร็จ</th><th scope="col">กำลังทำ/รอทดสอบ</th><th scope="col">ต้นแบบเสร็จ</th><th scope="col">เป็นการ์ดแล้ว รอทำ</th><th scope="col">ยังไม่มีการ์ด</th><th scope="col">รอตัดสิน</th><th scope="col">ไม่มีผู้รับ</th><th scope="col">ต้อง P0</th><th scope="col">ต้อง P1</th><th scope="col">ต้อง P2+</th><th scope="col">MD เหลือ*</th><th scope="col">งานสุดท้ายครบ</th></tr></thead><tbody>'
 +SG.map(g=>'<tr data-go="'+g.ix+'"><th scope="row"><span class="qs-sc sm" style="background:'+HL[g.health][1]+'">'+(g.ix+1)+'</span> '+esc(g.s.name)+'</th><td class="n ok">'+g.c.done+'</td><td class="n">'+(g.c.doing+g.c.deploy)+'</td><td class="n">'+g.c.proto+'</td><td class="n">'+g.c.todo+'</td><td class="n'+(g.c.nocard?' bad':'')+'">'+g.c.nocard+'</td><td class="n">'+g.c.pending+'</td><td class="n'+(g.noas?' bad':'')+'">'+g.noas+'</td><td class="n">'+g.dl.D1+'</td><td class="n">'+g.dl.D2+'</td><td class="n">'+(g.dl.D3+g.dl.D4)+'</td><td class="n">'+g.md+'</td><td class="n">'+(g.last?fs(g.last):'—')+'</td></tr>').join('')
 +'<tr class="tot"><th scope="row">รวม</th>'+['done',null,'proto','todo','nocard','pending'].map(k=>'<td class="n">'+(k?SG.reduce((t,g)=>t+g.c[k],0):SG.reduce((t,g)=>t+g.c.doing+g.c.deploy,0))+'</td>').join('')+'<td class="n">'+SG.reduce((t,g)=>t+g.noas,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D1,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D2,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D3+g.dl.D4,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.md,0)+'</td><td></td></tr></tbody></table></div><p class="qs-note">* MD เหลือ รวมค่าประเมินหยาบของงานที่ยังไม่มีประมาณการ · "ต้อง P0/P1/P2+" = จำนวนใบที่ยังไม่เสร็จและต้องส่งรอบนั้น</p>';


 // ---- คิวงานเรียงตามความสำคัญ
 const QL=all.filter(i=>i.rank&&i.k!=='done'&&vis(i)).sort((x,y)=>x.rank-y.rank);
 h+='<div class="sec-head"><h2>คิวงานเรียงตามความสำคัญ (บนลงล่าง)</h2><span class="muted">เรียงตามรอบส่ง P0 → P1 → P2 → P3 แล้วตามวันที่ต้องเสร็จ แล้วตามลำดับจากรีวิว · งานที่รอตัดสินไม่อยู่ในคิว</span></div>'
 +'<div class="qs-tw qs-qw"><table class="qs-tb qs-q"><thead><tr><th>#</th><th>P</th><th>งาน</th><th>ขั้น</th><th>สถานะ</th><th>ผู้รับ</th><th>เสร็จภายใน (ร่าง)</th></tr></thead><tbody>'
 +QL.map(i=>'<tr><td class="n">'+i.rank+'</td><td>'+prb(i).replace(/ #\d+/,'')+'</td><th scope="row">'+esc(i.title)+'<small> '+(i.flo?floA(i.flo):'ยังไม่มีการ์ด')+'</small></th><td>'+esc(i.stage)+'</td><td><span class="qs-pill" style="--c:'+ST[GK(i.k)][1]+'">'+ST[i.k][0]+'</span></td><td>'+(hasW(i)?i.who.map(nm).join(', '):'<span class="qs-nc">ไม่มีผู้รับ</span>')+'</td><td>'+(i.due?fs(i.due):'—')+'</td></tr>').join('')
 +'</tbody></table></div>';
 // ---- เคสนอกเส้นหลัก
 const CT=[['ปฏิเสธ / ไม่ผ่าน',/ปฏิเสธ|ไม่อนุมัติ|ไม่ผ่าน/],['ยกเลิก',/ยกเลิก/],['ส่งกลับแก้',/ส่งกลับ|ตีกลับ|ส่งซ่อมต่อ|แก้.*หลัง/],['ระบบนอกล้ม/ช้า',/Smart Inventory|SAP|VMMS|ระบบนอก|ล่ม|ล้มเหลว|PEA Life|HR/],['เกินกำหนด/หมดอายุ',/เกินกำหนด|หมดอายุ|ล่าช้า|ไม่มีใครรับ|ค้างนาน/]];
 const AP={'วางแผน':[1,3],'PO':[0,1,3],'นัดหมาย':[0,1,2,4],'ส่งรถ/ติดตาม':[0,1,2,3,4],'ปิดงาน':[1,2,3],'อนุมัติ':[0,2,4],'ประกัน/ติดตามหลัง':[0,4],'อู่':[1,2,4],'รายงาน/เอกสาร':[3],'ทดสอบ/ส่งมอบ':[0,3]};
 const cell=(sn,ci)=>{if(!(AP[sn]||[]).includes(ci))return '<td class="ec na">–</td>';const m=all.filter(i=>i.stage===sn&&CT[ci][1].test(i.title));
  if(!m.length)return '<td class="ec no" title="ยังไม่มีเคสนี้ใน FLO/รีวิว">ยังไม่มีเคส</td>';
  return '<td class="ec">'+m.map(i=>'<span class="ecb" style="border-color:'+ST[i.k][1]+'" title="'+esc(i.title)+' · '+ST[i.k][0]+'"><i style="background:'+ST[i.k][1]+'"></i>'+esc(i.flo||i.id)+'</span>').join('')+'</td>'};
 h+='<div class="sec-head"><h2>เคสนอกเส้นหลัก: ปฏิเสธ · ยกเลิก · ส่งกลับ · ระบบล้ม</h2><span class="muted">เส้นหลักคือกรณีปกติ ตารางนี้ดูว่ากรณีผิดปกติของแต่ละขั้นมีเคสหรือยัง</span></div>'
 +'<div class="qs-tw"><table class="qs-tb qs-ec"><caption class="sr-only">เคสนอกเส้นหลักรายขั้น</caption><thead><tr><th scope="col">ขั้น</th>'+CT.map(c=>'<th scope="col">'+c[0]+'</th>').join('')+'</tr></thead><tbody>'
 +D.stages.map((st,ix)=>'<tr data-go="'+ix+'"><th scope="row"><span class="qs-sc sm" style="background:'+HL[SG[ix].health][1]+'">'+(ix+1)+'</span> '+esc(st.name)+'</th>'+CT.map((c,ci)=>cell(st.name,ci)).join('')+'</tr>').join('')
 +'</tbody></table></div><p class="qs-note">แดง "ยังไม่มีเคส" = ขั้นนี้ควรมีกรณีนี้ แต่ยังไม่พบการ์ดหรือรายการรีวิวที่พูดถึง · "–" = ไม่เกี่ยวกับขั้นนั้น · การจับคู่ดูจากคำในชื่อการ์ด และการเลือกว่าขั้นไหนควรมีกรณีไหนเป็นร่างของ Claude รอ BA/PO ยืนยัน</p>';
 // ---- flow
 h+='<div class="sec-head"><h2>เส้นทาง E2E ของ Overhaul</h2><span class="muted">เลื่อนซ้าย-ขวา · แต่ละขั้นแบ่งเป็น 3 กลุ่ม: <b>กำลังทำ</b> (ส้ม) · <b>มีการ์ดแล้วยังไม่ทำ</b> (เทา) · <b>ยังไม่มีการ์ด</b> (แดง เส้นประ)</span></div><div class="qs-flow" tabindex="0" role="region" aria-label="เส้นทาง E2E เลื่อนแนวนอนได้"><div class="qs-fi"><div class="qs-line"></div>';
 const CATS=['ทดสอบ','Security scan','รายงานทดสอบ','เอกสารแผน','เอกสารส่งมอบ','Deploy/ติดตั้ง'],cntk=(a,k)=>a.filter(i=>i.k===k).length;
 D.stages.forEach((s,ix)=>{const a=all.filter(i=>i.stage===s.name),p=Math.round(score(a)),op=a.filter(i=>i.k!=='done'&&vis(i)),dn=a.filter(i=>i.k==='done'&&vis(i)),srt=l=>l.slice().sort((x,y)=>(x.rank||999)-(y.rank||999));
  const body=s.name==='ทดสอบ/ส่งมอบ'?CATS.map(cat=>{const g=op.filter(i=>i.cat===cat);return g.length?'<div class="qs-cat">'+cat+' ('+g.length+')</div>'+srt(g).map(card).join(''):''}).join(''):[['doing','กำลังทำ / ต้นแบบเสร็จ / รอทดสอบ',['doing','deploy','proto']],['todo','มีการ์ดแล้ว · ยังไม่ทำ',['todo']],['nocard','ยังไม่มีการ์ด',['nocard']],['pending','รอตัดสิน',['pending']]].map(([g,t,ks])=>{const l=srt(op.filter(i=>ks.includes(i.k)));return l.length?'<div class="qs-gh g-'+g+'">'+t+' ('+l.length+')</div>'+l.map(card).join(''):''}).join('');
  h+='<div class="qs-col" data-ix="'+ix+'"><div class="qs-step"><span class="qs-dot" style="background:'+HL[SG[ix].health][1]+'" title="'+HL[SG[ix].health][0]+'">'+(ix+1)+'</span><b>'+esc(s.name)+'</b><div class="qs-sb"><i style="width:'+p+'%"></i></div><small>เสร็จ '+cntk(a,'done')+'/'+a.length+' ใบ'+(cntk(a,'nocard')?' · <u>ยังไม่เป็นการ์ด '+cntk(a,'nocard')+'</u>':'')+'</small></div><div class="qs-cards">'+body
  +(dn.length?'<details class="qs-dn" data-k="dn'+ix+'"><summary>เสร็จแล้ว '+dn.length+' ใบ</summary>'+dn.map(i=>'<div class="qs-d1">'+(i.flo?floA(i.flo):'')+' '+esc(i.title)+(hasW(i)?' <small>('+i.who.map(nm).join(', ')+')</small>':'')+'</div>').join('')+'</details>':'')
  +(!op.length&&!dn.length?'<p class="muted qs-emp">ไม่มีตามตัวกรอง</p>':'')+'</div></div>'});
 h+='</div></div>';
 // ---- วันสำคัญ
 h+='<div class="sec-head"><h2>วันสำคัญที่ต้องปักหมุด</h2><span class="muted">Code freeze · UAT · แจ้งส่งมอบ · ส่งมอบ · นัดกรรมการตรวจรับ · วันที่ (ร่าง) ถอยหลังจากวันส่ง ต้องยืนยันกับ กฟภ.</span></div><div class="qs-kd">'
 +D.milestones.slice().sort((a,b)=>a.d<b.d?-1:1).filter(m=>m.d>=TODAY).map(m=>'<div class="qs-kr k-'+m.k+'"><b>'+fs(m.d)+'</b><span>'+MI(m.k)+' '+esc(m.t)+'</span></div>').join('')+'</div>';
 // ---- calendar
 h+='<div class="sec-head"><h2>ปฏิทิน: งานไหนต้องเสร็จเมื่อไร</h2><span class="muted">สลับรายสัปดาห์/รายเดือนได้ · วันที่เป็นร่าง ถอยหลังจากวันส่ง</span></div>'+cal();
 h+='<div class="sec-head"><h2>ยังไม่กำหนดวัน</h2><span class="muted">รอตัดสินหรือรอลูกค้าตอบ จึงยังวางลงปฏิทินไม่ได้</span></div><div class="qs-nd">'+all.filter(i=>!i.due&&i.k!=='done'&&vis(i)).map(card).join('')+'</div>';
 // ---- TOR checklist
 const by={};all.forEach(i=>by[i.id]=i);
 const ROWS=[['ส่งมอบพร้อม Source Code ใน Git','MTD-1065'],['ชุดส่งมอบ: Hard copy 1 + Thumb drive 5 + Git','X-6'],['Time Sheet ต่อ JO','X-7'],['คู่มือติดตั้ง + ผู้ดูแลระบบ','MTD-1073'],['คู่มือผู้ใช้','MTD-1063'],['เอกสารผู้พัฒนา: Architecture','MTD-1066'],['เอกสารผู้พัฒนา: API','MTD-1067'],['เอกสารผู้พัฒนา: ER + Data Dictionary','MTD-1068'],['เอกสารผู้พัฒนา: Business/User Flow','MTD-1062'],['เอกสารผู้พัฒนา: Design System/UI','MTD-1064'],['อบรมผู้พัฒนา (KT)','MTD-1070'],['Requirement Specification','MTD-1061'],['แผนดำเนินงาน + บุคลากร','MTD-1056,MTD-1057'],['Test Plan + Test Case Matrix','MTD-1078,MTD-1079'],['รายงาน Unit Test','MTD-1071'],['รายงาน Functional/SIT/UAT','MTD-1080'],['Performance / Load test','MTD-1082'],['Security scan (3 เครื่องมือ)','MTD-1075,MTD-1076,MTD-1077'],['UAT กฟภ. ลงนาม','MTD-1081'],['Deployment/Phasing Plan','MTD-1058'],['Installation Plan','MTD-1072']];
 h+='<div class="sec-head"><h2>เช็กลิสต์ส่งมอบตาม TOR</h2><span class="muted">สถานะดึงจากการ์ดจริง · ต้องแจ้ง กฟภ. ล่วงหน้า 5 วันทำการ · แก้งานที่ถูกแจ้งภายใน 15 วัน</span></div><div class="qs-tor">'+ROWS.map(([t,ids])=>{const l=ids.split(',').map(x=>by[x]).filter(Boolean),st=l.every(i=>i.k==='done')?'done':(l.some(i=>i.k==='doing')?'doing':(l.every(i=>i.k==='nocard')?'nocard':'todo')),due=l.map(i=>i.due).filter(Boolean).sort().pop();return '<div class="qs-tr" style="--c:'+ST[st][1]+'"><b>'+esc(t)+'</b><span>'+ST[st][0]+'</span><small>'+l.map(i=>i.flo?floA(i.flo):'ไม่มีการ์ด').join(' ')+(due&&st!=='done'?' · เสร็จภายใน '+fs(due)+' (ร่าง)':'')+'</small></div>'}).join('')+'</div>';
 h+='<details class="qs-oq" data-k="oq"><summary>คำถามที่ยังค้าง ('+D.open_questions.length+')</summary><ul>'+D.open_questions.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ul></details>';
 h+='<p class="qs-note">ที่มา: FLO (การ์ด Overhaul + เอกสาร/ทดสอบ MTD-1052–1082 ดึง 23/12) · รีวิวกับ กฟภ. 18/12 · ใบสั่งงาน JO1 ข้อ 7.4/7.5 · แถว "ต่อจากการ์ด X" คือข้อใน JO1 ที่การ์ดเดิมยังไม่ครอบ จึงยังนับเป็นงานที่ยังไม่มีการ์ดของตัวเอง · วันหยุดที่ Hub รู้: ปีใหม่ จักรี สงกรานต์ แรงงาน(ชดเชย) ฉัตรมงคล (ไม่รวมมาฆบูชา/วิสาขบูชา — ตรวจกับประกาศอีกครั้ง) · <b>วันครบกำหนดทุกใบเป็นร่างของ Claude รอทีมยืนยัน</b></p>';
 root.innerHTML=h;
 const fl=root.querySelector('.qs-flow');if(fl)fl.scrollLeft=keep.sc;keep.open.forEach(k=>{const d=root.querySelector('details[data-k="'+k+'"]');if(d)d.open=true});
 if(keep.foc){const f=root.querySelector('[data-f="'+keep.foc+'"]');if(f)f.focus()}
}
function calW(){
 const items=D.items.filter(i=>i.due&&i.k!=='done'&&vis(i));let h='<div class="qs-cal">';
 for(let w='2026-12-21';w<='2027-05-16';w=add(w,7)){const e=add(w,6),its=items.filter(i=>i.due>=w&&i.due<=e).sort((x,y)=>x.due<y.due?-1:(x.due>y.due?1:(x.rank||999)-(y.rank||999)));
  const md=its.reduce((s,i)=>s+est(i),0),cap=capDay()*[0,1,2,3,4].filter(k=>!isOff(add(w,k))).length,q=cap?md/cap:0,c=q>1.3?'no':q>1?'mid':'ok';
  const ph=D.phases.filter(p=>p.s<=e&&p.e>=w),ms=D.milestones.filter(m=>m.d>=w&&m.d<=e),now=TODAY>=w&&TODAY<=e;
  h+='<div class="qs-w'+(now?' now':'')+'"><div class="qs-wh"><b>'+fs(w)+' – '+fs(e)+'</b>'+(now?'<span class="qs-today">สัปดาห์นี้</span>':'')+'<small>'+(its.length?its.length+' งานต้องเสร็จ':'ไม่มีงานครบกำหนด')+'</small>'+(its.length?'<small class="qs-wl2 '+c+'">'+Math.round(md)+' / '+Math.round(cap)+' MD'+(q>1?' · เกินกำลัง':'')+'</small>':'')+'</div><div class="qs-wb">'
  +ms.map(m=>'<div class="qs-ms '+m.k+'">'+MI(m.k)+' '+fs(m.d)+' · '+esc(m.t)+'</div>').join('')
  +ph.map(p=>'<span class="qs-ph" style="--c:'+p.c+'">'+esc(p.t)+'</span>').join('')
  +its.map(i=>'<div class="qs-ch" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'"><u>'+WD[pd(i.due).getUTCDay()]+' '+fs(i.due)+'</u><span>'+esc(i.title)+'</span><small>'+esc(i.flo||'ยังไม่มีการ์ด')+' · '+esc(i.stage)+' · '+ST[i.k][0]+' '+prb(i)+'</small>'+avs(i)+'</div>').join('')
  +'</div></div>'}
 return h+'</div><p class="qs-note">วันที่ครบกำหนดเป็นร่าง · MD เทียบกำลังตามค่าสมมติด้านบน (ประเมินหยาบถ้าไม่มี MD) · วันหยุดนับตามที่ Hub รู้</p>'}
function cal(){
 return '<div class="qs-tg" role="group" aria-label="มุมมองปฏิทิน"><button type="button" data-cmode="w" aria-pressed="'+(cmode==='w')+'" class="'+(cmode==='w'?'on':'')+'">รายสัปดาห์</button><button type="button" data-cmode="m" aria-pressed="'+(cmode==='m')+'" class="'+(cmode==='m'?'on':'')+'">รายเดือน</button></div>'+(cmode==='w'?calW():calM())}
function calM(){
 const y=2026+Math.floor((11+cm)/12),mo=(11+cm)%12,first=new Date(Date.UTC(y,mo,1)),dim=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
 const mk=d=>y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 const items=D.items.filter(i=>i.due&&i.k!=='done'&&vis(i)),inM=items.filter(i=>i.due.slice(0,7)===mk(1).slice(0,7));
 let h='<div class="qs-mc"><div class="qs-mh"><button type="button" class="qs-nav" data-cm="-1" '+(cm<=0?'disabled':'')+' aria-label="เดือนก่อน">‹</button><div><b>'+MON[mo]+' '+(y+543)+'</b><small>'+inM.length+' งานต้องเสร็จในเดือนนี้</small></div><button type="button" class="qs-nav" data-cm="1" '+(cm>=5?'disabled':'')+' aria-label="เดือนถัดไป">›</button></div>';
 h+='<div class="qs-pl">'+D.phases.filter(p=>p.s<=mk(dim)&&p.e>=mk(1)).map(p=>'<span style="--c:'+p.c+'">'+esc(p.t)+' <small>'+fs(p.s)+'–'+fs(p.e)+'</small></span>').join('')+'</div>';
 h+='<div class="qs-dw">'+WD.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="qs-dg">'+'<div class="qs-dc empty"></div>'.repeat(first.getUTCDay());
 for(let d=1;d<=dim;d++){const s=mk(d),dow=pd(s).getUTCDay(),its=items.filter(i=>i.due===s),ms=D.milestones.filter(m=>m.d===s),pp=D.phases.filter(p=>p.s<=s&&p.e>=s);
  h+='<div class="qs-dc'+(isOff(s)?' off':'')+(s===TODAY?' today':'')+(selDay===s?' sel':'')+(its.length||ms.length?'':' blank')+'" data-day="'+s+'" tabindex="'+(its.length?0:-1)+'" role="button" aria-label="'+d+' '+MON[mo]+' มี '+its.length+' งานต้องเสร็จ"><div class="qs-dn1"><b>'+d+'</b><small class="qs-wl">'+WD[dow]+'</small>'+(HOLS.has(s)?'<small class="qs-hl">หยุด</small>':'')+(its.length?'<span class="qs-cn">'+its.length+'</span>':'')+'</div><div class="qs-pb">'+pp.map(p=>'<i style="background:'+p.c+'" title="'+esc(p.t)+'"></i>').join('')+'</div>'
  +ms.map(m=>'<div class="qs-mf '+m.k+'">'+MI(m.k)+' '+esc(m.t)+'</div>').join('')
  +its.slice(0,4).map(i=>'<div class="qs-cc" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'" title="'+esc(i.title)+'"><u>'+esc(i.flo?i.flo.replace('MTD-',''):'—')+'</u> '+esc(i.title)+'</div>').join('')+(its.length>4?'<div class="qs-more">+ อีก '+(its.length-4)+' งาน</div>':'')+'</div>'}
 h+='</div>';
 if(selDay){const its=items.filter(i=>i.due===selDay);h+='<div class="qs-dd"><h3>ต้องเสร็จวันที่ '+fd(selDay)+' ('+its.length+' งาน)</h3><div class="qs-nd">'+(its.map(card).join('')||'<p class="muted">ไม่มีงานครบกำหนดวันนี้</p>')+'</div></div>'}
 else h+='<p class="qs-note">กดวันที่เพื่อดูรายละเอียดงานของวันนั้น · แถบสีบนหัวเซลล์ = ช่วงงาน (ร่าง) · 🚩 = วันส่งมอบ · เทา = เสาร์-อาทิตย์/วันหยุด</p>';
 return h+'</div>'}
const dayPick=e=>{const c=e.target.closest('[data-day]');if(!c)return false;selDay=selDay===c.dataset.day?'':c.dataset.day;render();return true};
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-day]')){e.preventDefault();const d=e.target.dataset.day;dayPick(e);const n=root.querySelector('[data-day="'+d+'"]');if(n)n.focus()}});
root.addEventListener('change',e=>{const k=e.target.dataset.set;if(!k)return;const v=Number(e.target.value);if(k==='team')team=Math.max(1,v||1);else if(k==='util')util=Math.min(100,Math.max(5,v||5));else if(k==='nocard')mdDef.nocard=Math.max(0,v||0);render()});
root.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){const c=root.querySelector('.qs-col[data-ix="'+go.dataset.go+'"]');if(c){c.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});const fl=root.querySelector('.qs-flow');if(fl)fl.scrollIntoView({behavior:'smooth',block:'start'});c.classList.add('hl');setTimeout(()=>c.classList.remove('hl'),1800)}return}
 if(dayPick(e))return;const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cmode){cmode=b.dataset.cmode;selDay=''}
 else if(b.dataset.cm){cm=Math.max(0,Math.min(5,cm+Number(b.dataset.cm)));selDay=''}
 else if(b.dataset.who)selWho=selWho===b.dataset.who?'':b.dataset.who;
 else if(b.dataset.st)selState=selState===b.dataset.st?'':b.dataset.st;else return;
 render()});
render();
}}
