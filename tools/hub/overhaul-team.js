/* มุมมองทีม: เส้นทาง E2E + วันสำคัญ + ปฏิทิน · สร้างโดย build_team.py */
(()=>{
const D=window.OV_QUEST,root=document.getElementById('tq-root');
/* แสดงเฉพาะเมนู "Overhaul · มุมมองทีม" ก่อน · เปิดทุกเมนู: ใส่ ?all=1 ท้าย URL */
(()=>{try{if(/[?&]all=1/.test(location.search))return;
  const nav=document.querySelector('nav.tabs');if(!nav)return;
  const hide=()=>{nav.querySelectorAll('a[data-tab]').forEach(a=>{if(a.dataset.tab!=='team')a.style.display='none'})};
  hide();
  if(location.hash!=='#team'){location.hash='#team'}
  window.addEventListener('hashchange',()=>{if(location.hash!=='#team')location.hash='#team'});
}catch(e){}})();

if(!D||!root)return;
const NICK=(()=>{try{return JSON.parse(document.getElementById('card-data').textContent).nick||{}}catch(e){return window.OV_NICK||{}}})();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={done:['เสร็จแล้ว','#067647','#ECFDF3'],deploy:['รอทดสอบ','#3538CD','#EEF4FF'],doing:['กำลังทำ','#B54708','#FFFAEB'],proto:['ต้นแบบเสร็จ · ยังไม่เข้า dev','#A80689','#FFF5FD'],todo:['เป็นการ์ดแล้ว · รอทำ','#475467','#F2F4F7'],nocard:['ยังไม่เป็นการ์ด','#D92D20','#FEF3F2'],pending:['รอตัดสิน/รอลูกค้า','#667085','#fff'],back:['ยังไม่เข้าบอร์ด','#667085','#F2F4F7']};
D.items.forEach(i=>{i.k=i.pending?'pending':(i.state==='off'?'todo':i.state)});
const FL={done:'Done',deploy:'Testing',doing:'In progress',proto:'To do · ต้นแบบเสร็จ',todo:'To do',nocard:'ยังไม่มีการ์ด',pending:'รอตัดสิน',back:'นอกบอร์ด'};
const FLC=a=>['todo','proto','doing','deploy','done','nocard'].map(k=>{const n=a.filter(i=>i.k===k).length;return n?'<span class="qs-ph2" style="background:'+ST[GK(k)][2]+';color:'+ST[GK(k)][1]+';border-color:'+ST[GK(k)][1]+'55">'+FL[k]+' '+n+'</span>':''}).join(' ');
const GK=k=>(k==='deploy'||k==='proto')?'doing':k;
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10),add=(s,n)=>iso(new Date(pd(s).getTime()+n*864e5));
const TODAY=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const fs=s=>{const d=pd(s);return d.getUTCDate()+' '+MON[d.getUTCMonth()]};
const HOLS=new Set(['2026-12-31','2027-01-01','2027-04-06','2027-04-13','2027-04-14','2027-04-15','2027-05-03','2027-05-04']);
const isOff=s=>{const w=pd(s).getUTCDay();return w===0||w===6||HOLS.has(s)};
const MI=k=>({ship:'🚩',end:'🏁',freeze:'🧊',uat:'🧪',ntf:'📣',cmt:'👥'}[k]||'🚩');
const DLN={D1:'P0 · เสร็จก่อน freeze 29 ม.ค.',D2:'P1 · ถ้าทัน (ส่ง 15 ก.พ.)',D3:'ส่ง 6 พ.ค.',D4:'หลังส่งมอบ'};
const floA=k=>'<a target="_blank" rel="noopener" href="https://flo.odt.co.th/products/205/items/'+esc(k.replace('MTD-',''))+'">'+esc(k)+'</a>';
NICK.A=NICK.A||'Anu';
const AV=(()=>{try{return JSON.parse(document.getElementById('card-data').textContent).avatar||{}}catch(e){return {}}})();
const who=i=>i.who&&i.who.length?'<span class="qs-who">'+i.who.map(l=>'<span class="qs-av">'+(AV[l]?'<img src="'+esc(AV[l])+'" alt="" onerror="this.remove()">':'')+'<b>'+esc((NICK[l]||l)[0])+'</b></span><span>'+esc(NICK[l]||l)+'</span>').join(' ')+'</span>':'<span class="qs-noas">'+(i.flo?'การ์ดยังไม่มี assignee':'ยังไม่มีผู้รับ')+'</span>';
const rnd=i=>i.dl&&DLN[i.dl]?'<span class="qs-pr p'+(+i.dl[1]-1)+'">'+DLN[i.dl]+'</span>':'';
const RCX=[['rc.2','2027-01-15','#3538CD','#EEF4FF'],['rc.3','2027-01-29','#067647','#ECFDF3']];
const rcOf=i=>{if(i.k==='done')return ['done'];if(i.k==='pending')return ['wait'];if(!i.due||i.dl==='D3'||i.dl==='D4'||i.dl==='W'||i.k==='back')return ['later'];const r=RCX.find(x=>i.due<=x[1]);return r?[r[0]]:[i.due>'2027-02-15'?'later':'over']};
const RCL={done:['เสร็จแล้ว · อยู่ใน main (rc.1)','#067647','#ECFDF3'],'rc.2':['rc.2 · เริ่ม 4 ม.ค. ปิด 15 ม.ค.','#3538CD','#EEF4FF'],'rc.3':['rc.3 · เริ่ม 18 ม.ค. ปิด 29 ม.ค. (feature freeze)','#067647','#ECFDF3'],over:['เกิน feature freeze 29 ม.ค. · ต้องย้ายวันหรือตัด','#B42318','#FEF3F2'],later:['ไม่เข้า 1.1.0 · รอบ 6 พ.ค. หรือหลังจากนั้น','#475467','#F2F4F7'],wait:['รอตัดสิน/รอ กฟภ. · ยังไม่เข้ารุ่นไหน','#667085','#F2F4F7']};
const rcTag=i=>{const r=rcOf(i)[0],l=RCL[r];return r==='done'?'':'<span class="qs-ph2" style="background:'+l[2]+';color:'+l[1]+';border-color:'+l[1]+'55" title="'+esc(l[0])+'">→ '+esc(r==='over'?'เกิน freeze':r==='later'?'หลัง 1.1.0':r==='wait'?'รอตัดสิน':r)+'</span>'};
const card=i=>'<div class="qs-c k-'+GK(i.k)+'" style="--c:'+ST[GK(i.k)][1]+';--bg:'+ST[GK(i.k)][2]+'">'+(i.ep?'<span class="qs-ep">Epic · '+esc(i.ep)+' <u>'+esc(i.epk)+'</u></span>':'')+'<div class="qs-ct"><span class="qs-pill">FLO: '+FL[i.k]+'</span>'+rnd(i)+rcTag(i)+(i.flo?phTag(i.flo):'')+rj(i)+'</div><b>'+esc(i.title)+'</b><small>'+(i.flo?floA(i.flo):'<span class="qs-nc">ยังไม่มีการ์ด</span>')+'</small>'+who(i)+''+(i.due?'<em>เสร็จภายใน '+fs(i.due)+' <i>(ร่าง)</i></em>':'')+'</div>';
let cmode='w',cm=0,selDay='';
const all=D.items;
const RO={D1:1,D2:2,D3:3,D4:4},ro=i=>i.k==='pending'?9:(RO[i.dl]||5);
const pri=(x,y)=>ro(x)-ro(y)||((x.due||'9')<(y.due||'9')?-1:(x.due||'9')>(y.due||'9')?1:0)||((x.rank||999)-(y.rank||999));
const dur=i=>i.done?'เสร็จ '+fs(i.done):'';
const dcard=i=>'<div class="qs-c qs-dcard"><div class="qs-ct"><span class="qs-pill">เสร็จแล้ว</span></div><b>'+esc(i.title)+'</b><small>'+(i.flo?floA(i.flo):'ไม่มีการ์ดใน FLO')+'</small>'+who(i)+(dur(i)?'<em>'+dur(i)+'</em>':'')+'</div>';
function flow(){
 let h='<div class="sec-head"><h2>เส้นทาง E2E ของ Overhaul</h2><span class="muted">แต่ละขั้นเรียงตามลำดับความสำคัญ · กรอบประแดง = ยังไม่เป็นการ์ด</span></div>'
 +'<p class="qs-note qs-sortnote"><b>เรียงยังไง:</b> ① รอบส่งมอบ <span class="qs-pr p0">P0 เสร็จก่อน freeze 29 ม.ค.</span> → <span class="qs-pr p1">P1 ถ้าทัน ส่ง 15 ก.พ.</span> → <span class="qs-pr p2">P2 ส่ง 6 พ.ค.</span> → หลังส่งมอบ ② ถ้ารอบเดียวกัน เรียงตามวันครบกำหนด (ร่าง) ก่อนหลัง ③ รอตัดสินอยู่ท้ายสุด · เลขในวงกลม = ลำดับที่ควรทำ · สีป้ายบอกสถานะ</p><div class="qs-lanes">';
 D.stages.forEach((s,ix)=>{const a=all.filter(i=>i.stage===s.name),dn=a.filter(i=>i.k==='done').sort((x,y)=>(y.done||'')<(x.done||'')?-1:1),op=a.filter(i=>i.k!=='done').sort(pri),nc=a.filter(i=>i.k==='nocard').length,p=a.length?Math.round(dn.length/a.length*100):0;
  h+='<section class="qs-lane"><div class="qs-lh"><span class="qs-dot" style="background:'+(nc?'#D92D20':(op.length?'#B54708':'#067647'))+'">'+(ix+1)+'</span><div><b>'+esc(s.name)+'</b><small>เสร็จ '+dn.length+'/'+a.length+' ใบ · '+FLC(a.filter(i=>i.k!=='done'))+(nc?' · <u>ยังไม่เป็นการ์ด '+nc+'</u>':'')+'</small></div><div class="qs-sb"><i style="width:'+p+'%"></i></div></div>'
  +(op.length?'<div class="qs-lg">'+op.map((i,n)=>'<div class="qs-pw"><span class="qs-rk">'+(n+1)+'</span>'+card(i)+'</div>').join('')+'</div>':'')
  +(dn.length?'<details class="qs-dn2" open><summary>เสร็จแล้ว '+dn.length+' ใบ</summary><div class="qs-lg">'+dn.map(dcard).join('')+'</div></details>':'')
  +(!op.length&&!dn.length?'<p class="muted qs-emp">ไม่มีรายการ</p>':'')+'</section>'});
 return h+'</div>'}
const OT={
"cols": [
{
"id": "ev",
"name": "ระบบประเมิน",
"epic": "MTD-441",
"stages": [
"โครงสร้าง · สัญญากลาง",
"สร้างรายการประเมินเมื่องานเสร็จ",
"ให้คะแนน (ประเมิน)",
"ดูผล · พิมพ์ · แนบไฟล์",
"แจ้งเตือน",
"แดชบอร์ด · ตั้งค่า · ทบทวน"
],
"title": "ระบบประเมิน"
},
{
"id": "saf",
"name": "Safety Inspection (ตรวจ ปจ.2)",
"epic": "MTD-613",
"doneDefects": 63,
"stages": [
"สร้าง / แก้ไขแผน",
"รายการ · รายละเอียดแผน",
"อนุมัติแผน",
"แผนเดินทาง",
"ผู้รับจ้างบันทึกผลตรวจ",
"พิจารณาผล · ปิดแผน",
"ทะเบียน · ข้อมูลยานพาหนะ",
"แจ้งเตือน"
],
"title": "Safety Inspection"
}
],
"items": [
{
"g": "saf",
"k": "MTD-625",
"t": "F12 แจ้งเตือน (ผู้ดูแลยานพาหนะ และ กรย.)",
"s": "doing",
"w": "V",
"st": 7
},
{
"g": "saf",
"k": "MTD-712",
"t": "ข้อมูลยานพาหนะ: section ตรวจ ปจ.2 ครั้งล่าสุด (รายคัน · ดูประวัติ)",
"s": "doing",
"w": "V",
"st": 6
},
{
"g": "saf",
"k": "MTD-621",
"t": "F8 รายละเอียดแผนเดินทาง (ส่งออก ส่งอนุมัติปิดแผนเดินทาง ลบ)",
"s": "doing",
"w": "D",
"st": 3
},
{
"g": "saf",
"k": "MTD-614",
"t": "F1 สร้างแผนตรวจ ปจ.2",
"s": "doing",
"w": "A",
"st": 0
},
{
"g": "saf",
"k": "MTD-615",
"t": "F2 รายการแผนตรวจ ปจ.2",
"s": "doing",
"w": "A",
"st": 1
},
{
"g": "saf",
"k": "MTD-616",
"t": "F3 แก้ไข ลบ และยกเลิกแผน",
"s": "doing",
"w": "A",
"st": 0
},
{
"g": "saf",
"k": "MTD-617",
"t": "F4 อนุมัติแผน (ผู้อนุมัติที่ผู้ส่งเลือก)",
"s": "doing",
"w": "A",
"st": 2
},
{
"g": "saf",
"k": "MTD-618",
"t": "F5 รายละเอียดแผน",
"s": "doing",
"w": "A",
"st": 1
},
{
"g": "saf",
"k": "MTD-619",
"t": "F6 สร้างและแก้ไขแผนเดินทาง",
"s": "doing",
"w": "A",
"st": 3
},
{
"g": "saf",
"k": "MTD-620",
"t": "F7 อนุมัติแผนเดินทาง",
"s": "doing",
"w": "A",
"st": 2
},
{
"g": "saf",
"k": "MTD-622",
"t": "F9 ผู้รับจ้าง: บันทึกผลตรวจรายคัน",
"s": "doing",
"w": "A",
"st": 4
},
{
"g": "saf",
"k": "MTD-623",
"t": "F10 พิจารณาผลตรวจรายคัน",
"s": "doing",
"w": "A",
"st": 5
},
{
"g": "saf",
"k": "MTD-624",
"t": "F11 ทะเบียน ปจ.2",
"s": "doing",
"w": "A",
"st": 6
},
{
"g": "saf",
"k": "MTD-952",
"t": "F1 เพิ่มช่อง \"ปีงบประมาณ\" ในฟอร์มแผนตรวจ",
"s": "doing",
"w": "Y",
"st": 0
},
{
"g": "saf",
"k": "MTD-1221",
"t": "CR: ผู้อนุมัติเป็นคนที่ผู้ส่งเลือก 1 คน แทนหัวหน้า",
"s": "doing",
"w": "K",
"st": 2
},
{
"g": "saf",
"k": "MTD-1218",
"t": "CR: แก้ไขแผนแล้วส่งอนุมัติอีกครั้งต้องเลือกผู้อนุมัติ",
"s": "doing",
"w": "K",
"st": 2
},
{
"g": "saf",
"k": "MTD-1099",
"t": "Defect: คนสร้างแผนไม่รู้ว่ามีแผนเดินทางผู้รับจ้างรอตรวจ",
"s": "doing",
"w": "K",
"st": 3
},
{
"g": "saf",
"k": "MTD-1136",
"t": "Defect: อนุมัติแผนเดินทางโดยไม่มีผู้ดูแล แล้วไม่แจ้งเตือนนัดตรวจ",
"s": "doing",
"w": "V",
"st": 7
},
{
"g": "saf",
"k": "MTD-1169",
"t": "Defect: สถานะ \"รออนุมัติ (ผู้รับจ้างเสนอ)\" แสดงไม่ถูก",
"s": "doing",
"w": "K",
"st": 3
},
{
"g": "saf",
"k": "MTD-807",
"t": "F14 แจ้งเตือนเพิ่ม (ผู้รับจ้าง · หัวหน้า · คนสร้างแผน · นัดที่เปลี่ยน)",
"s": "todo",
"w": "I",
"st": 7
},
{
"g": "saf",
"k": "MTD-1149",
"t": "CR: ตรวจครบทุกคันแล้วต้องส่งผู้อนุมัติปิดแผนเดินทาง",
"s": "todo",
"w": "K",
"st": 3
},
{
"g": "saf",
"k": "MTD-1152",
"t": "CR: ใบตรวจ ปจ.2 เป็น 1 ทะเบียน 1 ใบ",
"s": "todo",
"w": "K",
"st": 4
},
{
"g": "saf",
"k": "MTD-1086",
"t": "CR: ส่งอนุมัติแล้วผู้ส่งเลือกผู้อนุมัติเองได้ แบบ Overhaul",
"s": "todo",
"w": "",
"st": 0
},
{
"g": "saf",
"k": "MTD-1154",
"t": "CR: แก้พิกัดยกแล้ว รอบตรวจเปลี่ยนตามในรอบถัดไป",
"s": "todo",
"w": "",
"st": 0
},
{
"g": "saf",
"k": "MTD-1216",
"t": "CR สร้างแผน: เลือกผู้อนุมัติเอง · วาระเป็นรายคัน",
"s": "todo",
"w": "",
"st": 0
},
{
"g": "saf",
"k": "MTD-1217",
"t": "CR อนุมัติแผนเดินทาง: ผู้อนุมัติคือคนที่ผู้ส่งเลือก",
"s": "todo",
"w": "",
"st": 2
},
{
"g": "saf",
"k": "MTD-1219",
"t": "CR ทะเบียน ปจ.2 เป็นรายทะเบียน",
"s": "todo",
"w": "",
"st": 6
},
{
"g": "saf",
"k": "MTD-1220",
"t": "CR รายการแผน: รออนุมัติปิดแผน · นับ ปจ.2 1 ใบต่อคัน",
"s": "todo",
"w": "",
"st": 1
},
{
"g": "saf",
"k": "MTD-1222",
"t": "CR แผนเดินทาง: เลือกผู้อนุมัติเองตอนส่ง",
"s": "todo",
"w": "",
"st": 3
},
{
"g": "saf",
"k": "MTD-1223",
"t": "CR พิจารณาผลตรวจ: ผลเป็นรายคัน",
"s": "todo",
"w": "",
"st": 5
},
{
"g": "saf",
"k": "MTD-1224",
"t": "CR ผู้รับจ้าง: ใบตรวจ 1 ทะเบียน 1 ใบ · ปิดแผนต้องส่งอนุมัติ",
"s": "todo",
"w": "",
"st": 4
},
{
"g": "saf",
"k": "MTD-1225",
"t": "CR รายละเอียดแผน: ผู้อนุมัติที่ผู้ส่งเลือก",
"s": "todo",
"w": "",
"st": 1
},
{
"g": "saf",
"k": "MTD-626",
"t": "F13 ข้อมูลยานพาหนะ: ปจ.2 ครั้งล่าสุด และเครื่องจักรกล",
"s": "back",
"w": "",
"st": 6
},
{
"g": "saf",
"k": "MTD-1131",
"t": "Integration notification: แจ้งเตือนงานตรวจ ปจ.2 ในระบบจริง",
"s": "back",
"w": "",
"st": 7
},
{
"g": "saf",
"k": "MTD-1168",
"t": "CR ส่งอนุมัติปิดแผน (แผนใหญ่) แทนแผนเสร็จสิ้นเอง",
"s": "back",
"w": "",
"st": 5
},
{
"g": "saf",
"k": "MTD-1227",
"t": "CR ผู้รับจ้างเห็นเมนูของบทบาทอื่น",
"s": "back",
"w": "",
"st": 4
},
{
"g": "saf",
"k": "MTD-1051",
"t": "Defect: ตอนส่งอนุมัติไม่มีให้เลือกผู้อนุมัติ",
"s": "back",
"w": "",
"st": 2
},
{
"g": "saf",
"k": "MTD-1090",
"t": "CR เปลี่ยนชื่อแท็บเป็น \"ตรวจ ปจ.2\"",
"s": "done",
"w": "Y",
"st": 1
},
{
"g": "saf",
"k": "MTD-1091",
"t": "CR คอลัมน์ \"จำนวนวันคงเหลือตามสัญญา\"",
"s": "done",
"w": "Y",
"st": 1
},
{
"g": "saf",
"k": "MTD-1092",
"t": "CR เรียงตามวันคงเหลือได้",
"s": "done",
"w": "Y",
"st": 1
},
{
"g": "saf",
"k": "MTD-1093",
"t": "CR เอาปุ่มตัวกรองออกจากรายการแผน",
"s": "done",
"w": "Y",
"st": 1
},
{
"g": "saf",
"k": "MTD-973",
"t": "UAT: บัญชีผู้รับจ้างทดสอบชี้ไปที่อู่ที่ไม่มีในข้อมูล",
"s": "done",
"w": "Y",
"st": 4
},
{
"g": "ev",
"k": "MTD-722",
"t": "กบค. ให้คะแนนผู้รับจ้าง 20 ข้อ บันทึกได้ครั้งเดียวต่อใบสั่งจ้าง",
"s": "doing",
"w": "I",
"st": 2
},
{
"g": "ev",
"k": "MTD-721",
"t": "กบค. เห็นใบสั่งจ้างที่ยังไม่ได้ประเมินพร้อมจำนวน",
"s": "doing",
"w": "I",
"st": 2
},
{
"g": "ev",
"k": "MTD-723",
"t": "กบค. เห็นใบที่ประเมินแล้ว เปิดดูผลรายข้อ พิมพ์ PDF",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-724",
"t": "กบค. แนบ/ดาวน์โหลด/ลบแบบประเมินที่ลงนามแล้ว",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-725",
"t": "กบค. ค้นหา กรอง เรียง แบ่งหน้ารายการประเมินผู้รับจ้าง",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-726",
"t": "ผู้ดูแลเห็นงานที่ยังไม่ได้ประเมินความพึงพอใจ",
"s": "doing",
"w": "I",
"st": 2
},
{
"g": "ev",
"k": "MTD-727",
"t": "ผู้ดูแลประเมินความพึงพอใจ 11 ข้อ ต่อ 1 คันใน 1 งาน",
"s": "doing",
"w": "I",
"st": 2
},
{
"g": "ev",
"k": "MTD-728",
"t": "ผู้ดูแลเห็นงานที่ประเมินแล้ว เปิดดูผลอ่านอย่างเดียว",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-729",
"t": "กบค. ดูงานที่ให้บริการและผลประเมิน อ่านอย่างเดียว",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-730",
"t": "ผู้ดูแลค้นหา กรอง แบ่งหน้ารายการความพึงพอใจ",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-895",
"t": "ไม่แสดง \"ผลระดับ\" ระหว่างที่ยังไม่เคาะเกณฑ์",
"s": "doing",
"w": "I",
"st": 3
},
{
"g": "ev",
"k": "MTD-446",
"t": "กบค. ใส่เลขสัญญาในใบสั่งจ้าง Overhaul ได้",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-447",
"t": "S9-1 BE: เลขสัญญาในใบสั่งจ้าง",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-451",
"t": "S9-5 FE: บัญชีทดสอบ กฎ กบค. และเมนู",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-585",
"t": "EV-1b BE: seed คำถามประเมิน 31 ข้อ",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-444",
"t": "EV-3a FE: ดาวให้คะแนน ป้ายจำนวนบนแท็บ",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-443",
"t": "EV-2 BE: ย้ายตัวแปลง HTML เป็น PDF เป็นของกลาง",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-590",
"t": "BE: scripts/sql วันที่สัญญาในใบสั่งจ้าง",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-709",
"t": "BE: parity test scripts/sql ครอบ 028 และ 030",
"s": "doing",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-936",
"t": "สัญญากลางรับเหตุการณ์ \"งานเสร็จสิ้น\" จากทุก flow",
"s": "doing",
"w": "",
"st": 0
},
{
"g": "ev",
"k": "MTD-940",
"t": "แบบความพึงพอใจเมื่องานซ่อมเสร็จ (กบค./กรย. ซ่อมเอง)",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-941",
"t": "กรย./กบค. ได้แบบประเมินผู้รับจ้างเมื่องานซ่อมที่ส่งอู่เสร็จ",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-942",
"t": "ผู้ดูแลได้แบบความพึงพอใจเมื่อ Overhaul ปิดงานรายคัน",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-943",
"t": "กบค. ได้แบบประเมินผู้รับจ้างเมื่อใบสั่งจ้าง Overhaul ปิดงาน",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-944",
"t": "แบบความพึงพอใจเมื่องานบำรุงรักษารายคันเสร็จ",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-945",
"t": "หน่วยงานที่สร้างแผนได้แบบประเมินผู้รับจ้างเมื่อแผนเดินทางเสร็จ",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-946",
"t": "แบบประเมินเมื่อแผนเดินทางตรวจ ปจ.2 เสร็จสิ้น",
"s": "doing",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-938",
"t": "แจ้งเตือนผู้ดูแลทุกวันจนกว่าจะประเมิน",
"s": "doing",
"w": "",
"st": 4
},
{
"g": "ev",
"k": "MTD-934",
"t": "กบค. แก้เกณฑ์ของแดชบอร์ดความพึงพอใจ",
"s": "doing",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-935",
"t": "กบค. บันทึกตัวกรองและมุมมองแดชบอร์ดไว้ใช้ซ้ำ",
"s": "doing",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-829",
"t": "ยืนยันกับ PO: ผู้ดูแลเห็นแบบประเมินตามสังกัดรถ หรือเฉพาะคันที่ดูแล",
"s": "back",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-862",
"t": "ลบไฟล์แบบประเมินที่ลงนามจาก storage หลังพ้นระยะเก็บ",
"s": "back",
"w": "",
"st": 3
},
{
"g": "ev",
"k": "MTD-864",
"t": "ส่วนให้คะแนนของฟอร์มประเมินหน้าตาตรง Figma",
"s": "back",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-872",
"t": "ผู้รับจ้างงานซ่อมและบำรุงรักษามีที่เก็บ ส่งให้ระบบประเมินได้",
"s": "back",
"w": "",
"st": 1
},
{
"g": "ev",
"k": "MTD-873",
"t": "กบค. ดูแดชบอร์ดความพึงพอใจทุกหน่วยงาน",
"s": "back",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-874",
"t": "กบค. ดูแดชบอร์ดคะแนนบริษัทผู้รับจ้าง",
"s": "back",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-875",
"t": "กบค. แก้ไขคำถามแบบประเมินความพึงพอใจ",
"s": "back",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-876",
"t": "กรย. ประเมินผู้รับจ้างที่ กรย. ส่งซ่อม",
"s": "back",
"w": "",
"st": 2
},
{
"g": "ev",
"k": "MTD-877",
"t": "กองที่สร้างแผนบำรุงรักษาประเมินผู้รับจ้างที่กองจ้าง",
"s": "back",
"w": "",
"st": 2
},
{
"g": "ev",
"k": "MTD-878",
"t": "กรย. ดูงานที่ให้บริการและผลประเมิน อ่านอย่างเดียว",
"s": "back",
"w": "",
"st": 3
},
{
"g": "ev",
"k": "MTD-879",
"t": "รายการประเมินผู้รับจ้างแสดงหน่วยงานของผู้ประเมิน",
"s": "back",
"w": "",
"st": 3
},
{
"g": "ev",
"k": "MTD-880",
"t": "หน่วยงานที่สร้างแผน ปจ.2 ประเมินผู้รับจ้างตรวจ ปจ.2",
"s": "back",
"w": "",
"st": 2
},
{
"g": "ev",
"k": "MTD-898",
"t": "ทบทวนผล MVP ระบบประเมิน 1 เดือนหลังขึ้น PROD",
"s": "back",
"w": "",
"st": 5
},
{
"g": "ev",
"k": "MTD-442",
"t": "EV-1 BE: domain evaluation และตารางผลประเมิน",
"s": "done",
"w": "I",
"st": 0
},
{
"g": "ev",
"k": "MTD-710",
"t": "e2e: เมนู admin กบค. รายการที่ 9 \"ประเมินผู้รับจ้าง\"",
"s": "done",
"w": "",
"st": 0
}
]
};
const COLM={
"MTD-1099": "Ready to test",
"MTD-625": "Ready to test",
"MTD-895": "Ready to test",
"MTD-730": "Ready to test",
"MTD-729": "Ready to test",
"MTD-728": "Ready to test",
"MTD-727": "Ready to test",
"MTD-726": "Ready to test",
"MTD-725": "Ready to test",
"MTD-724": "Ready to test",
"MTD-723": "Ready to test",
"MTD-722": "Ready to test",
"MTD-721": "Ready to test",
"MTD-709": "Ready to test",
"MTD-585": "Ready to test",
"MTD-451": "Ready to test",
"MTD-444": "Ready to test",
"MTD-443": "Ready to test",
"MTD-447": "Ready to test",
"MTD-590": "Ready to test",
"MTD-446": "Ready to test",
"MTD-1136": "Ready to test",
"MTD-712": "Testing",
"MTD-863": "Testing",
"MTD-858": "Testing",
"MTD-621": "Testing",
"MTD-616": "Testing",
"MTD-614": "Testing",
"MTD-617": "Testing",
"MTD-618": "Testing",
"MTD-619": "Testing",
"MTD-620": "Testing",
"MTD-615": "Testing",
"MTD-624": "Testing",
"MTD-622": "Testing",
"MTD-623": "Testing",
"MTD-1232": "Backlog",
"MTD-1233": "Backlog",
"MTD-1234": "Backlog",
"MTD-1235": "Backlog",
"MTD-1236": "Backlog",
"MTD-1237": "Backlog",
"MTD-1238": "Backlog",
"MTD-1239": "Backlog",
"MTD-1240": "Backlog",
"MTD-1241": "Backlog",
"MTD-1242": "Backlog",
"MTD-1243": "Backlog",
"MTD-1244": "Backlog",
"MTD-1245": "Backlog",
"MTD-1246": "Backlog",
"MTD-1247": "Backlog",
"MTD-935": "Backlog",
"MTD-946": "Backlog",
"MTD-936": "Backlog",
"MTD-945": "Backlog",
"MTD-944": "Backlog",
"MTD-943": "Backlog",
"MTD-942": "Backlog",
"MTD-941": "Backlog",
"MTD-940": "Backlog",
"MTD-938": "Backlog",
"MTD-934": "Backlog",
"MTD-700": "In progress",
"MTD-538": "In progress",
"MTD-1135": "In progress",
"MTD-1169": "Ready for test (DEV)",
"MTD-1218": "Ready for test (DEV)",
"MTD-1221": "Ready for test (DEV)",
"MTD-704": "Ready to Deploy (UAT)",
"MTD-701": "Ready to Deploy (UAT)",
"MTD-952": "Ready to Deploy (UAT)",
"MTD-792": "To do",
"MTD-1086": "To do",
"MTD-1149": "To do",
"MTD-1152": "To do",
"MTD-1154": "To do",
"MTD-1216": "To do",
"MTD-1217": "To do",
"MTD-1219": "To do",
"MTD-1220": "To do",
"MTD-1222": "To do",
"MTD-1223": "To do",
"MTD-1224": "To do",
"MTD-1225": "To do",
"MTD-807": "To do"
};
const PHM={'Backlog':'backlog','To do':'backlog','In progress':'dev','Review MR':'review','Ready to Review':'review','Ready to test':'rtest','Ready for test (DEV)':'rtest','Testing':'testing','Ready to Deploy (UAT)':'deploy','Ready for test (UAT)':'uat','Testing (UAT)':'uat','Defect':'defect'};
const PHL={backlog:'ยังไม่เริ่ม (Backlog/To do)',dev:'Dev กำลังทำ',review:'รอ Review MR',rtest:'Dev เสร็จ · รอ test',testing:'กำลัง test',deploy:'รอขึ้น UAT',uat:'ทดสอบบน UAT',defect:'Defect'};
const phase=k=>PHM[COLM[k]];
const phTag=k=>phase(k)?'<span class="qs-ph2 ph-'+phase(k)+'" title="คอลัมน์บอร์ด FLO: '+esc(COLM[k])+'">'+PHL[phase(k)]+'</span>':'';
const OS={doing:['กำลังทำ','#B54708','#FFFAEB'],todo:['รอทำ · อยู่บอร์ดแล้ว','#475467','#F2F4F7'],back:['ยังไม่เข้าบอร์ด','#667085','#fff'],done:['เสร็จแล้ว','#067647','#F6FEF9']};
const OR={doing:1,todo:2,back:3,done:4};
const epTag=(c)=>'<span class="qs-ep" title="Epic '+esc(c.epic)+'">Epic · '+esc(c.title)+' <u>'+esc(c.epic)+'</u></span>';
const ocard=(i,c)=>'<div class="qs-c" style="--c:'+OS[i.s][1]+';--bg:'+OS[i.s][2]+'">'+epTag(c)+'<div class="qs-ct"><span class="qs-pill">'+OS[i.s][0]+'</span>'+(()=>{const o=OTI.find(x=>x.id===i.k);return o?rcTag(o):''})()+phTag(i.k)+'</div><b>'+esc(i.t)+'</b><small>'+floA(i.k)+'</small>'+who({who:i.w?[i.w]:[],flo:i.k})+'</div>';
const dcard2=(i,c)=>'<div class="qs-c qs-dcard">'+epTag(c)+'<div class="qs-ct"><span class="qs-pill">เสร็จแล้ว</span></div><b>'+esc(i.t)+'</b><small>'+floA(i.k)+'</small>'+who({who:i.w?[i.w]:[],flo:i.k})+'</div>';
function other(){
 let h='';
 OT.cols.forEach(c=>{const l=OT.items.filter(i=>i.g===c.id);
  h+='<div class="sec-head"><h2>เส้นทาง E2E ของ '+esc(c.title)+'</h2><span class="muted">Epic '+floA(c.epic)+' · แต่ละขั้นเรียง กำลังทำ → รอทำ → ยังไม่เข้าบอร์ด → เสร็จ (ยังไม่มีรอบส่งมอบ/วันครบกำหนด)'+(c.doneDefects?' · Defect ที่ปิดแล้ว '+c.doneDefects+' ใบ ไม่แสดงเป็นการ์ด':'')+'</span></div><div class="qs-lanes">';
  c.stages.forEach((sn,ix)=>{const a=l.filter(i=>i.st===ix),srt=a.slice().sort((x,y)=>OR[x.s]-OR[y.s]),dn=a.filter(i=>i.s==='done').length,p=a.length?Math.round(dn/a.length*100):0,bk=a.filter(i=>i.s==='back').length;
   h+='<section class="qs-lane"><div class="qs-lh"><span class="qs-dot" style="background:'+(bk?'#667085':'#B54708')+'">'+(ix+1)+'</span><div><b>'+esc(sn)+'</b><small>เสร็จ '+dn+'/'+a.length+' ใบ'+(bk?' · ยังไม่เข้าบอร์ด '+bk:'')+'</small></div><div class="qs-sb"><i style="width:'+p+'%"></i></div></div><div class="qs-lg">'
   +srt.map((i,x)=>'<div class="qs-pw"><span class="qs-rk">'+(x+1)+'</span>'+(i.s==='done'?dcard2(i,c):ocard(i,c))+'</div>').join('')+'</div></section>'});
  h+='</div>'});
 return h}

const RJ=/ปฏิเสธ|ตีกลับ|ส่งกลับ|ไม่อนุมัติ|ไม่ผ่าน|ยกเลิก/;
const rj=i=>RJ.test(i.title||'')?'<span class="qs-rj" title="เคสปฏิเสธ / ตีกลับ / ยกเลิก">↩ เคสตีกลับ·ปฏิเสธ</span>':'';
const wdays=(s,e)=>{const o=[];for(let d=s;d<=e;d=add(d,1)){if(!isOff(d))o.push(d)}return o};
const spreadD=(l,s,e)=>{const dd=wdays(s,e);l.forEach((x,n)=>{x.due=dd[Math.min(dd.length-1,Math.floor(n*dd.length/Math.max(1,l.length)))]})};
// งานอื่นใน JO1 (ระบบประเมิน · Safety Inspection) -> เข้าปฏิทิน: กำลังทำ/รอทำ = รอบ P0 (5–22 ม.ค. ร่าง) · ยังไม่เข้าบอร์ด = รอบ P2 (ก.พ.–เม.ย. ร่าง)
const OTI=OT.items.filter(i=>i.s!=='done').map(i=>{const c=OT.cols.find(x=>x.id===i.g);return {id:i.k,title:i.t,flo:i.k,stage:c.title+' › '+c.stages[i.st],k:i.s==='back'?'back':i.s,who:i.w?[i.w]:[],ep:c.title,epk:c.epic,dl:i.s==='back'?'D3':'D1',_o:OR[i.s]*100+i.st}});
(()=>{const core=OTI.filter(i=>i.dl==='D1').sort((x,y)=>x._o-y._o),later=OTI.filter(i=>i.dl==='D3').sort((x,y)=>x._o-y._o);spreadD(core,'2027-01-05','2027-01-22');spreadD(later,'2027-02-01','2027-04-23')})();
const ROAD=[
 {id:'R1',t:'ช่วงที่ 1 · ทำงาน → ล็อก scope → Feature freeze (24 ธ.ค. – 29 ม.ค.) · P0 ต้องมี · P1 ถ้าทัน',dl:'D1',c:'#3538CD',st:[
  ['2026-12-24','2026-12-24','uat','🏷 1.1.0-rc.1 = build ปัจจุบันบน main (ยังไม่มี tag)'],
  ['2026-12-24','2026-12-29','dev','🎨 Dear: prototype งานซ่อม 24 → 29 ธ.ค. (หัวหน้า/กรย. → ซ่อมเอง/ปิดงาน → ตรวจ+ยืนยัน) · ส่ง dev ก่อน 4 ม.ค.'],
  ['2026-12-28','2026-12-28','def','🤝 นัด กฟภ./เจ้าของงาน ยืนยัน scope รอบ 15 ก.พ. (PEA deploy PROD กี่วันทำการ · Dev 8 หรือ 9)'],
  ['2027-01-04','2027-01-15','dev','▶ รอบ rc.2: ทำ P0 (การ์ดรีวิว v3 + ข้อที่ขาดของ JO1) · merge เข้า main ทุกวัน (trunk-based)'],
  ['2027-01-13','2027-01-15','test','Performance / Load test (ของที่เสร็จแล้ว)'],
  ['2027-01-15','2027-01-15','uat','🧊 ปิดรอบ + tag 1.1.0-rc.2 · ล็อก scope ส่ง 15 ก.พ. (CR หลังนี้ = สลับของออกเท่า MD) · ขึ้น UAT ให้ QA/ทีมเทส'],
  ['2027-01-18','2027-01-28','dev','▶ เริ่มรอบ rc.3 (จันทร์ 18 ม.ค.) · ทำ P1 ที่ทัน + แก้บั๊กจาก rc.2 · SIT เฉพาะ P0 · เริ่มจัดทำเอกสารส่งมอบ · '],
  ['2027-01-22','2027-01-22','def','✅ Checkpoint rc.3: ไล่การ์ดทุกใบ เอาเข้า/ออก rc.3 (ทันก็คงไว้ · เสี่ยงไม่ทัน = ย้ายออกไป 6 พ.ค. · มีที่ว่างก็ดึง P1 เข้า) · ข้อตกลงภายในทีม ไม่ต้องนัด กฟภ.'],
  ['2027-01-29','2027-01-29','uat','🧊 Feature freeze + Migration freeze = 1.1.0-rc.3 · ตัด release/1.1 (BE+FE) · main เปิดต่อสำหรับรอบ 6 พ.ค. · ส่งสคริปต์ UAT + ข้อมูลเดโมให้ กฟภ. เตรียม'],
 ]},
 {id:'R2',t:'ช่วงที่ 2 · Code freeze → UAT → ส่งมอบ จ. 15 ก.พ. = 1.1.0 (ส่งครั้งเดียว)',dl:'D2',c:'#B54708',st:[
  ['2027-01-29','2027-02-12','dev','จัดทำเอกสารส่งมอบ บน release/1.1'],
  ['2027-02-01','2027-02-05','test','▶ เริ่มรอบ rc.4 (1–5 ก.พ.): Buffer สำรอง · ทดสอบ SIT/regression เต็มชุด · เตรียม deploy (Installation Plan · SQL + rollback) · Scan code (Fortify SCA / Black Duck / WebInspect) แล้วแก้เฉพาะ fix'],
  ['2027-02-05','2027-02-05','uat','🧊 Code freeze = 1.1.0-rc.4 บน release/1.1 · 📣 แจ้งส่งมอบ 5 วันทำการ · นัดกรรมการ · หลังนี้รับเฉพาะ defect High/Critical'],
  ['2027-02-01','2027-02-11','uat','🧪 UAT กับ กฟภ. 1–11 ก.พ. (เริ่มบน rc.3 · rc.4 5 ก.พ. · rc.5 อ 9 ก.พ. (แก้ defect) · รับ defect ถึง พุธ 10 ก.พ. 12:00 (cut-off) · พฤ 11 ก.พ. ลงนาม'],
  ['2027-02-01','2027-02-12','def','🛠 แก้ defect จาก UAT รอบนี้ บน release/1.1 แล้ว merge กลับ main ทุกครั้ง'],
  ['2027-02-12','2027-02-12','rel','🏷 tag 1.1.0 บน SHA เดียวกับ rc ที่ลงนาม (ห้ามมีโค้ดใหม่) · ยื่นขอ deploy PROD · เริ่มแพ็กเอกสาร'],
  ['2027-02-15','2027-02-15','rel','🚩 Release 1.1.0 · PVT เช้า + ส่งมอบ (Hard copy + Thumb drive + Git + Source + Time Sheet) · วันจันทร์'],
  ['2027-02-16','2027-02-16','cmt','👥 กรรมการตรวจรับ 1.1.0 · defect แก้ภายใน 15 วัน ≈ 2 มี.ค. → ออก 1.1.1 จาก release/1.1'],
 ]},
 {id:'R3',t:'Release 3 · ส่งมอบ 6 พ.ค. (P2 · ข้อรอบ 2)',dl:'D3',c:'#067647',st:[
  ['2027-02-15','2027-04-23','dev','▶ เริ่มทำข้อรอบ 2 (งานที่ยังไม่เข้าบอร์ด · ตาม Epic ระบบประเมิน / Safety Inspection / ที่ขาดรอบ 2) ตั้งแต่ 15 ก.พ. หลังส่ง R2'],
  ['2027-04-22','2027-04-22','uat','🧊 Code freeze + ขึ้น UAT (build #4) · ส่งหนังสือนัดกรรมการ'],
  ['2027-04-26','2027-04-30','uat','🧪 SIT 26–28 เม.ย. · UAT 26–30 เม.ย. · 📣 แจ้งส่งมอบ 27 เม.ย. · รับ defect ถึง 29 เม.ย. (cut-off)'],
  ['2027-04-27','2027-05-03','def','🛠 แก้ defect จาก SIT/UAT รอบนี้ ก่อนส่ง'],
  ['2027-05-06','2027-05-06','rel','🚩 Release R3 · ส่งมอบรอบ 2'],
  ['2027-05-11','2027-05-11','cmt','👥 กรรมการตรวจรับ R3 · แก้ defect ภายใน 15 วัน (เลยวันสิ้นสุดสัญญา 13 พ.ค. → ต้องตกลงกับ กฟภ.)'],
  ['2027-05-13','2027-05-13','end','🏁 สิ้นสุดสัญญา · เริ่มนับรับประกัน 12 เดือนหลังตรวจรับ JO สุดท้าย'],
 ]}];
const RK={dev:['Dev','#B54708','#FFFAEB'],test:['ทดสอบ','#6941C6','#F4EBFF'],uat:['UAT','#067647','#ECFDF3'],def:['Defect','#B42318','#FEF3F2'],rel:['Release','#3538CD','#EEF4FF'],cmt:['ตรวจรับ','#475467','#F2F4F7'],end:['จบสัญญา','#475467','#F2F4F7']};
function versions(){
 const R=[['1.0.0','รุ่นที่ส่ง กฟภ. เมื่อ 23 ธ.ค.','—'],
 ['1.0.x','hotfix หรือ defect ของรุ่นที่ส่งไปแล้ว','ตัดจาก release/1.0'],
 ['1.1.0-rc.1 ถึง rc.6','รอบ 15 ก.พ.: rc.1 ปัจจุบัน (24 ธ.ค.) · rc.2 เริ่มรอบ 4 ม.ค. ออก tag 15 ม.ค. · rc.3 เริ่ม 18 ม.ค. ปิด 29 ม.ค. (feature freeze · ตัด release/1.1) · rc.4 เริ่ม 1 ก.พ. ปิด 5 ก.พ. (code freeze) · rc.5 9 ก.พ. · rc.6 11 ก.พ. ถ้าจำเป็น','rc.3 ตัด release/1.1'],
 ['1.1.0','tag วันที่ 12 ก.พ. · ส่งมอบวันจันทร์ที่ 15 ก.พ.','tag บน SHA เดียวกับ rc ที่ UAT ลงนาม ห้ามมีโค้ดใหม่'],
 ['1.1.1','defect ที่กรรมการเจอหลังส่ง 15 ก.พ.','แก้ภายใน 15 วัน ≈ 2 มี.ค. · merge กลับ main']];
 return '<div class="sec-head"><h2>เวอร์ชันและรุ่น</h2><span class="muted">BE + FE ใช้ชื่อ tag เดียวกัน · ไม่ใช้ v นำหน้า · วันที่เป็นร่าง</span></div><div class="qs-tw"><table class="qs-tb"><thead><tr><th scope="col" style="text-align:left">รุ่น</th><th scope="col" style="text-align:left">ความหมาย</th><th scope="col" style="text-align:left">git</th></tr></thead><tbody>'
 +R.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th><td style="text-align:left;white-space:normal">'+esc(r[1])+'</td><td style="text-align:left;white-space:normal">'+esc(r[2])+'</td></tr>').join('')
 +'</tbody></table></div><p class="qs-note">ติด CI: ตอนนี้ UAT รับเฉพาะ tag แบบ 1.2.3 (ไม่รับ -rc.N) ต้องแก้ทั้ง BE และ FE · 1.0.0 ยังไม่มี tag ใน repo ต้อง tag ย้อนหลังจาก commit ที่ส่ง 23 ธ.ค.</p>'}
function repair(){
 const R={
"rev": "r2 · โค้ด main 09/12/2569 (maintain-d-be status_transitions · parts · spims) + UAT 20 พ.ย. 2569 · เพิ่ม Smart Inventory และทางปฏิเสธ",
"ph": [
{
"t": "แจ้งซ่อมและอนุมัติ",
"cols": [
{
"steps": [
[
"ระบบ VMS Plus",
"เมนู งานซ่อม · รายการแจ้งซ่อม · ปุ่มแจ้งซ่อม",
0,
""
]
],
"st": []
},
{
"steps": [
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"แจ้งซ่อม 4 ขั้น · ข้อมูลรถและผู้แจ้ง · อาการเสีย · อะไหล่ที่แนะนำ · ยืนยัน",
0,
""
],
[
"ระบบ VMS Plus",
"ระบบแนะนำอะไหล่จากรุ่นรถ + อาการเสีย · แหล่งอะไหล่ Smart Inventory / คลังสำรอง · เลือกผู้อนุมัติจากรายชื่อ HR",
0,
""
],
[
"Smart Inventory",
"ดึงยอดคงเหลือ ✓ มีในโค้ด · /parts/stock/availability · recheck · ดึงไม่ได้ → เลือกจากคลังสำรองได้",
0,
""
]
],
"st": [
"รอหัวหน้าหน่วยงานอนุมัติ"
]
},
{
"steps": [
[
"หัวหน้าหน่วยงานต้นทาง",
"อนุมัติ · ไม่อนุมัติ · หรือให้ซ่อมเอง",
0,
"ถาม"
],
[
"ระบบ VMS Plus",
"⚠ UAT ยังไม่มีหน้าหัวหน้า · ผู้แจ้งกดรับงานของตัวเองได้ (G3)",
1,
""
]
],
"st": [
"ไม่อนุมัติ"
]
},
{
"steps": [
[
"กรย.",
"กรย. พิจารณา · ส่ง กบค. · หรือให้ต้นทางซ่อมเอง",
0,
"ถาม"
],
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"ต้นทางซ่อมเอง · ⚠ ยังไม่มีหน้าจอ · บันทึกผลและปิดงาน (G5)",
1,
""
],
[
"ระบบ VMS Plus",
"⚠ โค้ดข้ามขั้นนี้ไป กบค. ทันที · (skip_ecd_process · G4)",
1,
""
]
],
"st": [
"รอ กรย พิจารณา · กรย เห็นชอบ ซ่อมเอง · ส่งกลับต้นทางซ่อมเอง · ดำเนินการซ่อมเอง"
]
}
]
},
{
"t": "กบค. รับเรื่องและเตรียมซ่อม",
"cols": [
{
"steps": [
[
"กบค.",
"รับเรื่อง · เลือกวิธีซ่อม · หรือตีกลับ",
0,
"ถาม"
],
[
"ระบบ VMS Plus",
"ซ่อมโดย กบค. · ซ่อมศูนย์บริการ/อู่ภายนอก · (แนบใบประเมิน/ใบเสนอราคา) · ⚠ อู่ใช้ขั้นเดียวกับ กบค. (G6) · ตีกลับพร้อมเหตุผล",
1,
""
],
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"รับงานที่ถูกตีกลับ · พร้อมเหตุผล · แก้แล้วแจ้งซ่อมใหม่",
0,
""
]
],
"st": [
"รอ กบค รับเรื่อง · รอ กบค พิจารณา"
]
},
{
"steps": [
[
"กบค.",
"Step 1 เบิกอะไหล่ · ยืนยันใบเบิก · คลังสำรอง / Smart Inventory",
0,
""
],
[
"ระบบ VMS Plus",
"อะไหล่ที่แนะนำตอนแจ้งซ่อม → ใบเบิก · ยอดไม่พอ → ส่วนเกินเป็นรายการจัดซื้อ",
0,
""
],
[
"Smart Inventory",
"⚠ งานซ่อมยังไม่ส่งใบจองไป Smart Inventory · ใบเบิกเก็บใน VMS Plus เท่านั้น · (Overhaul ส่งแล้ว · MTD-788) · ต้องมีผู้ตรวจ หัวหน้าคลัง ผู้อนุมัติ",
1,
""
]
],
"st": [
"เตรียมอะไหล่"
]
},
{
"steps": [
[
"กบค.",
"Step 2 นัดหมายวันซ่อม · ซ่อมที่ กบค. · หรือที่หน้างาน",
0,
""
],
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"ยืนยันนัดหมาย · หรือปฏิเสธ · พร้อมวันที่สะดวก",
0,
""
],
[
"Smart Inventory",
"คลังอนุมัติ · และจ่ายของ · หรือส่งกลับ",
0,
"ถาม"
]
],
"st": [
"รอ ต้นทางยืนยันนัดหมาย",
"CREATED → APPROVED · READY_TO_PRINT → COMPLETED · RETURNED · CANCELLED"
]
}
]
},
{
"t": "ตรวจสภาพและซ่อม",
"cols": [
{
"steps": [
[
"กบค.",
"Step 3 รับรถ · ตรวจสภาพก่อนซ่อม",
0,
""
],
[
"ระบบ VMS Plus",
"แบบตรวจสภาพก่อนซ่อม · รายการส่งมอบรถ",
0,
""
]
],
"st": [
"พร้อมดำเนินการ"
]
},
{
"steps": [
[
"กบค.",
"Step 4 ดำเนินการซ่อม · มอบหมายช่าง · บันทึกผลการซ่อม",
0,
""
],
[
"กบค.",
"พบอาการ · เสียเพิ่ม?",
0,
"ถาม"
],
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"รับทราบการซ่อมเพิ่ม · (JO1 7.2.4.1 ข้อ 5–7) · ⚠ ยังไม่มีการ์ด",
1,
""
]
],
"st": [
"ดำเนินการซ่อม · เจออาการเพิ่ม · ซ่อมเสร็จ"
]
}
]
},
{
"t": "คืนรถ ปิดงาน และอนุมัติ",
"cols": [
{
"steps": [
[
"กบค.",
"Step 5 นัดหมายวันคืนรถ · ข้ามขั้นนี้ · เมื่อซ่อมที่หน้างาน",
0,
""
],
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"ยืนยันวันคืนรถ · แล้วมารับรถ · หรือขอนัดใหม่",
0,
""
]
],
"st": [
"รอต้นทางยืนยันรับรถ · รอต้นทางรับรถกลับไปใช้งาน"
]
},
{
"steps": [
[
"กบค.",
"Step 6 · ตรวจสภาพหลังซ่อม",
0,
""
],
[
"ระบบ VMS Plus",
"รายการตรวจหลังซ่อม",
0,
""
]
],
"st": [
"รอ กบค. ตรวจสภาพหลังซ่อม"
]
},
{
"steps": [
[
"กบค.",
"Step 7 รายงานปิดงาน · อะไหล่ใช้จริง ค่าแรง · ส่งอนุมัติปิดงาน",
0,
""
],
[
"ระบบ VMS Plus",
"รายงานปิดงาน · ต้นทุน · ประวัติซ่อม PDF / Excel · ⚠ เตือนค่าซ่อมเกิน 30% ยังไม่มีในโค้ด",
1,
""
],
[
"Smart Inventory",
"ใบเบิกยังไม่ COMPLETED → เตือนก่อนปิด · อะไหล่เหลือจากคลังสำรอง คืนเข้าคลังสำรอง · จาก Smart Inventory ไม่คืนอัตโนมัติ · (ผู้ใช้เพิ่มเองในคลังสำรอง)",
0,
""
]
],
"st": [
"รอ กบค. ส่งรายงานปิดงาน · รออนุมัติปิดงาน"
]
},
{
"steps": [
[
"ผู้อนุมัติปิดงาน",
"อนุมัติ · ปิดงาน",
0,
"ถาม"
],
[
"ระบบ VMS Plus",
"เมนู อนุมัติปิดงาน · ⚠ ยังไม่รู้ว่าใครอนุมัติ (G7)",
1,
""
]
],
"st": [
"ปิดงาน"
]
},
{
"steps": [
[
"ผู้แจ้งซ่อม · หน่วยงานต้นทาง",
"ประเมินคุณภาพงานซ่อม · (JO1 7.2.4.2 ข้อ 3) · ⚠ ยังไม่มีการ์ด",
1,
""
],
[
"ระบบ VMS Plus",
"ประวัติซ่อมในข้อมูลยานพาหนะ · ใช้ตอนแจ้งซ่อมครั้งถัดไป",
0,
""
]
],
"st": []
}
]
}
]
};let warn=0,tot=0;
 const ph=R.ph.map((p,ix)=>{const steps=p.cols.reduce((a,c)=>a+c.steps.length,0),w=p.cols.reduce((a,c)=>a+c.steps.filter(s=>s[2]).length,0);warn+=w;tot+=steps;
  return '<section class="qs-lane"><div class="qs-lh"><span class="qs-dot" style="background:'+(w?'#D92D20':'#067647')+'">'+(ix+1)+'</span><div><b>'+esc(p.t)+'</b><small>'+steps+' ขั้น'+(w?' · <u>มีจุดที่ยังไม่มี/ไม่ตรง '+w+'</u>':'')+'</small></div></div><div class="qs-lg">'
  +p.cols.map(c=>c.steps.map(s=>'<div class="qs-c k-'+(s[2]?'nocard':'todo')+'" style="--c:'+(s[2]?'#D92D20':'#475467')+';--bg:'+(s[2]?'#FEF3F2':'#F2F4F7')+'"><div class="qs-ct"><span class="qs-pill">'+esc(s[0])+(s[3]?' · ตัดสินใจ':'')+'</span><span class="qs-ph2" style="background:#FEF3F2;color:#B42318;border-color:#B4231855" title="งานซ่อมยังไม่มีการ์ด/วันเสร็จ จึงยังไม่เข้า rc ใด · แผนเดิม ~252 MD เกิน freeze 29 ม.ค.">→ ยังไม่เข้า rc</span></div><b>'+esc(s[1])+'</b>'+(c.st.length?'<small>สถานะ: '+esc(c.st.join(' / '))+'</small>':'')+'</div>').join('')).join('')+'</div></section>'}).join('');
 return '<div class="sec-head"><h2>เส้นทาง E2E ของงานซ่อม</h2><span class="muted">จาก journey งานซ่อม · กรอบแดง = ยังไม่มี/ไม่ตรงในระบบ (มี ⚠)</span></div><p class="qs-note"><b>งานซ่อมยังไม่มีการ์ดใน FLO เลย</b> (ไม่มี epic งานซ่อมในบอร์ด) · แผน 48 การ์ดร่างยังไม่ได้สร้าง · <b>ทุกขั้นยังไม่เข้า rc ใด</b> (ไม่มีการ์ด/วันเสร็จ · แผนเดิมงานซ่อม ~252 MD เกิน freeze 29 ม.ค. ต้องให้เจ้าของงานตัดสินว่าเอาเข้า 15 ก.พ. หรือไม่) · '+tot+' ขั้น · '+warn+' จุดที่ต้องตัดสิน/สร้างการ์ด (G3–G7 · MTD ยังไม่มี) · ฉบับร่างรอเจ้าของงานทบทวน · '+esc(R.rev)+'</p><div class="qs-lanes">'+ph+'</div>'}
function reltl(){
 const K={meet:['🤝','นัดลูกค้า','#B42318','#FEF3F2'],freeze:['🧊','Freeze','#3538CD','#EEF4FF'],defect:['🐞','Defect','#B54708','#FFFAEB'],sign:['✍️','Sign-off','#067647','#ECFDF3'],tag:['🏷','Tag รุ่น','#6941C6','#F4EBFF'],rel:['🚩','ส่งมอบ','#A80689','#FFF5FD'],cmt:['👥','กรรมการ','#475467','#F2F4F7'],dev:['🛠','ทีม','#475467','#F2F4F7']};
 // [วัน, ชนิด, ป้ายสั้นในปฏิทิน, หัวข้อเต็ม, รายละเอียด, รุ่น, ต้องนัด กฟภ.]
 const E=[
 ['2026-12-24','dev','rc.1 (ปัจจุบัน)','rc.1 · build ปัจจุบันบน main','รุ่นตั้งต้นของรอบ 15 ก.พ. · ยังไม่มี tag (CI ยังไม่รับ -rc)','rc.1',0],
 ['2026-12-24','dev','Dear: เริ่ม prototype งานซ่อม','Dear เริ่ม prototype งานซ่อม (วันที่ 1 จาก 4)','อ่านมติ G3–G7 + repair-v2 · ทำ senior UX/dev review เป็นตารางความเสี่ยงเดียว · ลิสต์หน้าจอที่ขาด 9 จุดของงานซ่อม · ยืนยันกับเจ้าของงานว่าจะทำหน้าไหนก่อน','',0],
 ['2026-12-25','dev','Dear: prototype ซ่อม — หัวหน้า + กรย.','Dear prototype งานซ่อม (วันที่ 2 จาก 4)','หน้าหัวหน้าหน่วยงานอนุมัติ (G3) · ขั้น กรย. พิจารณา (G4) · ไม่อนุมัติ/ส่งกลับ · ทุกหน้ามีสถานะเรียกระบบภายนอกครบ 5 ผลลัพธ์ผ่านสวิตช์ Mock','',0],
 ['2026-12-28','dev','Dear: prototype ซ่อม — ซ่อมเอง + ปิดงาน','Dear prototype งานซ่อม (วันที่ 3 จาก 4)','ซ่อมเอง บันทึกผลและปิดงาน (G5) · เลือกผู้อนุมัติปิดงาน (G7) · อู่ใช้ขั้นเดียวกับ กบค. (G6 ถ้าตอบแล้ว) · เจอเจ้าของงานตอนนัดยืนยัน scope เพื่อถามข้อที่ค้าง','',0],
 ['2026-12-29','dev','Dear: prototype ซ่อมเสร็จ → ส่ง dev','Dear prototype งานซ่อมเสร็จ (วันที่ 4 จาก 4)','ตรวจรอบสุดท้าย · เจ้าของงานยืนยัน prototype · สรุป AC สั้นต่อหน้าจอให้ dev · เปิด/ผูกการ์ด FLO ของงานซ่อม · dev เริ่มทำงานซ่อมได้ 4 ม.ค.','',0],
 ['2026-12-28','meet','ยืนยัน scope','ยืนยัน scope รอบ 15 ก.พ. กับ กฟภ./เจ้าของงาน','ตอบ: PEA deploy PROD กี่วันทำการ · รับส่งจันทร์ 15 ก.พ. · ยังต้องส่ง 29 ม.ค. ไหม · Dev 8 หรือ 9','',1],
 ['2027-01-04','dev','เริ่มรอบ rc.2','เริ่มรอบทำงาน rc.2 (วันแรกหลังปีใหม่)','ทำงานรอบ rc.2 ตั้งแต่ 4 ม.ค. · ปิดรอบ + tag 15 ม.ค. · งานที่เสร็จหลัง rc.1 จนถึงปิดรอบเข้า rc.2','',0],
 ['2027-01-15','freeze','ล็อก scope','ล็อก scope · P0 ครบ','CR หลังวันนี้ = ต้องสลับของออกเท่า MD · แจ้ง กฟภ. รายการที่จะส่ง 15 ก.พ.','rc.2',1],
 ['2027-01-18','dev','เริ่มรอบ rc.3','เริ่มรอบทำงาน rc.3 (จันทร์หลัง tag rc.2)','ทำงานรอบ rc.3 ตั้งแต่ 18 ม.ค. · ปิดรอบ + tag 29 ม.ค. · P1 ที่ทัน + แก้บั๊กจาก rc.2','',0],
 ['2027-01-22','dev','Checkpoint rc.3','Checkpoint: เอาการ์ดเข้า/ออก rc.3','ไล่การ์ดทุกใบ · ทันก็คงไว้ใน rc.3 · เสี่ยงไม่ทัน = ย้ายออกไปรอบ 6 พ.ค. · มีที่ว่างก็ดึง P1 เข้า · ข้อตกลงภายในทีม','rc.3',0],
 ['2027-01-29','freeze','Feature freeze','Feature freeze + Migration freeze','ตัด release/1.1 (BE+FE) · เริ่ม Security scan · ส่งสคริปต์ UAT + ข้อมูลเดโมให้ กฟภ. เตรียม','rc.3',1],
 ['2027-02-01','dev','rc.4 เริ่ม: Buffer · Test · Scan code · เตรียม deploy','เริ่มรอบ rc.4 (1–5 ก.พ.): Buffer · ทดสอบ · เตรียม deploy · Scan code','1–5 ก.พ. = Buffer สำรอง · SIT/regression ทดสอบเต็มชุด · เตรียม deploy (Installation Plan · สคริปต์ SQL + rollback · แพ็กเอกสาร) · Scan code (Fortify SCA · Black Duck · WebInspect) แล้วแก้เฉพาะ fix บน release/1.1 · ปิดรอบ + tag rc.4 วันที่ 5 ก.พ.','',0],
 ['2027-02-02','dev','Buffer · Test · Scan code · เตรียม deploy','รอบ rc.4: Buffer · Test · Scan code · เตรียม deploy','Buffer สำรอง · ทดสอบ SIT/regression · Scan code (Fortify SCA · Black Duck · WebInspect) แล้วแก้เฉพาะ fix · เตรียม deploy (Installation Plan · SQL + rollback)','',0],
 ['2027-02-03','dev','Buffer · Test · Scan code · เตรียม deploy','รอบ rc.4: Buffer · Test · Scan code · เตรียม deploy','Buffer สำรอง · ทดสอบ SIT/regression · Scan code (Fortify SCA · Black Duck · WebInspect) แล้วแก้เฉพาะ fix · เตรียม deploy (Installation Plan · SQL + rollback)','',0],
 ['2027-02-04','dev','Buffer · Test · Scan code · เตรียม deploy','รอบ rc.4: Buffer · Test · Scan code · เตรียม deploy','Buffer สำรอง · ทดสอบ SIT/regression · Scan code (Fortify SCA · Black Duck · WebInspect) แล้วแก้เฉพาะ fix · เตรียม deploy (Installation Plan · SQL + rollback)','',0],
 ['2027-02-05','freeze','Code freeze · แจ้งส่งมอบ','Code freeze + 📣 แจ้งส่งมอบอย่างเป็นทางการ','ส่งหนังสือแจ้งส่งมอบ (ล่วงหน้า 5 วันทำการ ช้าสุด 8 ก.พ.) + หนังสือนัดกรรมการ · หลังนี้รับเฉพาะ defect High/Critical','rc.4',1],
 ['2027-02-01','meet','เริ่ม UAT','เริ่ม UAT กับ กฟภ. (kick-off)','UAT 1–11 ก.พ. · เริ่มบน build rc.3 (feature freeze 29 ม.ค.) แล้วรับ fix จาก rc.4/rc.5 · นัดทบทวน defect ท้ายวันทุกวัน','rc.3',1],
 ['2027-02-09','defect','รีวิว defect','ออก rc.5 (แก้ defect รอบแรก)','ทบทวน defect กับ กฟภ. ท้ายวัน','rc.5',1],
 ['2027-02-10','defect','Defect cut-off 12:00','Defect cut-off 12:00 + ประชุมคัด defect','ก่อนเที่ยง = เข้ารอบนี้ · หลังเที่ยง/ไม่ร้ายแรง → 1.1.1 · ตกลงกับ กฟภ. ว่าข้อไหนต้องแก้ก่อนลงนาม','',1],
 ['2027-02-11','sign','UAT Sign-off','UAT Sign-off (กฟภ. ลงนาม)','ออก rc.6 ถ้ายังมีรายการที่ต้องแก้ก่อนลงนาม','rc.6',1],
 ['2027-02-12','tag','tag 1.1.0','tag 1.1.0 + ยื่นขอ deploy PROD','tag บน SHA เดียวกับ rc ที่ลงนาม ห้ามมีโค้ดใหม่ · เริ่มแพ็กเอกสาร','1.1.0',0],
 ['2027-02-15','rel','ส่งมอบ 1.1.0','PVT เช้า + ส่งมอบ','ส่งมอบรอบ 15 ก.พ. (วันจันทร์)','1.1.0',1],
 ['2027-02-16','cmt','กรรมการตรวจรับ','กรรมการตรวจรับ','นัดกับ กฟภ. · defect ที่เจอแก้ภายใน 15 วัน','',1],
 ['2027-03-02','defect','แก้ defect ครบ 15 วัน','ครบกำหนดแก้ defect ของกรรมการ (15 วัน)','ออก 1.1.1 จาก release/1.1 แล้ว merge กลับ main','1.1.1',0]];
 const AG={
  '2026-12-28':['ยืนยัน scope · ตอบ 4 ข้อ',['ยืนยันรายการที่จะส่ง 15 ก.พ. (P0 ต้องมี · P1 ถ้าทัน) และรายการที่เลื่อนไป 6 พ.ค.','PEA ใช้กี่วันทำการในการ deploy PROD (รอบก่อน 2 วัน) · รับส่งวันจันทร์ 15 ก.พ. ได้ไหม','ยังต้องส่ง 29 ม.ค. อีกไหม (แผนนี้ยุบเป็นส่งครั้งเดียว)','ขอผู้ประสานงานและรายชื่อกรรมการตรวจรับ · ถามเรื่อง API/ข้อมูลที่ค้าง (VMMS · Smart Inventory · HR)']],
  '2027-01-15':['เดโม rc.2 · ล็อก scope',['เดโม rc.2 บน UAT ให้เห็นของที่เสร็จ (P0)','ให้ กฟภ. ยืนยันรายการที่จะส่ง 15 ก.พ. เป็นลายลักษณ์อักษร','ตกลงกติกา CR หลังวันนี้: เพิ่มได้ต่อเมื่อสลับของออกเท่า MD','แจ้งวัน freeze 29 ม.ค. · 5 ก.พ. และช่วง UAT 8–11 ก.พ.']],
  '2027-01-29':['แจ้ง feature freeze · เตรียม UAT',['แจ้งว่าฟีเจอร์ปิดแล้ว ไม่รับเพิ่ม (เหลือแก้ defect)','ส่งสคริปต์ UAT + ข้อมูลเดโมให้ กฟภ. เตรียม','นัดเริ่ม UAT จันทร์ 1 ก.พ. (ยืนยันวัน-เวลา-ห้อง)','ขอรายชื่อผู้ทดสอบฝั่ง กฟภ. + สิทธิ์ผู้ใช้ UAT','แจ้งการ์ดที่หลุดไป 6 พ.ค.']],
  '2027-02-05':['ส่งหนังสือแจ้งส่งมอบ',['ส่งหนังสือแจ้งกำหนดส่งมอบล่วงหน้า 5 วันทำการ (ช้าสุด 8 ก.พ.)','ส่งหนังสือนัดกรรมการตรวจรับ','ตกลงนิยามระดับ defect: High/Critical แก้ก่อนลงนาม · ที่เหลือเข้า 1.1.1']],
  '2027-02-01':['Kick-off UAT',['อธิบายสคริปต์ทดสอบและขอบเขต UAT','ให้บัญชีผู้ใช้ + ช่องทางแจ้ง defect','นัดทบทวน defect ท้ายวันทุกวัน']],
  '2027-02-09':['ทบทวน defect รอบแรก',['ไล่ defect ที่เจอ + จัดระดับร่วมกัน','ยืนยันว่า rc.5 แก้ข้อที่ตกลงแล้ว']],
  '2027-02-10':['คัด defect · cut-off 12:00',['ประชุมคัด defect ก่อนเที่ยง','ตกลงข้อที่ต้องแก้ก่อนลงนาม กับข้อที่ไป 1.1.1','ยืนยันว่าหลัง cut-off ไม่รับเข้ารอบนี้']],
  '2027-02-11':['ลงนาม UAT',['กฟภ. ลงนามผล UAT (ต้องมีตาม TOR)','บันทึกรายการค้างที่ยอมรับเป็น 1.1.1','ยืนยันขอ deploy PROD วันที่ 12 ก.พ.']],
  '2027-02-15':['PVT + รับมอบ',['PVT เช้าบน PROD ร่วมผู้ดูแลระบบ กฟภ.','ส่งมอบ Hard copy 1 ชุด + Thumb drive 5 อัน + Git + Source + Time Sheet','ให้ กฟภ. ลงนามรับมอบ']],
  '2027-02-16':['กรรมการตรวจรับ',['ตรวจรับตาม JO','บันทึกข้อแก้ไข: แก้ภายใน 15 วัน ≈ 2 มี.ค.','นัดตรวจรับรอบแก้ (1.1.1)']]};
 const cust=E.filter(e=>e[6]),by={};E.forEach(e=>(by[e[0]]=by[e[0]]||[]).push(e));
 const UAT=d=>d>='2027-02-01'&&d<='2027-02-11',MD=['จ','อ','พ','พฤ','ศ','ส','อา'];
 let h='<div class="sec-head"><h2>ปฏิทินส่งมอบ 15 ก.พ. (1.1.0)</h2><span class="muted">วันที่เป็นร่าง ต้องยืนยันกับ กฟภ. · 🤝 = ต้องนัด/แจ้ง กฟภ.</span></div>'
 +'<div class="qs-note" style="background:#FEF3F2;border-color:#FECDCA;color:#B42318"><b>ต้องนัด/แจ้ง กฟภ. '+cust.length+' ครั้ง:</b> '+cust.map(e=>WD[pd(e[0]).getUTCDay()]+' '+fs(e[0])).join(' · ')+'</div>'
   +'<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;margin:8px 0">'+Object.values(K).filter((k,i)=>i<7).map(k=>'<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border-radius:3px;background:'+k[2]+'"></i>'+k[0]+' '+k[1]+'</span>').join('')+'<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border-radius:3px;background:#ECFDF3;border:1px solid #ABEFC6"></i>ช่วง UAT</span></div>'
 +'<div style="overflow-x:auto"><div style="min-width:1260px;border:1px solid #D0D5DD;border-radius:10px;overflow:hidden;background:#fff">'
 +'<div style="display:grid;grid-template-columns:repeat(7,1fr);background:#F2F4F7;font-weight:600;font-size:12.5px;text-align:center">'+MD.map((d,i)=>'<div style="padding:6px;border-left:1px solid #D0D5DD'+(i>4?';color:#98A2B3':'')+'">'+d+'</div>').join('')+'</div>';
 for(let w='2026-12-21';w<='2027-03-07';w=add(w,7)){
  h+='<div style="display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid #D0D5DD">';
  for(let i=0;i<7;i++){const d=add(w,i),dt=pd(d),we=i>4,hol=HOLS.has(d),ev=by[d]||[],isT=d===TODAY,uat=UAT(d)&&!we;
   h+='<div style="min-height:96px;border-left:1px solid #D0D5DD;padding:4px 5px;display:flex;flex-direction:column;gap:3px;background:'+(uat?'#ECFDF3':(we||hol)?'#F9FAFB':'#fff')+(isT?';outline:2px solid #A80689;outline-offset:-2px':'')+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px;'+(we||hol?'color:#98A2B3':'')+'">'+(dt.getUTCDate()===1||d===w&&i===0&&false?MON[dt.getUTCMonth()]+' ':'')+dt.getUTCDate()+(dt.getUTCDate()===1||d==='2026-12-21'?' <small style="font-weight:400">'+MON[dt.getUTCMonth()]+'</small>':'')+'</b>'+(hol?'<small style="color:#067647">หยุด</small>':'')+'</div>'
   +ev.map(e=>{const k=K[e[1]];return '<div title="'+esc(e[3]+' — '+e[4]+(AG[e[0]]&&e[6]?' | นัด กฟภ.: '+AG[e[0]][1].join(' · '):''))+'" style="font-size:11.5px;line-height:1.3;background:'+k[3]+';border-left:4px solid '+k[2]+';border-radius:4px;padding:2px 5px"><b style="color:'+k[2]+'">'+k[0]+' '+esc(e[2])+'</b>'+(e[5]?'<br><span style="font-weight:700">'+esc(e[5].indexOf('.')<0||e[5][0]==='r'?(e[5][0]==='r'?'1.1.0-'+e[5]:e[5]):e[5])+'</span>':'')+(e[6]?' <span style="color:#B42318;font-weight:700">· นัด กฟภ.</span>'+(AG[e[0]]?'<ul style="margin:2px 0 0;padding-left:13px;color:#344054;font-size:10.5px;line-height:1.3">'+AG[e[0]][1].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''):'')+'</div>'}).join('')+'</div>'}
  h+='</div>'}
 h+='</div></div>';
 h+='<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">รายละเอียดแต่ละวัน</summary><div style="display:grid;gap:6px;margin-top:8px">'+E.map(e=>{const k=K[e[1]];return '<div style="border-left:5px solid '+k[2]+';background:'+k[3]+';border-radius:6px;padding:6px 10px;font-size:13px"><b>'+WD[pd(e[0]).getUTCDay()]+' '+fs(e[0])+' · '+k[0]+' '+esc(e[3])+'</b>'+(e[5]?' <span class="qs-ph2 ph-uat">'+esc(e[5])+'</span>':'')+(e[6]?' <span class="qs-pr p0">ต้องนัด/แจ้ง กฟภ.</span>':'')+'<div class="muted">'+esc(e[4])+'</div></div>'}).join('')+'</div></details>';
 return h}
function docsPM(){
 const R=[
 ['แผนดำเนินงานและระยะเวลา JO1','MTD-1056','PM','To do','8 ม.ค.','18 ม.ค.','หลังล็อก scope 15 ม.ค.'],
 ['รายละเอียดบุคลากร + Man-day (887 MD)','MTD-1057','PM','To do','15 ม.ค.','29 ม.ค.','ต้องตรงกับ Time Sheet'],
 ['Requirement Specification + ลำดับพัฒนา','MTD-1061','BA','To do','22 ม.ค.','29 ม.ค.','หลัง feature freeze'],
 ['Business Flow ทุกกระบวนงาน (D06)','MTD-1062','BA','To do','22 ม.ค.','29 ม.ค.','ใช้แท็บ Flow ใน Hub เป็นฐาน'],
 ['UX/UI (Figma Hi-Fi หรือต้นแบบแทน)','MTD-1064','BA (ทำ Design)','To do','15 ม.ค. ตัดสินว่าใช้ต้นแบบแทน Figma ได้ไหม','29 ม.ค.','รอ กฟภ. ตอบเรื่องต้นแบบแทน Figma'],
 ['แผนการนำไปใช้ (Deployment / Phasing Plan) D01','MTD-1058','PM','To do','22 ม.ค.','5 ก.พ.','รอ PEA ตอบ: deploy PROD กี่วันทำการ'],
 ['แผน Implementation รายฟังก์ชัน','MTD-1059','PM','To do','22 ม.ค.','29 ม.ค.','หลัง feature freeze'],
 ['Test Plan','MTD-1078','QA','To do','15 ม.ค.','22 ม.ค.','ต้องเสร็จก่อน UAT 1 ก.พ.'],
 ['Test Case Matrix (รวมเป็นเล่ม)','MTD-1079','QA','To do','22 ม.ค.','29 ม.ค.','รวมจาก test case SIT รายสปรินต์'],
 ['ข้อมูลทดสอบสำหรับ UAT','MTD-1054','QA','To do','22 ม.ค.','29 ม.ค.','UAT kick-off 1 ก.พ.'],
 ['Load / Non-Functional Test + รายงาน','MTD-1082','QA','To do','รัน 13–15 ม.ค. · รายงาน 22 ม.ค.','5 ก.พ. (รันซ้ำบน rc.3)','ต้องมี rc.2 บน UAT ก่อน 13 ม.ค.'],
 ['UAT บน UAT odds + กฟภ. ลงนาม','MTD-1081','QA','To do','เตรียมสคริปต์ 29 ม.ค.','UAT 1–11 ก.พ. · ลงนาม 11 ก.พ.','การ์ดยังเขียนวัน 9–14 ธ.ค. (เก่า) ต้องแก้'],
 ['รายงานผล Functional / Unit / SIT / UAT (C38)','MTD-1080','QA','To do','Functional · Unit · SIT 29 ม.ค.','UAT 12 ก.พ. เช้า','ต้องรอลงนาม UAT 11 ก.พ.'],
 ['สแกน Fortify SCA (Source Code)','MTD-1075','DevOps','To do','–','รายงาน 11 ก.พ.','สแกน 1–5 ก.พ. บน release/1.1 · แก้ 8–10 ก.พ.'],
 ['สแกน Black Duck (Library)','MTD-1076','DevOps','To do','–','รายงาน 11 ก.พ.','สแกน 1–5 ก.พ. บน release/1.1 · แก้ 8–10 ก.พ.'],
 ['สแกน Fortify WebInspect (Web App)','MTD-1077','DevOps','To do','–','รายงาน 11 ก.พ.','ต้องมี UAT ที่ลง rc.3 · สแกน 1–5 ก.พ.'],
 ['คู่มือผู้ใช้ (User Manual) D05','MTD-1063','BA','To do','29 ม.ค. (หน้าจอนิ่ง)','11 ก.พ.','หน้าจอเปลี่ยนจาก UAT → แก้ก่อนส่ง'],
 ['นัดอบรมผู้พัฒนา + อบรม Source Code','MTD-1060 · MTD-1070','PM · Dev','To do','จัดตารางกับ Dev ภายใน 5 ก.พ.','ตามวันที่ กฟภ. นัด','ต้องถาม กฟภ. ว่าอบรมก่อนหรือหลังส่งมอบ'],
 ['เอกสาร Warranty 1 ปี (นับจาก Go-Live)','MTD-1055','PM','To do','29 ม.ค.','11 ก.พ.','วัน Go-Live เป็นของ กฟภ.'],
 ['Time Sheet ของ JO1 (ส่งคู่กับ Source Code)','ยังไม่มีการ์ด','PM','–','ตรวจรายเดือน ม.ค.','ปิดข้อมูล 12 ก.พ. · รวมเล่ม + ลงนาม 12 ก.พ.','ต้องตรงกับ Man-day ในเอกสารบุคลากร'],
 ['Source Code ใน Git ของ กฟภ. (tag 1.1.0)','MTD-1065 (เสร็จรอบ rc.1)','Dev','Done','–','tag 1.1.0 วันที่ 12 ก.พ.','ต้องอัปเดตให้ตรง release/1.1']];
 const D=[['System Architecture D07','MTD-1066'],['API Specification D09','MTD-1067'],['ER Diagram + Data Dictionary D10','MTD-1068'],['API Collection (Postman)','MTD-1069'],['Unit Test (มีโค้ดแล้ว)','MTD-1071'],['Installation Plan D02','MTD-1072'],['คู่มือติดตั้ง + คู่มือผู้ดูแลระบบ D03 D04','MTD-1073'],['Server Environment Configuration','MTD-1074']];
 const K=[['5 ก.พ. (ศ)','ส่งหนังสือแจ้งส่งมอบ ล่วงหน้า ≥ 5 วันทำการ (ช้าสุด จ 8 ก.พ.) · แจ้ง กฟภ. ว่าจะส่งอะไรบ้าง'],['11 ก.พ. (พฤ) เที่ยง','เอกสารฉบับสุดท้ายนิ่ง ยกเว้นรายงาน UAT ที่ กฟภ. ลงนามวันเดียวกัน'],['12 ก.พ. (ศ)','รายงาน UAT + Time Sheet ลงนาม · ปริ้น Hard Copy ภาษาไทย 1 ชุด · ทำ Thumb Drive 5 อัน · วาง Git (tag 1.1.0)'],['15 ก.พ. (จ)','ส่งมอบ: Hard Copy + Thumb Drive 5 อัน + Git + Source Code + Time Sheet'],['16 ก.พ. (อ)','นัดกรรมการตรวจรับ · แก้ไขที่ กฟภ. แจ้งภายใน 15 วัน']];
 let h='<div class="sec-head"><h2>Timeline เอกสารส่งมอบ JO1 (สำหรับ PM)</h2><span class="muted">ร่าง = ทำให้เสร็จใน rc.3 (ก่อน freeze 29 ม.ค.) · ฉบับสุดท้าย = หลัง UAT/สแกนโค้ด</span></div>'
 +'<p class="qs-note"><b>ตอบคำถาม "เอกสารไว้ rc.3 ทัน?":</b> <b>ร่างทัน</b> (แผน · Requirement · Business Flow · Test Plan · Test Matrix · User Manual ฉบับร่าง) แต่ <b>ฉบับสุดท้ายไม่ทัน</b> 7 รายการ เพราะต้องรอ UAT 1–11 ก.พ. และสแกนโค้ด 1–5 ก.พ. (รายงาน UAT · รายงาน SIT/Unit/Functional ฉบับรวม · Fortify · Black Duck · WebInspect · Load Test รอบสอง · User Manual ฉบับแก้)</p>'
 +'<div class="qs-tw"><table class="qs-tb"><thead><tr><th scope="col" style="text-align:left">เอกสาร</th><th scope="col">การ์ด FLO</th><th scope="col">ผู้ทำ</th><th scope="col">สถานะ</th><th scope="col">ร่างเสร็จ (rc.3)</th><th scope="col">ฉบับสุดท้าย</th><th scope="col" style="text-align:left">ต้องรอ / หมายเหตุ</th></tr></thead><tbody>'
 +R.map(r=>'<tr><th scope="row" style="text-align:left">'+esc(r[0])+'</th><td>'+(r[1].startsWith('MTD')?r[1].split(' · ').map(k=>floA(k.split(' ')[0])).join(' · '):'<span class="qs-nc">'+esc(r[1])+'</span>')+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[3])+'</td><td>'+esc(r[4])+'</td><td><b>'+esc(r[5])+'</b></td><td style="text-align:left">'+esc(r[6])+'</td></tr>').join('')
 +'</tbody></table></div>'
 +'<p class="qs-note"><b>เสร็จแล้ว (8 ฉบับ):</b> '+D.map(d=>esc(d[0])+' '+floA(d[1])).join(' · ')+' · ต้องตรวจให้ตรงกับ release/1.1 อีกครั้งก่อนส่ง</p>'
 +'<div class="qs-kd">'+K.map(k=>'<div class="qs-kr"><b>'+esc(k[0])+'</b><span>'+esc(k[1])+'</span></div>').join('')+'</div>'
 +'<p class="qs-note"><b>เตือน PM:</b> วันตรวจเอกสารในแถว "JO-xx" ของแผน lean เดิมเร็วกว่าตัวเอกสารจริง เช่น ตรวจรายงาน Fortify / Black Duck / WebInspect (JO-88–90) 14–18 ม.ค. ทั้งที่สแกน 1–5 ก.พ. และตรวจรายงาน UAT (JO-73) 28 ม.ค. ทั้งที่ UAT 1–11 ก.พ. ต้องเลื่อนวันตรวจตามนี้ · การ์ด JO-xx ที่เคยอยู่ rc.2 ผมย้ายไป rc.3 ในแผนที่แล้ว</p>';
 return h}
function rcmap(){
 const L=all.concat(OTI),G={};L.forEach(i=>{const r=rcOf(i)[0];(G[r]=G[r]||[]).push(i)});
 const order=['rc.2','rc.3','over','later','wait','done'];
 const nc=a=>a.filter(i=>i.k==='nocard').length;
 let h='<div class="sec-head"><h2>อะไรอยู่ใน rc ไหน</h2><span class="muted">จัดตามวัน "เสร็จภายใน (ร่าง)" ของแต่ละการ์ด ถ้าเสร็จไม่เกินวันตัดของ rc ก็เข้า rc นั้น · ยังไม่ผ่านทีม dev</span></div>'
 +'<p class="qs-note"><b>วิธีจัด:</b> การ์ดเข้า rc แรกที่วันตัดมาถึงหลังการ์ดเสร็จ · <b>rc.2 = งานรีวิว (การ์ดรีวิว v3 + ข้อที่ขาดของ JO1) ต้องครบทั้งหมด + งานซ่อมส่วนที่ prototype เสร็จ 29 ธ.ค.</b> · rc.2 เริ่มรอบ 4 ม.ค. ปิดรอบ 15 ม.ค. · rc.3 เริ่มรอบ 18 ม.ค. ปิดรอบ 29 ม.ค. (feature freeze) · rc.4 เริ่ม 1 ก.พ. ปิด 5 ก.พ. รับเฉพาะ fix ไม่มีฟีเจอร์ใหม่ · การ์ดที่ยังไม่มีใน FLO ต้องสร้างก่อนถึงจะเข้ารุ่นได้</p>'
 +'<div class="qs-dl">';
 order.forEach(r=>{const a=(G[r]||[]).slice().sort((x,y)=>(x.due||'9')<(y.due||'9')?-1:1),l=RCL[r];
  h+='<div class="qs-dv" style="border-top:5px solid '+l[1]+'"><div class="qs-dvh"><b>'+esc(l[0])+'</b></div><div class="qs-dvp"><b style="color:'+l[1]+'">'+a.length+'</b><small>ใบ'+(nc(a)?' · ยังไม่เป็นการ์ด '+nc(a):'')+'</small></div>'
  +(a.length?'<details'+(r==='over'||r==='rc.2'?' open':'')+'><summary style="cursor:pointer;font-size:13px">ดูรายการ</summary><ul style="max-height:320px;overflow:auto;margin:6px 0 0;padding-left:16px;display:grid;gap:3px;font-size:12.5px">'+a.map(i=>'<li>'+(i.due?'<b>'+fs(i.due)+'</b> ':'')+(i.flo?floA(i.flo):'<span class="qs-nc">ไม่มีการ์ด</span>')+' '+esc(i.title.length>60?i.title.slice(0,60)+'…':i.title)+'</li>').join('')+'</ul></details>':'')+'</div>'});
 return h+'</div>'}
let smNewOpen='',smCutOpen='',PLAN={},smCan=true,smDb=null,smMsg='';
const SMW={'rc.2':['2027-01-04','2027-01-15'],'rc.3':['2027-01-18','2027-01-29']};
const smWd=(a,b)=>{let n=0;for(let s=a;s<=b;s=add(s,1))if(!isOff(s))n++;return n};
const endAfter=(st,days)=>{let s=st,n=0;const need=Math.max(1,Math.ceil(days));for(;;s=add(s,1)){if(!isOff(s)&&++n>=need)return s}};
const SMCLOSE={'RP-02':['MTD-1255'],'RP-33':['MTD-565'],'TECH-01':['MTD-869','MTD-1251'],'TECH-05':['MTD-1137'],'TECH-10':['MTD-1250'],'TECH-12':['MTD-443'],'TECH-13':['MTD-707'],'OH-34':['MTD-1271']};
const SMPAL=[['#DDE3FF','#3538CD'],['#D1FADF','#067647'],['#FEE4E2','#B42318'],['#FEF0C7','#B54708'],['#E0F2FE','#026AA2'],['#FCE7F6','#C11574']];
const SMDEF=[{id:'rc.2',name:'rc.2',s:'2027-01-04',e:'2027-01-15'},{id:'rc.3',name:'rc.3',s:'2027-01-18',e:'2027-01-29'},{id:'over',name:'เกิน freeze',s:'',e:''}];
const smRaw=()=>{const c=PLAN._cfg||{};return Array.isArray(c.rcs)&&c.rcs.length?c.rcs:SMDEF};
const smRows=()=>smRaw().map((r,i)=>Object.assign({},r,{c:SMPAL[i%SMPAL.length]})).concat([{id:'later',name:'ไม่เข้า 1.1.0',s:'',e:'',c:['#EEE','#667085'],fixed:1}]);
const SMDC=[['OH','Overhaul (การ์ดใน FLO + ข้อที่ขาด)'],['MT','บำรุงรักษาตามวาระ (รวม ปจ.2)'],['SF','Safety ปจ.2 / ระบบประเมิน (การ์ดใน FLO)'],['RP','งานซ่อม'],['TECH','ระบบกลาง']];
const smSk=k=>String(k).replace(/[^A-Za-z0-9_-]/g,'_');
const smCfg=()=>{const c=PLAN._cfg||{};return {n:c.n>0?c.n:12,e:c.e>0?c.e:80}};
const smMd=x=>typeof x==='number'&&isFinite(x)?x:0;
function smBuild(){
  const G=[["OH-01","P2",null,10.0,"กบค. คัดเลือกยานพาหนะเข้าแผน Overhaul","MTD-24","done"],["OH-02","P0","2026-12-30",9.0,"กบค. กำหนดรายการตรวจและรายการดำเนินการรายคัน","MTD-793","in_progress"],["OH-03","P0","2027-01-07",6.0,"กบค. ดูรายละเอียดและเอกสารยานพาหนะในแผน Overhaul","MTD-711","in_progress"],["OH-04","P2",null,11.0,"กบค. แก้ไขแผน Overhaul หลังสร้าง Purchase Order","MTD-794","in_progress"],["OH-05","P2",null,9.0,"ระบบ ป้องกันการบันทึกซ้ำและการแก้ทับในงาน Overhaul","MTD-796","in_progress"],["OH-06","none",null,0.5,"หน่วยงานเจ้าของรถ ตอบนัด Overhaul ตามสิทธิ์ผู้รับนัด","MTD-863","Ready to test"],["OH-07","none",null,0.5,"ระบบ รับแจ้งเหตุผลปฏิเสธนัด Overhaul","MTD-863","Ready to test"],["OH-08","P2",null,4.5,"ระบบ ติดตามนัด Overhaul ที่ค้างตอบ","MTD-857","ไม่อยู่บนบอร์ด"],["OH-09","P2",null,7.0,"กบค. ยกเลิกนัด Overhaul ที่ส่งแล้ว","MTD-857","ไม่อยู่บนบอร์ด"],["OH-10","P3",null,0.5,"กบค. บันทึกผลประเมินก่อน Overhaul","MTD-793","in_progress"],["OH-11","P2",null,8,"กบค. ถอนคำขอลงนามและติดตามผู้ลงนาม Overhaul","MTD-858","in_progress"],["OH-12","P0","2027-01-05",11.0,"กบค. บันทึกรายการซ่อมยานพาหนะและเครื่องมือกล","MTD-91","done"],["OH-13","P1","2027-02-02",6.5,"ระบบ ตรวจสถานะใบจอง Overhaul ใน Smart Inventory","MTD-788","in_progress"],["OH-14","P1","2027-02-10",9.5,"กบค. แก้ไขหรือยกเลิกใบเบิก Overhaul หลังจอง","MTD-788","in_progress"],["OH-15","P0","2026-12-30",5.5,"กบค. ส่งยานพาหนะกลับไปซ่อมเมื่อไม่ผ่านตรวจความปลอดภัย","MTD-93","done"],["OH-16","P0","2027-01-14",14.0,"กบค. บันทึกผลตรวจและออกใบรับรองความปลอดภัย Overhaul","MTD-93","done"],["OH-17","P2",null,3.0,"ระบบ รับแจ้งเมื่อซ่อมเสร็จและตรวจความปลอดภัยผ่าน","MTD-857","ไม่อยู่บนบอร์ด"],["OH-18","P0","2026-12-30",2.5,"ระบบ รับแจ้งว่าส่งมอบยานพาหนะ Overhaul คืนแล้ว","MTD-863","Ready to test"],["OH-19","P0","2026-12-23",2.5,"กบค. กำหนดระยะรับประกันงาน Overhaul ตอนปิดงาน","MTD-791","Ready to test"],["OH-20","none",null,0.5,"ผู้อนุมัติปิดงาน ส่งกลับรายงานปิดงาน Overhaul เพื่อแก้ไข","MTD-792","in_progress"],["OH-21","P2",null,6.5,"กบค. ถอนคำขออนุมัติปิดงาน Overhaul","MTD-857","ไม่อยู่บนบอร์ด"],["OH-22","P2",null,14.0,"กบค. ยกเลิกงาน Overhaul รายคัน","",""],["OH-23","P2",null,11.0,"ระบบ ส่งต้นทุน Overhaul รายคันเข้า SAP","",""],["OH-24","P2",null,2.0,"ระบบ รับแจ้งเตือนประกัน Overhaul ใกล้หมดตามกำหนด","MTD-863","Ready to test"],["OH-25","P2",null,10.0,"หน่วยงานเจ้าของรถ เปิดงานเคลมประกัน Overhaul","",""],["OH-26","P0","2027-01-12",10.0,"กบค. ติดตามการใช้งานยานพาหนะหลัง Overhaul","",""],["OH-27","none",null,0.5,"ระบบ รับแจ้งให้ประเมินผู้รับจ้างเมื่อปิด Purchase Order","MTD-943","in_progress"],["OH-28","none",null,0.5,"ระบบ รับแจ้งให้ประเมินหลังปิดงาน Overhaul","MTD-942","in_progress"],["OH-29","P0","2027-01-05",7.0,"ระบบ ใช้งาน Overhaul ตามบทบาทและขอบเขตหน่วยงาน","MTD-92","done"],["OH-30","P2",null,7.5,"ระบบ ตรวจผลการส่งแจ้งเตือน Overhaul","MTD-863","Ready to test"],["OH-31","P2",null,7.0,"ระบบ จัดการผลอัปโหลดและไฟล์แนบที่ไม่ได้บันทึก","MTD-93","done"],["OH-32","P0","2027-01-05",5.0,"กบค. กรองแผนและยานพาหนะ Overhaul ตามข้อมูลทรัพย์สิน","MTD-265","done"],["OH-33","P2",null,6.0,"กบค. ส่งออกรายการ Overhaul เป็น PDF","MTD-17","done"],["OH-34","P1","2027-01-27",9.0,"กบค. พิมพ์รายงานและเอกสาร Overhaul ตามแบบ กฟภ.","",""],["OH-35","P2",null,6.5,"ระบบ ติดตาม Purchase Order ที่เลยกำหนด","MTD-446","in_progress"],["OH-36","P0","2026-12-29",2.5,"[Overhaul] กบค. เห็นวันที่หน่วยงานเลือกตอนตอบรับนัดเข้าอู่และนัดคืน","MTD-1246","todo"],["RP-01","P1","2027-03-10",5.5,"ผู้แจ้งซ่อม กรอกพิกัด เลขไมล์ และชั่วโมงเครื่องจักรในใบแจ้งซ่อม","MTD-1005","in_progress"],["RP-02","P1","2027-03-24",6.5,"ผู้แจ้งซ่อม แนบใบเสนอราคาในใบแจ้งซ่อม","",""],["RP-03","P2",null,6.5,"ผู้แจ้งซ่อม ตรวจใบแจ้งซ่อมที่ยังเปิดก่อนสร้างใบใหม่","",""],["RP-04","P1","2027-04-20",14.5,"ผู้แจ้งซ่อม เลือกเส้นทางซ่อมตามประเภทยานพาหนะ","",""],["RP-05","P1","2027-03-18",9.5,"ผู้แจ้งซ่อม ให้ผู้ดูแลยานพาหนะเห็นชอบและเปลี่ยนผู้อนุมัติงานซ่อม","MTD-1085","ไม่อยู่บนบอร์ด"],["RP-06","P1","2027-03-12",3.0,"ระบบ ตรวจผลค้นผู้อนุมัติจาก HR และ UserHub","MTD-1014","in_progress"],["RP-07","P1","2027-03-18",7.5,"หัวหน้าหน่วยงานต้นทาง พิจารณาใบแจ้งซ่อมในคิวหัวหน้าหน่วยงานต้นทาง","MTD-565","ไม่อยู่บนบอร์ด"],["RP-08","P1","2027-03-25",10.0,"ผู้แจ้งซ่อม แก้และส่งใบแจ้งซ่อมที่ถูกตีกลับอีกครั้ง","",""],["RP-09","P0","2027-01-15",11.0,"กรย. (ผยค.) พิจารณาทางเลือกส่งซ่อมของ กรย.","MTD-1256","in_progress"],["RP-10","P1","2027-03-17",5.5,"กบค. ตีกลับใบแจ้งซ่อมจากขั้น กบค.","",""],["RP-11","P2",null,6.5,"หัวหน้า กบค. ส่งคืนใบแจ้งซ่อมจากขั้นหัวหน้า กบค.","",""],["RP-12","P1","2027-03-22",5.5,"กบค. ค้นอู่และระบุราคาประเมินตอนรับเรื่องซ่อม","MTD-28","done"],["RP-13","P0","2027-01-15",12.5,"หน่วยงานต้นทาง บันทึกผลและปิดงานที่ซ่อมเอง","MTD-1260","in_progress"],["RP-14","P1","2027-04-20",19.0,"กบค. ติดตามงานซ่อมที่ส่งอู่ภายนอก","MTD-28","done"],["RP-15","P1","2027-04-01",9.5,"กบค. ส่งใบจองอะไหล่งานซ่อมเข้า Smart Inventory","MTD-788","in_progress"],["RP-16","P2",null,5.5,"ผู้แจ้งซ่อม เช็กยอดอะไหล่ก่อนเลือกใช้ในงานซ่อม","MTD-788","in_progress"],["RP-17","P1","2027-03-23",11.5,"หน่วยงานต้นทาง ตอบรับหรือปฏิเสธนัดซ่อมจากกล่องงานต้นทาง","MTD-863","Ready to test"],["RP-18","P1","2027-03-29",11.5,"กบค. ส่งและลงนามใบตรวจยานพาหนะงานซ่อม","MTD-858","in_progress"],["RP-19","P1","2027-04-12",10.0,"ช่าง กบค. แจ้งอาการเสียเพิ่มเติมและขอเบิกอะไหล่เพิ่ม","",""],["RP-20","P2",null,6.5,"ช่าง กบค. แก้ไขบันทึกความคืบหน้างานซ่อม","MTD-91","done"],["RP-21","P1","2027-03-30",8.0,"หน่วยงานต้นทาง ขอนัดรับยานพาหนะคืนใหม่หลังซ่อม","",""],["RP-22","P1","2027-03-29",10.5,"กบค. บันทึกค่าใช้จ่ายและช่วงเวลางานซ่อม","MTD-791","Ready to test"],["RP-23","P2",null,7.5,"กบค. คืนอะไหล่งานซ่อมเข้าคลังสำรอง","MTD-909",""],["RP-24","P1","2027-04-02",12.5,"กบค. ส่งและพิจารณาอนุมัติปิดงานซ่อม","MTD-1085","ไม่อยู่บนบอร์ด"],["RP-25","P1","2027-03-26",4.0,"ระบบ ตรวจวันปิดงานซ่อมและวันอนุมัติปิดงาน","",""],["RP-26","P2",null,14.0,"ผู้แจ้งซ่อม ยกเลิกใบงานซ่อมพร้อมเหตุผล","",""],["RP-27","none",null,0.5,"กบค. ประเมินอู่หลังปิดงานซ่อม","MTD-941","in_progress"],["RP-28","P1","2027-04-05",6.5,"กบค. กำหนดประกันงานซ่อมและรับแจ้งก่อนหมดประกัน","MTD-791","Ready to test"],["RP-29","P2",null,10.0,"ผู้แจ้งซ่อม แจ้งซ่อมเป็นงานเคลมเมื่อยังอยู่ในประกัน","",""],["RP-30","P1","2027-04-09",8.5,"กบค. ดูคะแนนอู่และเปิดเส้นทางนำทาง","MTD-28","done"],["RP-31","P2",null,4.0,"กบค. ตรวจประวัติคลังสำรองที่อ้างอิงงานซ่อม","MTD-827","todo"],["RP-32","P1","2027-03-11",5.0,"ระบบ ดำเนินงานซ่อมตามสิทธิ์และสถานะ","MTD-565","ไม่อยู่บนบอร์ด"],["RP-33","P2",null,10.5,"ระบบ ป้องกันการเปลี่ยนสถานะและบันทึกงานซ่อมทับกัน","",""],["RP-34","P1","2027-03-18",11.0,"ระบบ รับแจ้งเตือนเมื่อมีงานซ่อมส่งต่อ","MTD-863","Ready to test"],["RP-35","P2",null,7.0,"ระบบ รับแจ้งเตือนงานซ่อมทาง SMS และ Push","MTD-857","ไม่อยู่บนบอร์ด"],["RP-36","P2",null,10.5,"ระบบ ติดตามงานซ่อมค้างและเปลี่ยนผู้อนุมัติ","",""],["RP-37","P0","2027-01-15",5.0,"ระบบ ตรวจคำเตือนค่าซ่อมเกิน 30% ของมูลค่าทรัพย์สิน","MTD-1252","in_progress"],["RP-38","P2",null,13.0,"ผู้อนุมัติ เสนอให้ยานพาหนะเข้าแผน Overhaul หรือจำหน่าย","",""],["RP-39","P2",null,6.0,"ระบบ ตรวจงานยานพาหนะที่อาจชนกันก่อนแจ้งซ่อม","MTD-1035","in_progress"],["RP-40","P0","2027-01-15",8.0,"ผู้ใช้งาน กรองและส่งออกรายการแจ้งซ่อม","MTD-1254","in_progress"],["RP-41","P0","2027-01-15",12.5,"ผู้บริหาร ดูภาพรวมงานซ่อมยานพาหนะติดตั้งเครื่องมือกล","MTD-1254","in_progress"],["RP-42","P1","2027-04-09",7.5,"กบค. ออก PDF แบบฟอร์มงานซ่อมตามแบบ กฟภ.","",""],["RP-43","P2",null,11.0,"ระบบ ส่งต้นทุนงานซ่อมเข้า SAP ตามศูนย์ต้นทุน","",""],["MT-01","P1","2027-03-04",18.0,"หน่วยงานพื้นที่ยืนยันรถก่อนถึงรอบบำรุงรักษา","",""],["MT-02","P1","2027-03-02",13.0,"กบค. วางแผนบำรุงรักษาล่วงหน้า 2 ปี","",""],["MT-03","P1","2027-02-23",12.0,"ผู้ดูแลระบบกำหนดรายการตรวจตามประเภทยานพาหนะ","",""],["MT-04","P1","2027-02-02",5.0,"กบค. ดูประวัติซ่อมบำรุงของรถขณะวางแผน","MTD-246","ไม่อยู่บนบอร์ด"],["MT-05","none",null,0.5,"ผู้สร้างแผนเลือกผู้อนุมัติแผนบำรุงรักษา","MTD-1085","ไม่อยู่บนบอร์ด"],["MT-06","P0","2027-01-12",6.5,"ผู้สร้างแผนจัดการเมื่อดึงสายอนุมัติไม่ได้","MTD-1014","in_progress"],["MT-07","P1","2027-02-10",8.0,"ผู้สร้างแผนส่งอนุมัติใหม่หลังแก้แผน","MTD-1007","ไม่อยู่บนบอร์ด"],["MT-08","P1","2027-02-23",8.0,"กบค. ตรวจสถานะการส่งยอดอะไหล่ตามแผน","MTD-929","in_progress"],["MT-09","P2",null,8.0,"ผู้สร้างแผนติดตามการยกเลิกหรือคืนยอดอะไหล่","MTD-929","in_progress"],["MT-10","P2",null,10.5,"ผู้อนุมัติรับการเตือนแผนค้างและมอบหมายผู้อนุมัติแทน","MTD-1085","ไม่อยู่บนบอร์ด"],["MT-11","P0","2027-01-12",2.5,"ผู้อนุมัติรับแจ้งเตือนเมื่อมีแผนเดินทางรออนุมัติ","MTD-231","in_progress"],["MT-12","P0","2027-01-14",2.5,"ผู้สร้างแผนรับแจ้งผลพิจารณาแผนเดินทาง","MTD-231","in_progress"],["MT-13","none",null,0.5,"ผู้รับจ้างรับแจ้งนัดบำรุงรักษา","MTD-233","Ready for test (UAT)"],["MT-14","P2",null,12.0,"ผู้สร้างแผนยกเลิกแผนเดินทางที่อนุมัติแล้ว","MTD-1010","ไม่อยู่บนบอร์ด"],["MT-15","none",null,0.5,"ผู้สร้างแผนส่งอนุมัติใหม่หลังแก้นัดบำรุงรักษา","MTD-1010","ไม่อยู่บนบอร์ด"],["MT-16","P1","2027-02-16",7.0,"ผู้อนุมัติติดตามการจองอะไหล่ของแผนเดินทาง","MTD-939","in_progress"],["MT-17","P2",null,5.0,"ผู้สร้างแผนเปรียบเทียบยอดตามแผน ยอดคลัง และยอดเบิกจริง","MTD-932","in_progress"],["MT-41","P2",null,7.0,"ผู้สร้างแผนตรวจงานที่ทับช่วงของยานพาหนะ","MTD-1035","in_progress"],["MT-18","P1","2027-02-03",4.0,"ช่างแนบภาพก่อนและหลังบำรุงรักษา","MTD-237","in_progress"],["MT-19","P1","2027-02-01",5.0,"ช่างบันทึกเลขไมล์และชั่วโมงสะสมของเครื่องจักร","MTD-237","in_progress"],["MT-20","P1","2027-02-15",6.0,"ช่างส่งอาการชำรุดจากงานบำรุงรักษาไปแจ้งซ่อม","",""],["MT-21","P1","2027-02-25",11.5,"ผู้ดำเนินการขอแก้ไขหรือยกเลิกบันทึกหลังปิดงาน","MTD-237","in_progress"],["MT-22","P1","2027-02-24",10.5,"ผู้ดำเนินการคืนอะไหล่หลังกลับจากบำรุงรักษา","MTD-909",""],["MT-23","P1","2027-01-22",2.5,"ผู้ลงนามรับคำขอลงนามงานบำรุงรักษา","MTD-237","in_progress"],["MT-24","P2",null,7.0,"ผู้ส่งจัดการคำขอลงนามที่ค้างหรือถูกปฏิเสธ","MTD-237","in_progress"],["MT-25","P1","2027-01-26",2.5,"ผู้ตรวจรับรับแจ้งเมื่อผู้รับจ้างส่งงานให้ตรวจ","MTD-240","in_progress"],["MT-26","P1","2027-01-27",2.5,"ผู้รับจ้างรับแจ้งเหตุผลเมื่องานถูกส่งกลับ","MTD-275","in_progress"],["MT-27","P2",null,11.0,"ผู้ดูแลรถติดตามงานต่อเมื่อผลน้ำมันไม่ผ่าน","MTD-241","in_progress"],["MT-28","P2",null,3.0,"ผู้ดูแลรถรับการเตือนผลที่ยังไม่ได้รับทราบ","MTD-242","in_progress"],["MT-29","none",null,0.5,"หน่วยงานเจ้าของรถประเมินคุณภาพงานบำรุงรักษา","MTD-944","in_progress"],["MT-30","none",null,0.5,"หน่วยงานเจ้าของแผนประเมินผู้รับจ้างบำรุงรักษา","MTD-945","in_progress"],["MT-31","P2",null,7.5,"ช่างนำผล ปจ.2 จากงานบำรุงรักษาเข้าทะเบียน","MTD-624","in_progress"],["MT-32","P2",null,5.0,"ช่างกู้การอัปโหลดไฟล์แนบงานบำรุงรักษา","MTD-1011","in_progress"],["MT-33","P1","2027-02-17",11.0,"ผู้บังคับบัญชาตรวจผลบำรุงรักษารายแผน","MTD-229","in_progress"],["MT-34","P1","2027-02-11",8.0,"กบค. พิมพ์รายงานผลบำรุงรักษาตามแบบ กฟภ.","MTD-238","in_progress"],["MT-35","P1","2027-02-23",10.0,"ผู้บริหารติดตามความคืบหน้าและรอบบำรุงรักษา","MTD-244","ไม่อยู่บนบอร์ด"],["MT-36","P1","2027-02-03",4.5,"กบค. กรองยานพาหนะในรายการแผนบำรุงรักษา","MTD-867","in_progress"],["MT-37","P1","2027-02-12",5.5,"ผู้ดูแลรถรับการเตือนใกล้ถึงหรือเลยรอบบำรุงรักษา","MTD-246","ไม่อยู่บนบอร์ด"],["MT-38","P1","2027-03-04",15.0,"หน่วยงานเจ้าของรถติดตามรอบบำรุงรักษารถเช่าและรถซื้อทั่วไป","",""],["MT-39","P1","2027-03-08",6.5,"ผู้เกี่ยวข้องรับแจ้งเตือนผ่านช่องทางที่ กฟภ. กำหนด","MTD-857","ไม่อยู่บนบอร์ด"],["MT-40","P2",null,7.0,"ตรวจสอบผลส่งแจ้งเตือนเพื่อกู้รายการที่ส่งไม่ถึง","MTD-863","Ready to test"],["SI-01","none",null,0.5,"หัวหน้า กบค. รับแจ้งคำขออนุมัติแผน ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-02","none",null,0.5,"ผู้สร้างแผนรับแจ้งผลอนุมัติ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-03","none",null,0.5,"ผู้สร้างแผนเลือกผู้อนุมัติแผนตรวจ ปจ.2","MTD-1086","ไม่อยู่บนบอร์ด"],["SI-04","P2",null,7.5,"กรย. เขตส่งแผน ปจ.2 ให้ผู้อนุมัติตามสิทธิ์","MTD-617","in_progress"],["SI-05","none",null,0.5,"ผู้รับจ้างเข้าสู่ระบบเพื่อทำงานตามสัญญา","MTD-830","in_progress"],["SI-06","none",null,0.5,"ผู้รับจ้างรับแจ้งเมื่อได้รับหรือถูกเปลี่ยนจากแผน ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-07","P2",null,4.0,"ผู้รับจ้างตรวจสถานะการเข้าถึงรายการแผน ปจ.2","MTD-622","in_progress"],["SI-08","none",null,0.5,"ผู้สร้างแผนรับแจ้งให้ตรวจแผนเดินทาง ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-09","P2",null,8.5,"หน่วยงานส่งแผนเดินทาง ปจ.2 กลับให้ผู้รับจ้างแก้ไข","MTD-619","in_progress"],["SI-10","none",null,0.5,"หัวหน้าและผู้สร้างแผนรับแจ้งผลพิจารณาแผนเดินทาง ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-11","none",null,0.5,"ผู้รับจ้างรับแจ้งให้เริ่มบันทึกผลตรวจ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-12","none",null,0.5,"ผู้ดูแลรถรับแจ้งเมื่อข้อมูลนัดตรวจ ปจ.2 เปลี่ยน","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-13","none",null,0.5,"ผู้เกี่ยวข้องรับแจ้งยกเลิกนัดตรวจ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-14","none",null,0.5,"ผู้สร้างแผนรับแจ้งเมื่อผลตรวจ ปจ.2 รอพิจารณา","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-15","none",null,0.5,"ผู้รับจ้างรับแจ้งเมื่อผลตรวจ ปจ.2 ถูกส่งกลับ","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-16","P2",null,13.5,"ผู้ดูแลรถติดตามผล ปจ.2 ไม่ผ่านจนตรวจซ้ำ","MTD-625","in_progress"],["SI-17","P2",null,5.0,"ผู้รับจ้างกู้การอัปโหลดเอกสารผลตรวจ ปจ.2","MTD-1001","in_progress"],["SI-18","P1","2027-02-19",9.5,"กบค. ส่งออกรายงานและทะเบียน ปจ.2 ตามแบบ กฟภ.","MTD-621","in_progress"],["SI-19","P1","2027-02-12",5.0,"กบค. รับการเตือนเครื่องมือกลใกล้ครบกำหนดตรวจ ปจ.2","MTD-624","in_progress"],["SI-20","P2",null,9.0,"หัวหน้าและผู้ดูแลรถเข้าถึงงาน ปจ.2 ตามบทบาท","MTD-625","in_progress"],["SI-21","P2",null,5.5,"กบค. นำผลตรวจจาก Overhaul เข้าทะเบียน ปจ.2","MTD-624","in_progress"],["SI-22","none",null,0.5,"หน่วยงานเจ้าของแผนประเมินผู้รับจ้างตรวจ ปจ.2","MTD-946","in_progress"],["SI-23","none",null,0.5,"ผู้ดูแลรถดูผลตรวจ ปจ.2 ล่าสุดรายเครื่อง","MTD-626","ไม่อยู่บนบอร์ด"],["SI-24","P2",null,9.0,"ผู้สร้างแผนปิดแผน ปจ.2 เมื่อมีรถที่ตรวจไม่ได้","MTD-616","in_progress"],["JO-01","P0","2026-12-15",0,"ขอความเห็นชอบก่อนเริ่มดำเนินการ","",""],["JO-02","P0","2026-12-15",0,"ตรวจส่วนของบริษัทในใบสั่งงาน","",""],["JO-03","P0","2026-12-15",0,"ใช้วันเริ่มและวันสิ้นสุดตามที่อนุมัติ","",""],["JO-04","P0","2027-01-25",0,"จัดรอบทำงานร่วมแบบ Hybrid Co-delivery","",""],["JO-05","P0","2027-01-05",1.0,"เก็บความต้องการและผังกระบวนงาน","",""],["JO-06","P0","2027-01-04",0.5,"ทบทวน UI และบันทึก Design System กับ Component ที่ใช้","",""],["JO-07","P0","2027-01-22",0.5,"ทบทวน ER Diagram และ Data Dictionary ร่วมกับทีม กฟภ.","",""],["JO-08","P0","2027-01-05",0.5,"ทีมพัฒนาตรวจรุ่น Go ของระบบ","",""],["JO-09","P0","2027-01-05",0.5,"ทีมดูแลระบบตรวจรุ่นฐานข้อมูล PostgreSQL","",""],["JO-10","P1","2027-02-01",9.5,"ทีมพัฒนาย้ายข้อมูลจากระบบเดิมเข้าฐานข้อมูล VMS Plus","",""],["JO-11","P0","2027-01-05",1.0,"ผู้ใช้จัดเก็บไฟล์สื่อผ่าน Object Storage ของ กฟภ.","",""],["JO-12","P1","2027-02-09",7.0,"ผู้ใช้ติดตั้งและใช้งาน VMS Plus แบบ PWA","",""],["JO-13","P0","2027-01-14",3.0,"ทีมพัฒนาประเมินการเก็บข้อมูลออฟไลน์ใน PWA","",""],["JO-14","P1","2027-02-02",11.5,"ผู้เกี่ยวข้องรับแจ้งเตือนจากกระบวนงานตามจุดที่ กฟภ. กำหนด","",""],["JO-15","P1","2027-01-27",6.5,"เจ้าหน้าที่ทะเบียนเพิ่มและแก้เครื่องมือกลที่ติดตั้งกับยานพาหนะ","",""],["JO-16","P1","2027-02-09",5.0,"เจ้าหน้าที่ทะเบียนดูข้อมูลยานพาหนะที่ติดตั้งเครื่องมือกล","",""],["JO-17","P1","2027-02-12",4.5,"เจ้าหน้าที่ทะเบียนบันทึกข้อมูลประจำเครื่องมือกล","",""],["JO-18","P1","2027-03-03",4.0,"เจ้าหน้าที่ทะเบียนบันทึกข้อมูลทางเทคนิคของเครื่องมือกล","",""],["JO-19","P1","2027-03-03",4.5,"เจ้าหน้าที่ทะเบียนแนบภาพและเอกสารของเครื่องมือกล","",""],["JO-20","P1","2027-03-08",5.5,"เจ้าหน้าที่ทะเบียนบันทึกชั่วโมงแยกตามมิเตอร์เครื่องมือกล","",""],["JO-21","P1","2027-02-01",3.5,"เจ้าหน้าที่ทะเบียนผูกเครื่องมือกลหลายรายการกับยานพาหนะคันเดียว","",""],["JO-22","P1","2027-02-08",4.0,"เจ้าหน้าที่ทะเบียนกำหนดรหัสทรัพย์สินและรหัสย่อยรายเครื่องมือกล","",""],["JO-23","P1","2027-03-16",7.0,"กบค. กำหนดเกณฑ์วาระบำรุงรักษาตัวรถและเครื่องมือกล","",""],["JO-24","P1","2027-03-11",9.5,"เจ้าหน้าที่ทะเบียนนำเข้าทะเบียนเครื่องมือกลจำนวนมาก","",""],["JO-25","P1","2027-03-15",7.0,"ผู้ดูแลยานพาหนะดูภาพรวมยานพาหนะที่ติดตั้งเครื่องมือกล","",""],["JO-26","P1","2027-03-08",5.0,"เจ้าหน้าที่ทะเบียนค้นหายานพาหนะตามข้อมูลรถและเครื่องมือกล","",""],["JO-27","P1","2027-03-11",5.5,"เจ้าหน้าที่ทะเบียนส่งออกข้อมูลยานพาหนะและเครื่องมือกล","",""],["JO-28","P1","2027-01-12",0.5,"ผู้แจ้งซ่อมดูอะไหล่แนะนำตามอาการชำรุด","",""],["JO-29","P1","2027-04-19",5.5,"เจ้าหน้าที่งานซ่อมแก้ไขเบอร์ติดต่อผู้มีอำนาจอนุมัติ","",""],["JO-30","P1","2027-04-19",4.5,"ช่างซ่อมแนบภาพหรือเอกสารประกอบระหว่างซ่อม","",""],["JO-31","P1","2027-02-05",3.5,"กบค. วางรอบบำรุงรักษาเครื่องมือกลสำหรับทำเองหรือจ้าง","",""],["JO-32","P0","2027-01-11",0.5,"กบค. จัดการยานพาหนะในรอบบำรุงรักษา","",""],["JO-33","P0","2027-01-11",0.5,"กบค. เปิดรายละเอียดยานพาหนะในแผนบำรุงรักษา","",""],["JO-34","P1","2027-02-09",3.5,"กบค. กำหนดรายการบำรุงรักษารายยานพาหนะ","",""],["JO-35","P0","2027-01-12",0.5,"กบค. กำหนดอะไหล่รายยานพาหนะตามรอบบำรุงรักษา","",""],["JO-36","P0","2027-01-12",0.5,"ช่างบันทึกงานบำรุงรักษาและค่าใช้จ่ายรายยานพาหนะ","",""],["JO-37","P1","2027-02-01",4.0,"ช่างบันทึกผลตรวจฉนวนน้ำมันไฮดรอลิกและคำแนะนำ","",""],["JO-38","P1","2027-02-04",4.0,"ผู้เกี่ยวข้องรับแจ้งเตือนและยืนยันผลบำรุงรักษา","",""],["JO-39","P0","2027-01-08",5.0,"กบค. ยกเลิกแผน Overhaul ตามเงื่อนไขของแผน","",""],["JO-40","P0","2027-01-06",4.0,"กบค. เปิดประวัติซ่อมบำรุงขณะวางแผน Overhaul","",""],["JO-41","P0","2027-01-08",4.0,"กบค. แนบและเปิดภาพก่อนและหลัง Overhaul","",""],["JO-42","P0","2027-01-08",4.5,"กบค. เปรียบเทียบค่า Overhaul กับราคายานพาหนะรายคัน","",""],["JO-43","P1","2027-02-04",4.5,"กบค. ดูภาพรวม Overhaul ที่แยกยานพาหนะและเครื่องมือกล","",""],["JO-44","P0","2027-01-07",0.5,"ผู้ดูแลทะเบียนสร้าง แก้ไข และดูอู่หรือศูนย์บริการ","",""],["JO-45","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกชื่ออู่หรือศูนย์บริการ","",""],["JO-46","P0","2027-01-11",3.5,"ผู้ดูแลทะเบียนระบุประเภทหรือยี่ห้อเครื่องมือกลที่อู่รับซ่อม","",""],["JO-47","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกที่ตั้งและรหัสไปรษณีย์ของอู่","",""],["JO-48","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกเบอร์โทรศัพท์หลักของอู่","",""],["JO-49","P1","2027-02-16",8.0,"ผู้ดูแลจัดชุดรายงาน แบบฟอร์ม และเอกสารตามแบบ กฟภ.","",""],["JO-50","P1","2027-03-11",7.0,"ผู้ใช้แลกเปลี่ยนข้อมูลธุรกิจระหว่าง VMS Plus กับ PEA Life","",""],["JO-51","P1","2027-03-10",5.5,"ทีมเชื่อมต่อระบบ VMS Plus กับระบบงานที่ กฟภ. ระบุ","",""],["JO-52","P0","2027-01-07",1.0,"พนักงานและลูกจ้าง กฟภ. เข้าระบบผ่าน PEA SSO","",""],["JO-53","P0","2027-01-14",5.5,"พนักงานและลูกจ้าง กฟภ. ยืนยันตัวตนด้วย ThaID","",""],["JO-54","P0","2027-01-27",1.5,"จัดชุดแอปพร้อมใช้งานและ Source Code","",""],["JO-55","P0","2027-01-27",2.0,"จัดอบรมนักพัฒนาและถ่ายทอด Source Code","",""],["JO-56","P0","2027-01-15",1.5,"จัดทะเบียนชุดเอกสารออกแบบและพัฒนา พร้อมไฟล์ต้นฉบับและ PDF","",""],["JO-57","P0","2027-01-08",2.5,"ตรวจ Requirement Specification และลำดับพัฒนา","",""],["JO-58","P0","2027-01-12",1.5,"ตรวจ Business Flow ทุกกระบวนงาน","",""],["JO-59","P0","2027-01-18",4.0,"ตรวจ Figma Hi-Fi และรุ่นที่ส่งมอบ","",""],["JO-60","P0","2027-01-20",1.0,"ตรวจ ER Diagram","",""],["JO-61","P0","2027-01-21",1.0,"ตรวจ Data Dictionary","",""],["JO-62","P0","2026-12-16",0.5,"ตรวจแผนดำเนินงานและระยะเวลา JO1","",""],["JO-63","P0","2026-12-28",1.0,"ตรวจแผนทดสอบแอปพลิเคชัน","",""],["JO-64","P0","2027-01-19",1.0,"ตรวจ Deployment Plan และแผนเปิดใช้","",""],["JO-65","P0","2027-01-20",0.5,"ตรวจแผน Implementation รายฟังก์ชัน","",""],["JO-66","P0","2026-12-28",1.0,"ตรวจ Test Case Matrix","",""],["JO-67","P0","2026-12-17",0.5,"ตรวจสรุปบุคลากรและ Man-day","",""],["JO-68","P0","2027-01-19",1.0,"ตรวจเอกสาร System Architecture","",""],["JO-69","P0","2027-01-25",1.0,"ตรวจ API Specification","",""],["JO-70","P0","2027-01-27",1.0,"ตรวจรายงาน Functional Test","",""],["JO-71","P0","2027-01-19",1.0,"ตรวจรายงาน Unit Test","",""],["JO-72","P0","2027-01-28",1.0,"ตรวจรายงาน SIT","",""],["JO-73","P0","2027-01-28",1.0,"ตรวจรายงาน UAT","",""],["JO-74","P0","2027-01-20",1.0,"ตรวจ Installation Plan","",""],["JO-75","P0","2027-01-21",1.5,"ตรวจ Installation Manual","",""],["JO-76","P0","2027-01-21",1.0,"ส่งคู่มือหรือสไลด์ Knowledge Transfer และรายการติดตามหลังอบรม","",""],["JO-77","P0","2027-01-19",4.0,"ตรวจ User Manual แยกบทบาท","",""],["JO-78","P0","2027-01-25",1.0,"ตรวจ API Collection พร้อมตัวอย่าง","",""],["JO-79","P0","2027-01-18",0.5,"ตรวจ Server Environment Configuration เมื่ออยู่ในขอบเขต","",""],["JO-80","P0","2027-01-28",0.5,"ตรวจเอกสาร Warranty 365 วัน","",""],["JO-81","P0","2027-01-29",1.5,"แนบหลักฐาน STLC ตั้งแต่วิเคราะห์จนสรุปผล","",""],["JO-82","P0","2027-01-18",0.5,"ยืนยันการรัน Unit Test FE และ BE","",""],["JO-83","P0","2027-01-22",5.0,"ดำเนินการ SIT สำหรับจุดเชื่อม JO1","",""],["JO-84","P0","2027-01-27",7.0,"ดำเนินการ UAT ตามบทบาทผู้ใช้","",""],["JO-85","P0","2027-01-15",3.5,"ตรวจ Load Test และ Non-Functional Test ตามเกณฑ์ กฟภ.","",""],["JO-86","P1","2027-02-16",2.5,"ยืนยันขอบเขต PVT และจัดหลักฐานเมื่อ กฟภ. กำหนด","",""],["JO-87","P0","2027-01-26",2.0,"จัดสรุปการผ่านเกณฑ์ความมั่นคงปลอดภัย","",""],["JO-88","P0","2027-01-14",3.0,"ตรวจรายงาน Fortify SCA","",""],["JO-89","P0","2027-01-15",2.0,"ตรวจรายงาน Black Duck","",""],["JO-90","P0","2027-01-18",2.5,"ตรวจรายงาน Fortify WebInspect","",""],["TECH-01","P0","2026-12-29",12.0,"[ระบบกลาง] ระบบแจ้งเตือนกลาง — เก็บผลการส่งทุกครั้ง ส่งใหม่เมื่อล้ม ไม่แจ้งซ้ำ","",""],["TECH-02","P1","2027-02-05",5.0,"[ระบบกลาง] ตัวตั้งเวลาเตือนอัตโนมัติ — ครบกำหนดและงานค้าง","",""],["TECH-03","P1","2027-01-27",14.0,"[ระบบกลาง] ตามผลจอง/คืนอะไหล่กับ Smart Inventory ให้ยอดตรงกัน","",""],["TECH-04","P0","2026-12-25",8.0,"[ระบบกลาง] ตรวจสิทธิ์ที่ server — กดได้เฉพาะคนที่มีสิทธิ์ในขั้นนั้น","",""],["TECH-05","none",null,6.5,"[ระบบกลาง] สถานะการค้นสายอนุมัติ HR","",""],["TECH-06","P1","2027-02-17",6.5,"[ระบบกลาง] กันกดส่งซ้ำและกันสองคนแก้ข้อมูลทับกัน","",""],["TECH-07","P2",null,7.0,"[ระบบกลาง] เตือนเมื่อรถคันเดียวกันติดงานอื่นอยู่","",""],["TECH-08","P1","2027-03-22",6.5,"[ระบบกลาง] คำขอลงนามกลาง — ส่ง ถอน เปลี่ยนผู้ลงนาม ปิดลิงก์เก่า","",""],["TECH-09","P2",null,13.5,"[ระบบกลาง] ส่งต้นทุนงานเข้า SAP ไม่ลงบัญชีซ้ำ","",""],["TECH-10","P2",null,6.5,"[ระบบกลาง] เช็กประกันของรถ และเปิดงานเคลมจากงานเดิม","",""],["TECH-11","P0","2027-01-05",6.5,"[ระบบกลาง] ส่งผลตรวจความปลอดภัยเข้าทะเบียน ปจ.2 และเปิดงานซ่อมจากผลไม่ผ่าน","",""],["TECH-12","P0","2027-01-04",5.0,"[ระบบกลาง] แม่แบบเอกสาร PDF ตามแบบ กฟภ.","",""],["TECH-13","P2",null,9.5,"[ระบบกลาง] อัปโหลดไฟล์ไม่สำเร็จต้องรู้ และลบไฟล์ที่ค้าง","",""],["TECH-14","P1","2027-03-02",12.5,"[ระบบกลาง] แจ้งเตือนเพิ่มทาง SMS / Push / PEA Life / Work-D","",""],["RP-F1","P0","2027-01-15",null,"[Repair] ผู้ทดสอบเห็นเมนูแจ้งซ่อมบน UAT เพื่อทดสอบงานซ่อมตาม JO1 ก่อนส่งงาน","MTD-1248","in_progress"],["RP-F2","P0","2027-01-15",null,"[Repair] กบค./กรย. บันทึกค่าแรง ค่าเดินทาง ค่าที่พัก และค่าใช้จ่ายอื่นของงานซ่อมตอนปิดงาน","MTD-1249","in_progress"],["RP-F3","P0","2027-01-15",null,"[Repair] กบค. กำหนดระยะรับประกันงานซ่อมตอนปิดงาน และผู้ดูแลรถเห็นวันหมดประกัน","MTD-1250","in_progress"],["RP-F4","P0","2027-01-15",null,"[Repair] ผู้เกี่ยวข้องได้รับแจ้งเตือนในระบบเมื่องานซ่อมเปลี่ยนสถานะ","MTD-1251","in_progress"],["RP-F5","P0","2027-01-15",null,"[Repair] ผยค./กบค. เห็นอู่ที่ใกล้ตำแหน่งรถ และเปิดนำทางด้วย Google Maps","MTD-1253","in_progress"],["RP-F6","P0","2027-01-15",null,"[Repair] ผู้ส่งอู่ทุกหน่วยงานใช้ขั้นตอนส่งอู่เดียวกัน: เลือกอู่ ใบเสนอราคา อนุมัติจ้าง นำรถเข้าอู่ ตรวจรับ ปิดงาน","MTD-1255","in_progress"],["RP-F7","P0","2027-01-15",null,"[Repair] กรย. เลือกส่งอู่ แล้วดำเนินการส่งอู่เองจนปิดงาน","MTD-1257","in_progress"],["RP-F8","P0","2027-01-15",null,"[Repair] กรย. รับไปซ่อมเองจนปิดงาน","MTD-1258","in_progress"],["RP-F9","P0","2027-01-15",null,"[Repair] กบค. เลือกจ้างอู่ภายนอก แล้วดำเนินการส่งอู่จนปิดงาน","MTD-1259","in_progress"]].filter(o=>!(o[0].startsWith('OH')&&o[5]));
  const rcg=o=>{const t=o[1],e=o[2];if((t!=='P0'&&t!=='P1')||!e)return 'later';if(o[0].startsWith('JO')&&e<='2027-01-15')return 'rc.3';return e<='2027-01-15'?'rc.2':e<='2027-01-29'?'rc.3':e<='2027-02-15'?'over':'later'};
  const items=[],JOA=[];
  G.forEach(o=>{const a=o[0].split('-')[0],d=a==='SI'?'MT':a;if(SMDC.some(x=>x[0]===d))items.push({key:o[0]||o[5],dom:d,o:o,rc0:rcg(o)});else if(a==='JO')JOA.push({key:o[0],o:o,rc0:rcg(o)})});
  const SM2={doing:'in_progress',deploy:'Ready to test',todo:'todo',proto:'todo',nocard:'',back:'todo',pending:'todo'},TR={D1:'P0',D2:'P1',D3:'P2',D4:'P2',W:'–'};
  const conv=i=>[i.flo?'':i.id,TR[i.dl]||'–',i.due||null,null,i.title,i.flo||'',SM2[i.k]||'todo'];
  const addE=(a,d)=>a.filter(i=>i.k!=='done'&&i.src!=='gap').forEach(i=>{const r=rcOf(i)[0],rr=r==='wait'?'later':r;{const o=conv(i);items.push({key:o[0]||o[5],dom:d,o:o,rc0:rr})}});
  addE(all,'OH');addE(OTI,'SF');
  return {items:items,JOA:JOA};
}
window.__smExport=()=>({items:smBuild().items.map(x=>({key:x.key,dom:x.dom,code:x.o[0],tier:x.o[1],due:x.o[2],md:x.o[3],title:x.o[4],flo:x.o[5],st:x.o[6],rc0:x.rc0})),dom:SMDC,def:SMDEF,nick:NICK});
function smEff(x,ids){const p=PLAN[x.key]||{},o=x.o,flo=p.flo||o[5],ok=r=>r&&(ids||[]).indexOf(r)>=0;return {rc:ok(p.rc)?p.rc:ok(x.rc0)?x.rc0:'later',md:p.md!=null?p.md:o[3],who:p.who||'',cut:p.cut||'',flo:flo,linked:!!(p.flo&&!o[5]),mv:ok(p.rc)&&p.rc!==x.rc0}}
function smHtml(){
  const B=smBuild(),cf=smCfg(),perDay=cf.n*cf.e/100,RW=smRows(),ids=RW.map(r=>r.id);
  const stOf=(o,flo)=>!flo?['ยังไม่มีการ์ด','#fff','#B42318']:o[6]==='done'?['Done','#D1FADF','#067647']:/Ready|Testing/i.test(o[6])?['Testing','#D1E9FF','#175CD3']:o[6]==='in_progress'?['In progress','#FEF0C7','#B54708']:['To do','#F2F4F7','#475467'];
  const bg=(o,flo)=>!flo?'#fff':o[6]==='done'?'#D1FADF':/Ready|Testing/i.test(o[6])?'#E8F3FF':o[6]==='in_progress'?'#FFF6D6':'#F2F4F7';
  let E=B.items.map(x=>Object.assign({x:x},smEff(x,ids)));const CUT=E.filter(e=>e.cut);E=E.filter(e=>!e.cut);const J=B.JOA.map(x=>Object.assign({x:x},smEff(x,ids)));
  const inRc=r=>E.filter(e=>e.rc===r),sum=a=>a.reduce((s,e)=>s+smMd(e.md),0),unest=a=>a.filter(e=>e.md==null).length;
  const jsum=r=>J.filter(e=>e.rc===r).reduce((s,e)=>s+smMd(e.md),0),tot=r=>sum(inRc(r))+jsum(r);
  const nick=l=>NICK[l]||l,whoKeys=Object.keys(NICK);
  const dated=r=>r.s&&r.e&&r.e>=r.s,wd=r=>dated(r)?smWd(r.s,r.e):0,cap=r=>dated(r)?wd(r)*perDay:null;
  const st=(m,c)=>m<=c?['ok','#067647']:m<=c*1.15?['tight','#B54708']:['over','#B42318'];
  const days=m=>Math.ceil(m/perDay),lab=r=>r.name+(dated(r)?' ('+fs(r.s)+'–'+fs(r.e)+')':'');
  const D0=RW.filter(dated).map(r=>r.s).sort()[0]||'2027-01-04',fin=m=>m>0?endAfter(D0,m/perDay):D0;
  const sline=r=>{const m=tot(r.id),c=cap(r),s=st(m,c);return '<tr><th scope="row" style="text-align:left">'+esc(lab(r))+' อย่างเดียว</th><td class="n"><b>'+Math.round(m)+'</b> MD</td><td class="n">'+Math.round(c)+' MD</td><td class="n">'+days(m)+' วันทำการ</td><td class="n">'+(m>0?fs(fin(m)):'–')+'</td><td>'+(s[0]==='ok'?'<span style="color:#067647">✓ ทัน (เหลือ '+Math.round(c-m)+' MD)</span>':'<b style="color:'+s[1]+'">✗ ล้น '+Math.round(m-c)+' MD ≈ ต้องเพิ่ม '+Math.ceil((m-c)/perDay)+' วันทำการ</b>')+'</td></tr>'};
  const cum=(l,m,dl,dn)=>{const f=fin(m),ok=f<=dl;return '<tr><th scope="row" style="text-align:left">'+esc(l)+'</th><td class="n"><b>'+Math.round(m)+'</b> MD</td><td class="n">–</td><td class="n">'+days(m)+' วันทำการ</td><td class="n">'+fs(f)+'</td><td>'+(ok?'<span style="color:#067647">✓ ทันก่อน '+esc(dn)+'</span>':'<b style="color:#B42318">✗ เลย '+esc(dn)+' ไป '+smWd(add(dl,1),f)+' วันทำการ</b>')+'</td></tr>'};
  const DR=RW.filter(r=>dated(r)&&!r.fixed),NR=RW.filter(r=>!dated(r)&&!r.fixed);
  let run=0,rows='';DR.forEach((r,i)=>{rows+=sline(r);run+=tot(r.id);if(i>0)rows+=cum('รวมถึง '+r.name,run,r.e,r.name+' '+fs(r.e))});
  const nm=NR.reduce((s,r)=>s+tot(r.id),0);if(NR.length&&nm)rows+=cum('รวมแถวที่ไม่มีวันที่ ('+NR.map(r=>r.name).join(', ')+') ด้วย',run+nm,'2027-02-05','code freeze 5 ก.พ.');
  const unAll=unest(E.filter(e=>e.rc!=='later'));
  const pr=whoKeys.filter(k=>E.some(e=>e.who===k)||J.some(e=>e.who===k)),EJ=E.concat(J),per=(k,r)=>EJ.filter(e=>e.who===k&&e.rc===r).reduce((s,e)=>s+smMd(e.md),0),unas=r=>EJ.filter(e=>!e.who&&e.rc===r).reduce((s,e)=>s+smMd(e.md),0);
  const PR=RW.filter(r=>!r.fixed);
  const ptab=pr.length?'<table class="qs-tb" style="margin-top:8px"><thead><tr><th scope="col" style="text-align:left">ใคร (MD ต่อคน)</th>'+PR.map(r=>'<th scope="col">'+esc(r.name)+(dated(r)?' (ความจุ '+Math.round(wd(r)*cf.e/10)/10+')':'')+'</th>').join('')+'</tr></thead><tbody>'+pr.map(k=>'<tr><th scope="row" style="text-align:left">'+esc(nick(k))+'</th>'+PR.map(r=>{const m=per(k,r.id),c=dated(r)?wd(r)*cf.e/100:null,bad=c!=null&&m>c;return '<td class="n"'+(bad?' style="color:#B42318;font-weight:700"':'')+'>'+(m?Math.round(m*10)/10+(bad?' ⚠ ล้น':''):'–')+'</td>'}).join('')+'</tr>').join('')+'<tr><th scope="row" style="text-align:left">ยังไม่มอบหมาย</th>'+PR.map(r=>'<td class="n">'+(unas(r.id)?Math.round(unas(r.id)*10)/10:'–')+'</td>').join('')+'</tr></tbody></table>':'<p class="qs-note">ยังไม่มีใครถูกมอบหมาย — เลือกชื่อในโน้ตแล้วจะเห็นภาระรายคนตรงนี้</p>';
  const rowEd='<details class="qs-note" style="background:#fff;border:1px solid #EAECF0;border-radius:10px;padding:8px 12px"><summary style="cursor:pointer;font-weight:600">⚙ จัดแถว rc เอง (ชื่อ · วันเริ่ม · วันจบ · เพิ่ม/ลบ)</summary><div style="display:grid;gap:6px;margin-top:8px">'
   +RW.filter(r=>!r.fixed).map((r,i)=>'<div class="sm-re" data-i="'+i+'"><input data-r="name" value="'+esc(r.name)+'" aria-label="ชื่อแถว"> <label>เริ่ม <input type="date" data-r="s" value="'+esc(r.s||'')+'"></label> <label>จบ <input type="date" data-r="e" value="'+esc(r.e||'')+'"></label> <span class="muted">'+(dated(r)?smWd(r.s,r.e)+' วันทำการ · ความจุ '+Math.round(cap(r))+' MD':'ไม่ใส่วัน = ไม่คิดความจุ')+'</span> <button type="button" class="sm-bt" data-sm="rdel">ลบแถว</button></div>').join('')
   +'</div><p style="margin-top:8px"><button type="button" class="sm-bt" data-sm="radd">＋ เพิ่มแถว</button> <button type="button" class="sm-bt" data-sm="rreset">คืนค่าเริ่มต้น (rc.2 / rc.3 / เกิน freeze)</button> <span class="muted">ลบแถว → โน้ตในแถวนั้นกลับไปแถวตามแผนเดิม หรือ "ไม่เข้า 1.1.0" · แถว "ไม่เข้า 1.1.0" ลบไม่ได้</span></p></details>';
  let h='<div class="sec-head"><h2>Story Map JO1 · ดูง่าย (ให้ dev ประเมินเอง)</h2><span class="muted">ใส่ MD · ลากโน้ตข้ามแถว (หรือเลือกจากเมนู) · เลือกคนทำ · ผูกการ์ด FLO · กำหนดแถว rc เอง</span></div>'
  +'<style>.sm{overflow:auto;border:1px solid #EAECF0;border-radius:12px;background:#fff}.sm table{border-collapse:separate;border-spacing:8px;min-width:1500px;width:100%}.sm th.ch{background:#DBEAFE;border-radius:6px;padding:8px;font-size:13px;text-align:center;position:sticky;top:0}.sm th.rh{width:150px;min-width:150px;border-radius:8px;text-align:center;font-size:13px;vertical-align:top;padding:8px;position:sticky;left:0}.sm td{vertical-align:top;width:20%}.sm td.dz.hov{outline:2px dashed #3538CD;outline-offset:-2px}.sm-n{display:grid;gap:3px;padding:8px 9px;border-radius:4px;box-shadow:0 1px 3px rgba(16,24,40,.18);margin-bottom:6px;font-size:11.5px;line-height:1.3;cursor:grab}.sm-n b{font-size:11px}.sm-n small{color:#667085;font-size:10.5px}.sm-nc{color:#B42318}.sm-ctl{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.sm-ctl input,.sm-ctl select,.sm-lk input,.sm-re input{font:inherit;font-size:11px;padding:2px 3px;border:1px solid #D0D5DD;border-radius:4px;background:#fff;max-width:100%}.sm-ctl input[data-f=md]{width:54px}.sm-ctl input.un{border-color:#F79009;background:#FFFAEB}.sm-lk{font-size:10.5px;color:#475467;display:flex;gap:4px;flex-wrap:wrap;align-items:center}.sm-lk button,.sm-bt{font:inherit;font-size:10.5px;padding:1px 6px;border:1px solid #98A2B3;border-radius:4px;background:#fff;cursor:pointer}.sm-bar{height:7px;border-radius:4px;background:#EAECF0;margin:4px 0 2px;overflow:hidden}.sm-bar i{display:block;height:100%}.sm-cf input{width:52px;font:inherit;padding:2px 4px;border:1px solid #D0D5DD;border-radius:4px}.sm-sp{display:inline-block;font-size:10px;font-weight:700;padding:1px 7px;border-radius:999px;border:1px solid;white-space:nowrap}.sm-hd{display:flex;justify-content:space-between;gap:4px;align-items:flex-start}.sm-x{font:inherit;font-size:11px;line-height:1;padding:2px 5px;border:1px solid #D0D5DD;border-radius:4px;background:#fff;color:#B42318;cursor:pointer}.sm-x:hover{background:#FEE4E2}.sm-cutf{display:grid;gap:4px;padding:6px;background:#FEF3F2;border:1px solid #FDA29B;border-radius:6px}.sm-cutf input{font:inherit;font-size:11px;padding:3px 4px;border:1px solid #D0D5DD;border-radius:4px}.sm-bt:disabled{opacity:.45;cursor:not-allowed}.sm-re{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sm-re input[data-r=name]{width:150px}</style>'
  +'<div class="qs-note sm-cf"><b>ตั้งค่าทีม:</b> คนที่ลงมือได้ <input type="number" min="1" data-cfg="n" value="'+cf.n+'"> คน · ใช้เวลาทำงานจริง <input type="number" min="10" max="100" data-cfg="e" value="'+cf.e+'"> % (ที่เหลือคือประชุม/รีวิว/แก้ defect) → ทำได้ <b>'+Math.round(perDay*10)/10+' MD ต่อวันทำการ</b> · ค่าตั้งต้น Dev 8 + QA 2 + BA 2 (ไม่นับ PM) · '+(smMsg?'<b style="color:#B54708">'+esc(smMsg)+'</b>':'<span class="muted">บันทึกแล้วทุกคนเห็นค่าเดียวกัน</span>')+'</div>'+rowEd
  +'<div class="qs-tw"><table class="qs-tb"><thead><tr><th scope="col" style="text-align:left">ขอบเขต</th><th scope="col">งานรวม</th><th scope="col">ความจุ</th><th scope="col">ต้องใช้</th><th scope="col">เสร็จ (ถ้าเริ่ม '+fs(D0)+')</th><th scope="col">ผล</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
  +(unAll?'<p class="qs-note" style="color:#B54708"><b>⚠ ยังไม่ประเมิน MD '+unAll+' ใบ</b> (ช่องสีส้ม) — ตัวเลขด้านบนจึง<b>ต่ำกว่าความจริง</b> นับเป็น 0 MD ไปก่อน</p>':'')
  +'<p class="qs-note"><b>ภาระรายคน</b> (เฉพาะใบที่เลือกคนแล้ว · ความจุต่อคน = วันทำการ × '+cf.e+'%)</p>'+ptab
  +'<p class="qs-note"><b>สถานะการ์ด (ป้ายมุมขวาบนของโน้ต):</b> <span class="sm-sp" style="background:#F2F4F7;color:#475467">To do</span> <span class="sm-sp" style="background:#FEF0C7;color:#B54708">In progress</span> <span class="sm-sp" style="background:#D1E9FF;color:#175CD3">Testing</span> <span class="sm-sp" style="background:#D1FADF;color:#067647">Done</span> <span class="sm-sp" style="background:#fff;color:#B42318">ยังไม่มีการ์ด</span> · ขอบประ = ยังไม่มีการ์ดใน FLO · 🔗 = ทีมผูกการ์ดเอง · ↔ = ย้ายจากแผนเดิม · MD ของ "เอกสาร/ทดสอบ" (JO) นับรวมในความจุแต่ยังแก้ในช่องนี้ไม่ได้</p>';
  const note=e=>{const o=e.x.o,sp=stOf(o,e.flo),opt=(v,l,s)=>'<option value="'+esc(v)+'"'+(s===v?' selected':'')+'>'+esc(l)+'</option>';
    const cl=!e.flo&&SMCLOSE[o[0]];
    return '<div class="sm-n" draggable="true" data-k="'+esc(e.x.key)+'" style="background:'+bg(o,e.flo)+(e.flo?'':';border:1.5px dashed #98A2B3')+'"><div class="sm-hd"><b>'+(e.flo?floA(e.flo):'<span class="sm-nc">ไม่มีการ์ด</span>')+' <span class="mono">'+esc(o[0])+'</span>'+(e.linked?' <span title="ทีมผูกการ์ดนี้เอง">🔗</span>':'')+(e.mv?' <span title="ย้ายจากแผนเดิม">↔</span>':'')+'</b><span><span class="sm-sp" style="background:'+sp[1]+';color:'+sp[2]+';border-color:'+sp[2]+'66">'+sp[0]+'</span> <button type="button" class="sm-x" data-sm="cut" title="ตัดออกจากแผน (ต้องใส่เหตุผล)" aria-label="ตัดออกจากแผน">✕</button></span></div><span>'+esc(o[4].length>70?o[4].slice(0,70)+'…':o[4])+'</span><small>'+(o[2]?'กำหนด '+fs(o[2])+' · ':'')+o[1]+'</small>'
    +'<div class="sm-ctl"><label>MD <input type="number" min="0" step="0.5" data-f="md" class="'+(e.md==null?'un':'')+'" placeholder="?" value="'+(e.md==null?'':e.md)+'"></label>'
    +'<select data-f="rc" aria-label="ย้ายไปแถว">'+RW.map(r=>opt(r.id,r.name,e.rc)).join('')+'<option value="__new__">＋ สร้างตัวเลือกใหม่…</option></select>'
    +'<select data-f="who" aria-label="ผู้รับผิดชอบ">'+opt('','ใครทำ?',e.who)+whoKeys.map(k=>opt(k,nick(k),e.who)).join('')+'</select></div>'
    +(smNewOpen===e.x.key?'<div class="sm-cutf" style="background:#EEF4FF;border-color:#A4BCFD"><b>ตั้งชื่อตัวเลือกใหม่ (แถวใหม่ในแผนที่)</b><input data-newrc placeholder="เช่น ไม่ทัน rc.2 / รอ กฟภ. / ทำ rc.4" maxlength="40"><div><button type="button" class="sm-bt" data-sm="newok" disabled>สร้างและย้ายโน้ตนี้ไป</button> <button type="button" class="sm-bt" data-sm="newno">ยกเลิก</button></div></div>':'')+(smCutOpen===e.x.key?'<div class="sm-cutf"><b>ตัดออกจากแผน เพราะอะไร?</b><input data-cutin placeholder="เหตุผล เช่น รอ กฟภ. ตัดสิน / ไม่ใช่ขอบเขต JO1" maxlength="300"><div><button type="button" class="sm-bt" data-sm="cutok" disabled>ยืนยันตัดออก</button> <button type="button" class="sm-bt" data-sm="cutno">ยกเลิก</button></div></div>':'')+(e.flo?(e.linked?'<div class="sm-lk"><button type="button" data-sm="unlink">เลิกผูก</button></div>':''):'<div class="sm-lk">'+(cl?'ใกล้เคียง: '+cl.map(k=>floA(k)+' <button type="button" data-sm="link" data-v="'+k+'">ใช้ใบนี้</button>').join(' ')+' · ':'')+'ผูกเอง <input data-f="flo" placeholder="MTD-…" size="8"></div>')+'</div>'};
  const SK=['To do','In progress','Testing','Done','ยังไม่มีการ์ด'];
  h+='<div class="sm"><table><thead><tr><th></th>'+SMDC.map(d=>{const a=E.filter(e=>e.x.dom===d[0]);return '<th class="ch">'+esc(d[1])+'<br><small>'+a.length+' ใบ / '+Math.round(sum(a))+' MD</small></th>'}).join('')+'</tr></thead><tbody>'
  +RW.map(r=>{const m=tot(r.id),c=cap(r),s=c==null?null:st(m,c),j=jsum(r.id),jn=J.filter(e=>e.rc===r.id).length,a=inRc(r.id),cnt=SK.map(k=>{const n=a.filter(e=>stOf(e.x.o,e.flo)[0]===k).length;return n?k+' '+n:''}).filter(Boolean).join(' · ');
    return '<tr><th class="rh" style="background:'+r.c[0]+';color:'+r.c[1]+'">'+esc(r.name)+(dated(r)?'<br><small>'+fs(r.s)+'–'+fs(r.e)+'</small>':'')+'<br><small style="font-weight:600">'+Math.round(m)+(c==null?'':' / '+Math.round(c))+' MD</small>'+(c==null?'':'<div class="sm-bar"><i style="width:'+Math.min(100,Math.round(m/c*100))+'%;background:'+s[1]+'"></i></div><small style="font-weight:600;color:'+s[1]+'">'+(s[0]==='ok'?'พอดี/ทัน':'ล้น '+Math.round(m-c)+' MD ≈ '+Math.ceil((m-c)/perDay)+' วัน')+'</small>')+'<br><small style="font-weight:400">'+a.length+' ใบ'+(cnt?': '+cnt:'')+'</small>'+(jn?'<br><small style="font-weight:400">รวมเอกสาร/ทดสอบ '+jn+' ใบ / '+Math.round(j)+' MD</small>':'')+'</th>'
    +SMDC.map(d=>{const b=a.filter(e=>e.x.dom===d[0]).sort((p,q)=>(p.x.o[2]||'9')<(q.x.o[2]||'9')?-1:1);return '<td class="dz" data-rc="'+esc(r.id)+'" style="border-top:3px solid '+r.c[1]+'">'+(b.length?b.map(note).join(''):'<span class="muted">–</span>')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'
  +'<p class="qs-note">เอกสาร · ทดสอบ · ส่งมอบ JO1 ('+J.length+' ใบ) เป็นโน้ตข้อความจาก JO ยังไม่ได้วางเป็นโน้ตในแผนที่ — ดูรายการในตารางด้านล่าง</p>'
  +'<div class="qs-note"><b>ตัดออกจากแผน ('+CUT.length+' ใบ)</b> — ไม่นับใน MD/ความจุ · กด ✕ ที่โน้ตเพื่อตัด (ต้องใส่เหตุผล)</div>'
  +(CUT.length?'<div class="qs-tw"><table class="qs-tb"><thead><tr><th scope="col" style="text-align:left">การ์ด</th><th scope="col" style="text-align:left">งาน</th><th scope="col" style="text-align:left">เหตุผลที่ตัด</th><th scope="col"></th></tr></thead><tbody>'+CUT.map(e=>'<tr data-k="'+esc(e.x.key)+'"><td>'+(e.flo?floA(e.flo):'<span class="sm-nc">ไม่มีการ์ด</span>')+' <span class="mono">'+esc(e.x.o[0])+'</span></td><td style="text-align:left">'+esc(e.x.o[4])+'</td><td style="text-align:left">'+esc(e.cut)+'</td><td><button type="button" class="sm-bt" data-sm="uncut">คืนกลับเข้าแผน</button></td></tr>').join('')+'</tbody></table></div>':'');
  return h}
function smDraw(){const el=document.getElementById('sm-root');if(el)el.innerHTML=smHtml()}
function storymap(){return '<div id="sm-root">'+smHtml()+'</div>'}
async function smSave(key){
  if(!smDb)return;
  try{const p=PLAN[key]||{};const d={};['md','rc','who','flo','cut'].forEach(f=>{if(p[f]!=null&&p[f]!=='')d[f]=p[f]});
    const ref=smDb.doc('rcplan/'+smSk(key));
    if(Object.keys(d).length){d.key=key;await ref.set(d)}else await ref.delete();
    smMsg=''}catch(e){smMsg='บันทึกไม่สำเร็จ ลองใหม่'}
  smDraw()}
function smSet(key,patch){
  const p=Object.assign({},PLAN[key]||{},patch);Object.keys(p).forEach(f=>{if(p[f]==null||p[f]==='')delete p[f]});
  if(Object.keys(p).filter(f=>f!=='key').length)PLAN[key]=p;else delete PLAN[key];
  if(key==='_cfg'){smSaveCfg();smDraw();return}
  smDraw();smSave(key)}
async function smSaveCfg(){if(!smDb)return;try{const c=PLAN._cfg||{};if(c.n||c.e||c.rcs)await smDb.doc('rcplan/_cfg').set(Object.assign({n:c.n||12,e:c.e||80,key:'_cfg'},c.rcs?{rcs:c.rcs}:{}));else await smDb.doc('rcplan/_cfg').delete();smMsg=''}catch(e){smMsg='บันทึกไม่สำเร็จ ลองใหม่'}smDraw()}
const smRcSet=a=>{const c=smCfg();smSet('_cfg',{n:c.n,e:c.e,rcs:a})};
root.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset)return;
  if(t.dataset.r){const re=t.closest('.sm-re'),i=+re.dataset.i,a=smRaw().map(r=>Object.assign({},r));a[i][t.dataset.r]=t.dataset.r==='name'?(t.value.trim()||a[i].name):t.value;smRcSet(a);return}
  if(t.dataset.cfg){const v=Number(t.value);smSet('_cfg',{n:smCfg().n,e:smCfg().e,[t.dataset.cfg]:v>0?v:undefined});return}
  const n=t.closest&&t.closest('.sm-n');if(!n||!t.dataset.f)return;const k=n.dataset.k,f=t.dataset.f;
  if(f==='md'){const v=t.value===''?null:Number(t.value);smSet(k,{md:v!=null&&isFinite(v)&&v>=0?v:null})}
  else if(f==='flo'){const m=/^\s*(?:MTD-)?(\d{1,5})\s*$/i.exec(t.value);smSet(k,{flo:m?'MTD-'+m[1]:null})}
  else if(f==='rc'&&t.value==='__new__'){smNewOpen=k;smDraw();const i=document.querySelector('#sm-root [data-newrc]');if(i)i.focus()}
  else smSet(k,{[f]:t.value||null})});
root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sm]');if(!b)return;const k0=b.dataset.sm;
  if(k0==='radd'){const a=smRaw().map(r=>Object.assign({},r));a.push({id:'x'+Date.now().toString(36),name:'แถวใหม่',s:'',e:''});smRcSet(a);return}
  if(k0==='rdel'){const i=+b.closest('.sm-re').dataset.i,a=smRaw().map(r=>Object.assign({},r));a.splice(i,1);smRcSet(a.length?a:[{id:'x'+Date.now().toString(36),name:'แถวใหม่',s:'',e:''}]);return}
  if(k0==='rreset'){const c=smCfg();smSet('_cfg',{n:c.n,e:c.e,rcs:null});return}
  if(k0==='uncut'){smSet(b.closest('tr').dataset.k,{cut:null});return}
  const n=b.closest('.sm-n');if(!n)return;
  if(k0==='cut'){smCutOpen=n.dataset.k;smDraw();const i=document.querySelector('#sm-root [data-cutin]');if(i)i.focus();return}
  if(k0==='newno'){smNewOpen='';smDraw();return}
  if(k0==='newok'){const v=(n.querySelector('[data-newrc]').value||'').trim().slice(0,40);if(!v)return;const id='x'+Date.now().toString(36),k=n.dataset.k,a=smRaw().map(r=>Object.assign({},r));a.push({id:id,name:v,s:'',e:''});smNewOpen='';smRcSet(a);smSet(k,{rc:id});return}
  if(k0==='cutno'){smCutOpen='';smDraw();return}
  if(k0==='cutok'){const v=(n.querySelector('[data-cutin]').value||'').trim();if(!v)return;smCutOpen='';smSet(n.dataset.k,{cut:v});return}
  if(b.dataset.sm==='link')smSet(n.dataset.k,{flo:b.dataset.v});else if(b.dataset.sm==='unlink')smSet(n.dataset.k,{flo:null})});
let smDrag='';
root.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-newrc]')){t.closest('.sm-cutf').querySelector('[data-sm=newok]').disabled=!t.value.trim()}
  if(t.matches&&t.matches('[data-cutin]')){const b=t.closest('.sm-cutf').querySelector('[data-sm=cutok]');b.disabled=!t.value.trim()}});
root.addEventListener('dragstart',e=>{const n=e.target.closest&&e.target.closest('.sm-n');if(!n)return;smDrag=n.dataset.k;try{e.dataTransfer.setData('text/plain',smDrag);e.dataTransfer.effectAllowed='move'}catch(x){}});
root.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('td.dz');if(d&&smDrag){e.preventDefault();d.classList.add('hov')}});
root.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('td.dz');if(d)d.classList.remove('hov')});
root.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('td.dz');if(!d||!smDrag)return;e.preventDefault();const k=smDrag;smDrag='';smSet(k,{rc:d.dataset.rc})});
root.addEventListener('dragend',()=>{smDrag=''});
(async()=>{
  if(!window.claude||!window.claude.use){smMsg='ลองปรับได้ในเครื่องนี้ ไม่ถูกบันทึก';smDraw();return}
  try{const r=await Promise.all([window.claude.use('db'),window.claude.use('user')]),d=r[0],u=r[1];
    if(u){try{if(await u.can('data.write')===false){smCan=false;smMsg='ลองปรับได้ แต่ไม่ถูกบันทึก (ต้องเป็น Editor ของ Hub)'}}catch(x){}}
    if(!d){smMsg='ลองปรับได้ในเครื่องนี้ ไม่ถูกบันทึก';smDraw();return}
    smDb=smCan?d:null;
    d.collection('rcplan').onSnapshot(sn=>{const o={};sn.docs.forEach(x=>{const v=x.data()||{},k=typeof v.key==='string'?v.key:x.id,p={};
      if(typeof v.md==='number')p.md=v.md;if(typeof v.rc==='string'&&/^[\w.-]{1,30}$/.test(v.rc))p.rc=v.rc;if(typeof v.who==='string')p.who=v.who;if(/^MTD-\d+$/.test(v.flo||''))p.flo=v.flo;if(typeof v.cut==='string'&&v.cut)p.cut=v.cut.slice(0,300);
      if(k==='_cfg'){if(v.n>0)p.n=v.n;if(v.e>0)p.e=v.e;if(Array.isArray(v.rcs))p.rcs=v.rcs.filter(r=>r&&/^[\w.-]{1,30}$/.test(r.id)).map(r=>({id:r.id,name:String(r.name||r.id).slice(0,40),s:/^\d{4}-\d\d-\d\d$/.test(r.s||'')?r.s:'',e:/^\d{4}-\d\d-\d\d$/.test(r.e||'')?r.e:''}))}o[k]=p});
      PLAN=o;const ae=document.activeElement;if(!(ae&&ae.closest&&ae.closest('#sm-root')&&/INPUT|SELECT/.test(ae.tagName)))smDraw()},()=>{smMsg='โหลดค่าที่บันทึกไว้ไม่สำเร็จ';smDraw()});
  }catch(x){smMsg='ลองปรับได้ในเครื่องนี้ ไม่ถูกบันทึก';smDraw()}})();
function gapall(){
 const G0=[["OH-01","P2",null,10.0,"กบค. คัดเลือกยานพาหนะเข้าแผน Overhaul","MTD-24","done"],["OH-02","P0","2026-12-30",9.0,"กบค. กำหนดรายการตรวจและรายการดำเนินการรายคัน","MTD-793","in_progress"],["OH-03","P0","2027-01-07",6.0,"กบค. ดูรายละเอียดและเอกสารยานพาหนะในแผน Overhaul","MTD-711","in_progress"],["OH-04","P2",null,11.0,"กบค. แก้ไขแผน Overhaul หลังสร้าง Purchase Order","MTD-794","in_progress"],["OH-05","P2",null,9.0,"ระบบ ป้องกันการบันทึกซ้ำและการแก้ทับในงาน Overhaul","MTD-796","in_progress"],["OH-06","none",null,0.5,"หน่วยงานเจ้าของรถ ตอบนัด Overhaul ตามสิทธิ์ผู้รับนัด","MTD-863","Ready to test"],["OH-07","none",null,0.5,"ระบบ รับแจ้งเหตุผลปฏิเสธนัด Overhaul","MTD-863","Ready to test"],["OH-08","P2",null,4.5,"ระบบ ติดตามนัด Overhaul ที่ค้างตอบ","MTD-857","ไม่อยู่บนบอร์ด"],["OH-09","P2",null,7.0,"กบค. ยกเลิกนัด Overhaul ที่ส่งแล้ว","MTD-857","ไม่อยู่บนบอร์ด"],["OH-10","P3",null,0.5,"กบค. บันทึกผลประเมินก่อน Overhaul","MTD-793","in_progress"],["OH-11","P2",null,8,"กบค. ถอนคำขอลงนามและติดตามผู้ลงนาม Overhaul","MTD-858","in_progress"],["OH-12","P0","2027-01-05",11.0,"กบค. บันทึกรายการซ่อมยานพาหนะและเครื่องมือกล","MTD-91","done"],["OH-13","P1","2027-02-02",6.5,"ระบบ ตรวจสถานะใบจอง Overhaul ใน Smart Inventory","MTD-788","in_progress"],["OH-14","P1","2027-02-10",9.5,"กบค. แก้ไขหรือยกเลิกใบเบิก Overhaul หลังจอง","MTD-788","in_progress"],["OH-15","P0","2026-12-30",5.5,"กบค. ส่งยานพาหนะกลับไปซ่อมเมื่อไม่ผ่านตรวจความปลอดภัย","MTD-93","done"],["OH-16","P0","2027-01-14",14.0,"กบค. บันทึกผลตรวจและออกใบรับรองความปลอดภัย Overhaul","MTD-93","done"],["OH-17","P2",null,3.0,"ระบบ รับแจ้งเมื่อซ่อมเสร็จและตรวจความปลอดภัยผ่าน","MTD-857","ไม่อยู่บนบอร์ด"],["OH-18","P0","2026-12-30",2.5,"ระบบ รับแจ้งว่าส่งมอบยานพาหนะ Overhaul คืนแล้ว","MTD-863","Ready to test"],["OH-19","P0","2026-12-23",2.5,"กบค. กำหนดระยะรับประกันงาน Overhaul ตอนปิดงาน","MTD-791","Ready to test"],["OH-20","none",null,0.5,"ผู้อนุมัติปิดงาน ส่งกลับรายงานปิดงาน Overhaul เพื่อแก้ไข","MTD-792","in_progress"],["OH-21","P2",null,6.5,"กบค. ถอนคำขออนุมัติปิดงาน Overhaul","MTD-857","ไม่อยู่บนบอร์ด"],["OH-22","P2",null,14.0,"กบค. ยกเลิกงาน Overhaul รายคัน","",""],["OH-23","P2",null,11.0,"ระบบ ส่งต้นทุน Overhaul รายคันเข้า SAP","",""],["OH-24","P2",null,2.0,"ระบบ รับแจ้งเตือนประกัน Overhaul ใกล้หมดตามกำหนด","MTD-863","Ready to test"],["OH-25","P2",null,10.0,"หน่วยงานเจ้าของรถ เปิดงานเคลมประกัน Overhaul","",""],["OH-26","P0","2027-01-12",10.0,"กบค. ติดตามการใช้งานยานพาหนะหลัง Overhaul","",""],["OH-27","none",null,0.5,"ระบบ รับแจ้งให้ประเมินผู้รับจ้างเมื่อปิด Purchase Order","MTD-943","in_progress"],["OH-28","none",null,0.5,"ระบบ รับแจ้งให้ประเมินหลังปิดงาน Overhaul","MTD-942","in_progress"],["OH-29","P0","2027-01-05",7.0,"ระบบ ใช้งาน Overhaul ตามบทบาทและขอบเขตหน่วยงาน","MTD-92","done"],["OH-30","P2",null,7.5,"ระบบ ตรวจผลการส่งแจ้งเตือน Overhaul","MTD-863","Ready to test"],["OH-31","P2",null,7.0,"ระบบ จัดการผลอัปโหลดและไฟล์แนบที่ไม่ได้บันทึก","MTD-93","done"],["OH-32","P0","2027-01-05",5.0,"กบค. กรองแผนและยานพาหนะ Overhaul ตามข้อมูลทรัพย์สิน","MTD-265","done"],["OH-33","P2",null,6.0,"กบค. ส่งออกรายการ Overhaul เป็น PDF","MTD-17","done"],["OH-34","P1","2027-01-27",9.0,"กบค. พิมพ์รายงานและเอกสาร Overhaul ตามแบบ กฟภ.","",""],["OH-35","P2",null,6.5,"ระบบ ติดตาม Purchase Order ที่เลยกำหนด","MTD-446","in_progress"],["OH-36","P0","2026-12-29",2.5,"[Overhaul] กบค. เห็นวันที่หน่วยงานเลือกตอนตอบรับนัดเข้าอู่และนัดคืน","MTD-1246","todo"],["RP-01","P1","2027-03-10",5.5,"ผู้แจ้งซ่อม กรอกพิกัด เลขไมล์ และชั่วโมงเครื่องจักรในใบแจ้งซ่อม","MTD-1005","in_progress"],["RP-02","P1","2027-03-24",6.5,"ผู้แจ้งซ่อม แนบใบเสนอราคาในใบแจ้งซ่อม","",""],["RP-03","P2",null,6.5,"ผู้แจ้งซ่อม ตรวจใบแจ้งซ่อมที่ยังเปิดก่อนสร้างใบใหม่","",""],["RP-04","P1","2027-04-20",14.5,"ผู้แจ้งซ่อม เลือกเส้นทางซ่อมตามประเภทยานพาหนะ","",""],["RP-05","P1","2027-03-18",9.5,"ผู้แจ้งซ่อม ให้ผู้ดูแลยานพาหนะเห็นชอบและเปลี่ยนผู้อนุมัติงานซ่อม","MTD-1085","ไม่อยู่บนบอร์ด"],["RP-06","P1","2027-03-12",3.0,"ระบบ ตรวจผลค้นผู้อนุมัติจาก HR และ UserHub","MTD-1014","in_progress"],["RP-07","P1","2027-03-18",7.5,"หัวหน้าหน่วยงานต้นทาง พิจารณาใบแจ้งซ่อมในคิวหัวหน้าหน่วยงานต้นทาง","MTD-565","ไม่อยู่บนบอร์ด"],["RP-08","P1","2027-03-25",10.0,"ผู้แจ้งซ่อม แก้และส่งใบแจ้งซ่อมที่ถูกตีกลับอีกครั้ง","",""],["RP-09","P0","2027-01-15",11.0,"กรย. (ผยค.) พิจารณาทางเลือกส่งซ่อมของ กรย.","MTD-1256","in_progress"],["RP-10","P1","2027-03-17",5.5,"กบค. ตีกลับใบแจ้งซ่อมจากขั้น กบค.","",""],["RP-11","P2",null,6.5,"หัวหน้า กบค. ส่งคืนใบแจ้งซ่อมจากขั้นหัวหน้า กบค.","",""],["RP-12","P1","2027-03-22",5.5,"กบค. ค้นอู่และระบุราคาประเมินตอนรับเรื่องซ่อม","MTD-28","done"],["RP-13","P0","2027-01-15",12.5,"หน่วยงานต้นทาง บันทึกผลและปิดงานที่ซ่อมเอง","MTD-1260","in_progress"],["RP-14","P1","2027-04-20",19.0,"กบค. ติดตามงานซ่อมที่ส่งอู่ภายนอก","MTD-28","done"],["RP-15","P1","2027-04-01",9.5,"กบค. ส่งใบจองอะไหล่งานซ่อมเข้า Smart Inventory","MTD-788","in_progress"],["RP-16","P2",null,5.5,"ผู้แจ้งซ่อม เช็กยอดอะไหล่ก่อนเลือกใช้ในงานซ่อม","MTD-788","in_progress"],["RP-17","P1","2027-03-23",11.5,"หน่วยงานต้นทาง ตอบรับหรือปฏิเสธนัดซ่อมจากกล่องงานต้นทาง","MTD-863","Ready to test"],["RP-18","P1","2027-03-29",11.5,"กบค. ส่งและลงนามใบตรวจยานพาหนะงานซ่อม","MTD-858","in_progress"],["RP-19","P1","2027-04-12",10.0,"ช่าง กบค. แจ้งอาการเสียเพิ่มเติมและขอเบิกอะไหล่เพิ่ม","",""],["RP-20","P2",null,6.5,"ช่าง กบค. แก้ไขบันทึกความคืบหน้างานซ่อม","MTD-91","done"],["RP-21","P1","2027-03-30",8.0,"หน่วยงานต้นทาง ขอนัดรับยานพาหนะคืนใหม่หลังซ่อม","",""],["RP-22","P1","2027-03-29",10.5,"กบค. บันทึกค่าใช้จ่ายและช่วงเวลางานซ่อม","MTD-791","Ready to test"],["RP-23","P2",null,7.5,"กบค. คืนอะไหล่งานซ่อมเข้าคลังสำรอง","MTD-909",""],["RP-24","P1","2027-04-02",12.5,"กบค. ส่งและพิจารณาอนุมัติปิดงานซ่อม","MTD-1085","ไม่อยู่บนบอร์ด"],["RP-25","P1","2027-03-26",4.0,"ระบบ ตรวจวันปิดงานซ่อมและวันอนุมัติปิดงาน","",""],["RP-26","P2",null,14.0,"ผู้แจ้งซ่อม ยกเลิกใบงานซ่อมพร้อมเหตุผล","",""],["RP-27","none",null,0.5,"กบค. ประเมินอู่หลังปิดงานซ่อม","MTD-941","in_progress"],["RP-28","P1","2027-04-05",6.5,"กบค. กำหนดประกันงานซ่อมและรับแจ้งก่อนหมดประกัน","MTD-791","Ready to test"],["RP-29","P2",null,10.0,"ผู้แจ้งซ่อม แจ้งซ่อมเป็นงานเคลมเมื่อยังอยู่ในประกัน","",""],["RP-30","P1","2027-04-09",8.5,"กบค. ดูคะแนนอู่และเปิดเส้นทางนำทาง","MTD-28","done"],["RP-31","P2",null,4.0,"กบค. ตรวจประวัติคลังสำรองที่อ้างอิงงานซ่อม","MTD-827","todo"],["RP-32","P1","2027-03-11",5.0,"ระบบ ดำเนินงานซ่อมตามสิทธิ์และสถานะ","MTD-565","ไม่อยู่บนบอร์ด"],["RP-33","P2",null,10.5,"ระบบ ป้องกันการเปลี่ยนสถานะและบันทึกงานซ่อมทับกัน","",""],["RP-34","P1","2027-03-18",11.0,"ระบบ รับแจ้งเตือนเมื่อมีงานซ่อมส่งต่อ","MTD-863","Ready to test"],["RP-35","P2",null,7.0,"ระบบ รับแจ้งเตือนงานซ่อมทาง SMS และ Push","MTD-857","ไม่อยู่บนบอร์ด"],["RP-36","P2",null,10.5,"ระบบ ติดตามงานซ่อมค้างและเปลี่ยนผู้อนุมัติ","",""],["RP-37","P0","2027-01-15",5.0,"ระบบ ตรวจคำเตือนค่าซ่อมเกิน 30% ของมูลค่าทรัพย์สิน","MTD-1252","in_progress"],["RP-38","P2",null,13.0,"ผู้อนุมัติ เสนอให้ยานพาหนะเข้าแผน Overhaul หรือจำหน่าย","",""],["RP-39","P2",null,6.0,"ระบบ ตรวจงานยานพาหนะที่อาจชนกันก่อนแจ้งซ่อม","MTD-1035","in_progress"],["RP-40","P0","2027-01-15",8.0,"ผู้ใช้งาน กรองและส่งออกรายการแจ้งซ่อม","MTD-1254","in_progress"],["RP-41","P0","2027-01-15",12.5,"ผู้บริหาร ดูภาพรวมงานซ่อมยานพาหนะติดตั้งเครื่องมือกล","MTD-1254","in_progress"],["RP-42","P1","2027-04-09",7.5,"กบค. ออก PDF แบบฟอร์มงานซ่อมตามแบบ กฟภ.","",""],["RP-43","P2",null,11.0,"ระบบ ส่งต้นทุนงานซ่อมเข้า SAP ตามศูนย์ต้นทุน","",""],["MT-01","P1","2027-03-04",18.0,"หน่วยงานพื้นที่ยืนยันรถก่อนถึงรอบบำรุงรักษา","",""],["MT-02","P1","2027-03-02",13.0,"กบค. วางแผนบำรุงรักษาล่วงหน้า 2 ปี","",""],["MT-03","P1","2027-02-23",12.0,"ผู้ดูแลระบบกำหนดรายการตรวจตามประเภทยานพาหนะ","",""],["MT-04","P1","2027-02-02",5.0,"กบค. ดูประวัติซ่อมบำรุงของรถขณะวางแผน","MTD-246","ไม่อยู่บนบอร์ด"],["MT-05","none",null,0.5,"ผู้สร้างแผนเลือกผู้อนุมัติแผนบำรุงรักษา","MTD-1085","ไม่อยู่บนบอร์ด"],["MT-06","P0","2027-01-12",6.5,"ผู้สร้างแผนจัดการเมื่อดึงสายอนุมัติไม่ได้","MTD-1014","in_progress"],["MT-07","P1","2027-02-10",8.0,"ผู้สร้างแผนส่งอนุมัติใหม่หลังแก้แผน","MTD-1007","ไม่อยู่บนบอร์ด"],["MT-08","P1","2027-02-23",8.0,"กบค. ตรวจสถานะการส่งยอดอะไหล่ตามแผน","MTD-929","in_progress"],["MT-09","P2",null,8.0,"ผู้สร้างแผนติดตามการยกเลิกหรือคืนยอดอะไหล่","MTD-929","in_progress"],["MT-10","P2",null,10.5,"ผู้อนุมัติรับการเตือนแผนค้างและมอบหมายผู้อนุมัติแทน","MTD-1085","ไม่อยู่บนบอร์ด"],["MT-11","P0","2027-01-12",2.5,"ผู้อนุมัติรับแจ้งเตือนเมื่อมีแผนเดินทางรออนุมัติ","MTD-231","in_progress"],["MT-12","P0","2027-01-14",2.5,"ผู้สร้างแผนรับแจ้งผลพิจารณาแผนเดินทาง","MTD-231","in_progress"],["MT-13","none",null,0.5,"ผู้รับจ้างรับแจ้งนัดบำรุงรักษา","MTD-233","Ready for test (UAT)"],["MT-14","P2",null,12.0,"ผู้สร้างแผนยกเลิกแผนเดินทางที่อนุมัติแล้ว","MTD-1010","ไม่อยู่บนบอร์ด"],["MT-15","none",null,0.5,"ผู้สร้างแผนส่งอนุมัติใหม่หลังแก้นัดบำรุงรักษา","MTD-1010","ไม่อยู่บนบอร์ด"],["MT-16","P1","2027-02-16",7.0,"ผู้อนุมัติติดตามการจองอะไหล่ของแผนเดินทาง","MTD-939","in_progress"],["MT-17","P2",null,5.0,"ผู้สร้างแผนเปรียบเทียบยอดตามแผน ยอดคลัง และยอดเบิกจริง","MTD-932","in_progress"],["MT-41","P2",null,7.0,"ผู้สร้างแผนตรวจงานที่ทับช่วงของยานพาหนะ","MTD-1035","in_progress"],["MT-18","P1","2027-02-03",4.0,"ช่างแนบภาพก่อนและหลังบำรุงรักษา","MTD-237","in_progress"],["MT-19","P1","2027-02-01",5.0,"ช่างบันทึกเลขไมล์และชั่วโมงสะสมของเครื่องจักร","MTD-237","in_progress"],["MT-20","P1","2027-02-15",6.0,"ช่างส่งอาการชำรุดจากงานบำรุงรักษาไปแจ้งซ่อม","",""],["MT-21","P1","2027-02-25",11.5,"ผู้ดำเนินการขอแก้ไขหรือยกเลิกบันทึกหลังปิดงาน","MTD-237","in_progress"],["MT-22","P1","2027-02-24",10.5,"ผู้ดำเนินการคืนอะไหล่หลังกลับจากบำรุงรักษา","MTD-909",""],["MT-23","P1","2027-01-22",2.5,"ผู้ลงนามรับคำขอลงนามงานบำรุงรักษา","MTD-237","in_progress"],["MT-24","P2",null,7.0,"ผู้ส่งจัดการคำขอลงนามที่ค้างหรือถูกปฏิเสธ","MTD-237","in_progress"],["MT-25","P1","2027-01-26",2.5,"ผู้ตรวจรับรับแจ้งเมื่อผู้รับจ้างส่งงานให้ตรวจ","MTD-240","in_progress"],["MT-26","P1","2027-01-27",2.5,"ผู้รับจ้างรับแจ้งเหตุผลเมื่องานถูกส่งกลับ","MTD-275","in_progress"],["MT-27","P2",null,11.0,"ผู้ดูแลรถติดตามงานต่อเมื่อผลน้ำมันไม่ผ่าน","MTD-241","in_progress"],["MT-28","P2",null,3.0,"ผู้ดูแลรถรับการเตือนผลที่ยังไม่ได้รับทราบ","MTD-242","in_progress"],["MT-29","none",null,0.5,"หน่วยงานเจ้าของรถประเมินคุณภาพงานบำรุงรักษา","MTD-944","in_progress"],["MT-30","none",null,0.5,"หน่วยงานเจ้าของแผนประเมินผู้รับจ้างบำรุงรักษา","MTD-945","in_progress"],["MT-31","P2",null,7.5,"ช่างนำผล ปจ.2 จากงานบำรุงรักษาเข้าทะเบียน","MTD-624","in_progress"],["MT-32","P2",null,5.0,"ช่างกู้การอัปโหลดไฟล์แนบงานบำรุงรักษา","MTD-1011","in_progress"],["MT-33","P1","2027-02-17",11.0,"ผู้บังคับบัญชาตรวจผลบำรุงรักษารายแผน","MTD-229","in_progress"],["MT-34","P1","2027-02-11",8.0,"กบค. พิมพ์รายงานผลบำรุงรักษาตามแบบ กฟภ.","MTD-238","in_progress"],["MT-35","P1","2027-02-23",10.0,"ผู้บริหารติดตามความคืบหน้าและรอบบำรุงรักษา","MTD-244","ไม่อยู่บนบอร์ด"],["MT-36","P1","2027-02-03",4.5,"กบค. กรองยานพาหนะในรายการแผนบำรุงรักษา","MTD-867","in_progress"],["MT-37","P1","2027-02-12",5.5,"ผู้ดูแลรถรับการเตือนใกล้ถึงหรือเลยรอบบำรุงรักษา","MTD-246","ไม่อยู่บนบอร์ด"],["MT-38","P1","2027-03-04",15.0,"หน่วยงานเจ้าของรถติดตามรอบบำรุงรักษารถเช่าและรถซื้อทั่วไป","",""],["MT-39","P1","2027-03-08",6.5,"ผู้เกี่ยวข้องรับแจ้งเตือนผ่านช่องทางที่ กฟภ. กำหนด","MTD-857","ไม่อยู่บนบอร์ด"],["MT-40","P2",null,7.0,"ตรวจสอบผลส่งแจ้งเตือนเพื่อกู้รายการที่ส่งไม่ถึง","MTD-863","Ready to test"],["SI-01","none",null,0.5,"หัวหน้า กบค. รับแจ้งคำขออนุมัติแผน ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-02","none",null,0.5,"ผู้สร้างแผนรับแจ้งผลอนุมัติ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-03","none",null,0.5,"ผู้สร้างแผนเลือกผู้อนุมัติแผนตรวจ ปจ.2","MTD-1086","ไม่อยู่บนบอร์ด"],["SI-04","P2",null,7.5,"กรย. เขตส่งแผน ปจ.2 ให้ผู้อนุมัติตามสิทธิ์","MTD-617","in_progress"],["SI-05","none",null,0.5,"ผู้รับจ้างเข้าสู่ระบบเพื่อทำงานตามสัญญา","MTD-830","in_progress"],["SI-06","none",null,0.5,"ผู้รับจ้างรับแจ้งเมื่อได้รับหรือถูกเปลี่ยนจากแผน ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-07","P2",null,4.0,"ผู้รับจ้างตรวจสถานะการเข้าถึงรายการแผน ปจ.2","MTD-622","in_progress"],["SI-08","none",null,0.5,"ผู้สร้างแผนรับแจ้งให้ตรวจแผนเดินทาง ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-09","P2",null,8.5,"หน่วยงานส่งแผนเดินทาง ปจ.2 กลับให้ผู้รับจ้างแก้ไข","MTD-619","in_progress"],["SI-10","none",null,0.5,"หัวหน้าและผู้สร้างแผนรับแจ้งผลพิจารณาแผนเดินทาง ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-11","none",null,0.5,"ผู้รับจ้างรับแจ้งให้เริ่มบันทึกผลตรวจ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-12","none",null,0.5,"ผู้ดูแลรถรับแจ้งเมื่อข้อมูลนัดตรวจ ปจ.2 เปลี่ยน","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-13","none",null,0.5,"ผู้เกี่ยวข้องรับแจ้งยกเลิกนัดตรวจ ปจ.2","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-14","none",null,0.5,"ผู้สร้างแผนรับแจ้งเมื่อผลตรวจ ปจ.2 รอพิจารณา","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-15","none",null,0.5,"ผู้รับจ้างรับแจ้งเมื่อผลตรวจ ปจ.2 ถูกส่งกลับ","MTD-807","To do (คอลัมน์ Overhaul V2)"],["SI-16","P2",null,13.5,"ผู้ดูแลรถติดตามผล ปจ.2 ไม่ผ่านจนตรวจซ้ำ","MTD-625","in_progress"],["SI-17","P2",null,5.0,"ผู้รับจ้างกู้การอัปโหลดเอกสารผลตรวจ ปจ.2","MTD-1001","in_progress"],["SI-18","P1","2027-02-19",9.5,"กบค. ส่งออกรายงานและทะเบียน ปจ.2 ตามแบบ กฟภ.","MTD-621","in_progress"],["SI-19","P1","2027-02-12",5.0,"กบค. รับการเตือนเครื่องมือกลใกล้ครบกำหนดตรวจ ปจ.2","MTD-624","in_progress"],["SI-20","P2",null,9.0,"หัวหน้าและผู้ดูแลรถเข้าถึงงาน ปจ.2 ตามบทบาท","MTD-625","in_progress"],["SI-21","P2",null,5.5,"กบค. นำผลตรวจจาก Overhaul เข้าทะเบียน ปจ.2","MTD-624","in_progress"],["SI-22","none",null,0.5,"หน่วยงานเจ้าของแผนประเมินผู้รับจ้างตรวจ ปจ.2","MTD-946","in_progress"],["SI-23","none",null,0.5,"ผู้ดูแลรถดูผลตรวจ ปจ.2 ล่าสุดรายเครื่อง","MTD-626","ไม่อยู่บนบอร์ด"],["SI-24","P2",null,9.0,"ผู้สร้างแผนปิดแผน ปจ.2 เมื่อมีรถที่ตรวจไม่ได้","MTD-616","in_progress"],["JO-01","P0","2026-12-15",0,"ขอความเห็นชอบก่อนเริ่มดำเนินการ","",""],["JO-02","P0","2026-12-15",0,"ตรวจส่วนของบริษัทในใบสั่งงาน","",""],["JO-03","P0","2026-12-15",0,"ใช้วันเริ่มและวันสิ้นสุดตามที่อนุมัติ","",""],["JO-04","P0","2027-01-25",0,"จัดรอบทำงานร่วมแบบ Hybrid Co-delivery","",""],["JO-05","P0","2027-01-05",1.0,"เก็บความต้องการและผังกระบวนงาน","",""],["JO-06","P0","2027-01-04",0.5,"ทบทวน UI และบันทึก Design System กับ Component ที่ใช้","",""],["JO-07","P0","2027-01-22",0.5,"ทบทวน ER Diagram และ Data Dictionary ร่วมกับทีม กฟภ.","",""],["JO-08","P0","2027-01-05",0.5,"ทีมพัฒนาตรวจรุ่น Go ของระบบ","",""],["JO-09","P0","2027-01-05",0.5,"ทีมดูแลระบบตรวจรุ่นฐานข้อมูล PostgreSQL","",""],["JO-10","P1","2027-02-01",9.5,"ทีมพัฒนาย้ายข้อมูลจากระบบเดิมเข้าฐานข้อมูล VMS Plus","",""],["JO-11","P0","2027-01-05",1.0,"ผู้ใช้จัดเก็บไฟล์สื่อผ่าน Object Storage ของ กฟภ.","",""],["JO-12","P1","2027-02-09",7.0,"ผู้ใช้ติดตั้งและใช้งาน VMS Plus แบบ PWA","",""],["JO-13","P0","2027-01-14",3.0,"ทีมพัฒนาประเมินการเก็บข้อมูลออฟไลน์ใน PWA","",""],["JO-14","P1","2027-02-02",11.5,"ผู้เกี่ยวข้องรับแจ้งเตือนจากกระบวนงานตามจุดที่ กฟภ. กำหนด","",""],["JO-15","P1","2027-01-27",6.5,"เจ้าหน้าที่ทะเบียนเพิ่มและแก้เครื่องมือกลที่ติดตั้งกับยานพาหนะ","",""],["JO-16","P1","2027-02-09",5.0,"เจ้าหน้าที่ทะเบียนดูข้อมูลยานพาหนะที่ติดตั้งเครื่องมือกล","",""],["JO-17","P1","2027-02-12",4.5,"เจ้าหน้าที่ทะเบียนบันทึกข้อมูลประจำเครื่องมือกล","",""],["JO-18","P1","2027-03-03",4.0,"เจ้าหน้าที่ทะเบียนบันทึกข้อมูลทางเทคนิคของเครื่องมือกล","",""],["JO-19","P1","2027-03-03",4.5,"เจ้าหน้าที่ทะเบียนแนบภาพและเอกสารของเครื่องมือกล","",""],["JO-20","P1","2027-03-08",5.5,"เจ้าหน้าที่ทะเบียนบันทึกชั่วโมงแยกตามมิเตอร์เครื่องมือกล","",""],["JO-21","P1","2027-02-01",3.5,"เจ้าหน้าที่ทะเบียนผูกเครื่องมือกลหลายรายการกับยานพาหนะคันเดียว","",""],["JO-22","P1","2027-02-08",4.0,"เจ้าหน้าที่ทะเบียนกำหนดรหัสทรัพย์สินและรหัสย่อยรายเครื่องมือกล","",""],["JO-23","P1","2027-03-16",7.0,"กบค. กำหนดเกณฑ์วาระบำรุงรักษาตัวรถและเครื่องมือกล","",""],["JO-24","P1","2027-03-11",9.5,"เจ้าหน้าที่ทะเบียนนำเข้าทะเบียนเครื่องมือกลจำนวนมาก","",""],["JO-25","P1","2027-03-15",7.0,"ผู้ดูแลยานพาหนะดูภาพรวมยานพาหนะที่ติดตั้งเครื่องมือกล","",""],["JO-26","P1","2027-03-08",5.0,"เจ้าหน้าที่ทะเบียนค้นหายานพาหนะตามข้อมูลรถและเครื่องมือกล","",""],["JO-27","P1","2027-03-11",5.5,"เจ้าหน้าที่ทะเบียนส่งออกข้อมูลยานพาหนะและเครื่องมือกล","",""],["JO-28","P1","2027-01-12",0.5,"ผู้แจ้งซ่อมดูอะไหล่แนะนำตามอาการชำรุด","",""],["JO-29","P1","2027-04-19",5.5,"เจ้าหน้าที่งานซ่อมแก้ไขเบอร์ติดต่อผู้มีอำนาจอนุมัติ","",""],["JO-30","P1","2027-04-19",4.5,"ช่างซ่อมแนบภาพหรือเอกสารประกอบระหว่างซ่อม","",""],["JO-31","P1","2027-02-05",3.5,"กบค. วางรอบบำรุงรักษาเครื่องมือกลสำหรับทำเองหรือจ้าง","",""],["JO-32","P0","2027-01-11",0.5,"กบค. จัดการยานพาหนะในรอบบำรุงรักษา","",""],["JO-33","P0","2027-01-11",0.5,"กบค. เปิดรายละเอียดยานพาหนะในแผนบำรุงรักษา","",""],["JO-34","P1","2027-02-09",3.5,"กบค. กำหนดรายการบำรุงรักษารายยานพาหนะ","",""],["JO-35","P0","2027-01-12",0.5,"กบค. กำหนดอะไหล่รายยานพาหนะตามรอบบำรุงรักษา","",""],["JO-36","P0","2027-01-12",0.5,"ช่างบันทึกงานบำรุงรักษาและค่าใช้จ่ายรายยานพาหนะ","",""],["JO-37","P1","2027-02-01",4.0,"ช่างบันทึกผลตรวจฉนวนน้ำมันไฮดรอลิกและคำแนะนำ","",""],["JO-38","P1","2027-02-04",4.0,"ผู้เกี่ยวข้องรับแจ้งเตือนและยืนยันผลบำรุงรักษา","",""],["JO-39","P0","2027-01-08",5.0,"กบค. ยกเลิกแผน Overhaul ตามเงื่อนไขของแผน","",""],["JO-40","P0","2027-01-06",4.0,"กบค. เปิดประวัติซ่อมบำรุงขณะวางแผน Overhaul","",""],["JO-41","P0","2027-01-08",4.0,"กบค. แนบและเปิดภาพก่อนและหลัง Overhaul","",""],["JO-42","P0","2027-01-08",4.5,"กบค. เปรียบเทียบค่า Overhaul กับราคายานพาหนะรายคัน","",""],["JO-43","P1","2027-02-04",4.5,"กบค. ดูภาพรวม Overhaul ที่แยกยานพาหนะและเครื่องมือกล","",""],["JO-44","P0","2027-01-07",0.5,"ผู้ดูแลทะเบียนสร้าง แก้ไข และดูอู่หรือศูนย์บริการ","",""],["JO-45","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกชื่ออู่หรือศูนย์บริการ","",""],["JO-46","P0","2027-01-11",3.5,"ผู้ดูแลทะเบียนระบุประเภทหรือยี่ห้อเครื่องมือกลที่อู่รับซ่อม","",""],["JO-47","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกที่ตั้งและรหัสไปรษณีย์ของอู่","",""],["JO-48","P0","2027-01-08",0.5,"ผู้ดูแลทะเบียนบันทึกเบอร์โทรศัพท์หลักของอู่","",""],["JO-49","P1","2027-02-16",8.0,"ผู้ดูแลจัดชุดรายงาน แบบฟอร์ม และเอกสารตามแบบ กฟภ.","",""],["JO-50","P1","2027-03-11",7.0,"ผู้ใช้แลกเปลี่ยนข้อมูลธุรกิจระหว่าง VMS Plus กับ PEA Life","",""],["JO-51","P1","2027-03-10",5.5,"ทีมเชื่อมต่อระบบ VMS Plus กับระบบงานที่ กฟภ. ระบุ","",""],["JO-52","P0","2027-01-07",1.0,"พนักงานและลูกจ้าง กฟภ. เข้าระบบผ่าน PEA SSO","",""],["JO-53","P0","2027-01-14",5.5,"พนักงานและลูกจ้าง กฟภ. ยืนยันตัวตนด้วย ThaID","",""],["JO-54","P0","2027-01-27",1.5,"จัดชุดแอปพร้อมใช้งานและ Source Code","",""],["JO-55","P0","2027-01-27",2.0,"จัดอบรมนักพัฒนาและถ่ายทอด Source Code","",""],["JO-56","P0","2027-01-15",1.5,"จัดทะเบียนชุดเอกสารออกแบบและพัฒนา พร้อมไฟล์ต้นฉบับและ PDF","",""],["JO-57","P0","2027-01-08",2.5,"ตรวจ Requirement Specification และลำดับพัฒนา","",""],["JO-58","P0","2027-01-12",1.5,"ตรวจ Business Flow ทุกกระบวนงาน","",""],["JO-59","P0","2027-01-18",4.0,"ตรวจ Figma Hi-Fi และรุ่นที่ส่งมอบ","",""],["JO-60","P0","2027-01-20",1.0,"ตรวจ ER Diagram","",""],["JO-61","P0","2027-01-21",1.0,"ตรวจ Data Dictionary","",""],["JO-62","P0","2026-12-16",0.5,"ตรวจแผนดำเนินงานและระยะเวลา JO1","",""],["JO-63","P0","2026-12-28",1.0,"ตรวจแผนทดสอบแอปพลิเคชัน","",""],["JO-64","P0","2027-01-19",1.0,"ตรวจ Deployment Plan และแผนเปิดใช้","",""],["JO-65","P0","2027-01-20",0.5,"ตรวจแผน Implementation รายฟังก์ชัน","",""],["JO-66","P0","2026-12-28",1.0,"ตรวจ Test Case Matrix","",""],["JO-67","P0","2026-12-17",0.5,"ตรวจสรุปบุคลากรและ Man-day","",""],["JO-68","P0","2027-01-19",1.0,"ตรวจเอกสาร System Architecture","",""],["JO-69","P0","2027-01-25",1.0,"ตรวจ API Specification","",""],["JO-70","P0","2027-01-27",1.0,"ตรวจรายงาน Functional Test","",""],["JO-71","P0","2027-01-19",1.0,"ตรวจรายงาน Unit Test","",""],["JO-72","P0","2027-01-28",1.0,"ตรวจรายงาน SIT","",""],["JO-73","P0","2027-01-28",1.0,"ตรวจรายงาน UAT","",""],["JO-74","P0","2027-01-20",1.0,"ตรวจ Installation Plan","",""],["JO-75","P0","2027-01-21",1.5,"ตรวจ Installation Manual","",""],["JO-76","P0","2027-01-21",1.0,"ส่งคู่มือหรือสไลด์ Knowledge Transfer และรายการติดตามหลังอบรม","",""],["JO-77","P0","2027-01-19",4.0,"ตรวจ User Manual แยกบทบาท","",""],["JO-78","P0","2027-01-25",1.0,"ตรวจ API Collection พร้อมตัวอย่าง","",""],["JO-79","P0","2027-01-18",0.5,"ตรวจ Server Environment Configuration เมื่ออยู่ในขอบเขต","",""],["JO-80","P0","2027-01-28",0.5,"ตรวจเอกสาร Warranty 365 วัน","",""],["JO-81","P0","2027-01-29",1.5,"แนบหลักฐาน STLC ตั้งแต่วิเคราะห์จนสรุปผล","",""],["JO-82","P0","2027-01-18",0.5,"ยืนยันการรัน Unit Test FE และ BE","",""],["JO-83","P0","2027-01-22",5.0,"ดำเนินการ SIT สำหรับจุดเชื่อม JO1","",""],["JO-84","P0","2027-01-27",7.0,"ดำเนินการ UAT ตามบทบาทผู้ใช้","",""],["JO-85","P0","2027-01-15",3.5,"ตรวจ Load Test และ Non-Functional Test ตามเกณฑ์ กฟภ.","",""],["JO-86","P1","2027-02-16",2.5,"ยืนยันขอบเขต PVT และจัดหลักฐานเมื่อ กฟภ. กำหนด","",""],["JO-87","P0","2027-01-26",2.0,"จัดสรุปการผ่านเกณฑ์ความมั่นคงปลอดภัย","",""],["JO-88","P0","2027-01-14",3.0,"ตรวจรายงาน Fortify SCA","",""],["JO-89","P0","2027-01-15",2.0,"ตรวจรายงาน Black Duck","",""],["JO-90","P0","2027-01-18",2.5,"ตรวจรายงาน Fortify WebInspect","",""],["TECH-01","P0","2026-12-29",12.0,"[ระบบกลาง] ระบบแจ้งเตือนกลาง — เก็บผลการส่งทุกครั้ง ส่งใหม่เมื่อล้ม ไม่แจ้งซ้ำ","",""],["TECH-02","P1","2027-02-05",5.0,"[ระบบกลาง] ตัวตั้งเวลาเตือนอัตโนมัติ — ครบกำหนดและงานค้าง","",""],["TECH-03","P1","2027-01-27",14.0,"[ระบบกลาง] ตามผลจอง/คืนอะไหล่กับ Smart Inventory ให้ยอดตรงกัน","",""],["TECH-04","P0","2026-12-25",8.0,"[ระบบกลาง] ตรวจสิทธิ์ที่ server — กดได้เฉพาะคนที่มีสิทธิ์ในขั้นนั้น","",""],["TECH-05","none",null,6.5,"[ระบบกลาง] สถานะการค้นสายอนุมัติ HR","",""],["TECH-06","P1","2027-02-17",6.5,"[ระบบกลาง] กันกดส่งซ้ำและกันสองคนแก้ข้อมูลทับกัน","",""],["TECH-07","P2",null,7.0,"[ระบบกลาง] เตือนเมื่อรถคันเดียวกันติดงานอื่นอยู่","",""],["TECH-08","P1","2027-03-22",6.5,"[ระบบกลาง] คำขอลงนามกลาง — ส่ง ถอน เปลี่ยนผู้ลงนาม ปิดลิงก์เก่า","",""],["TECH-09","P2",null,13.5,"[ระบบกลาง] ส่งต้นทุนงานเข้า SAP ไม่ลงบัญชีซ้ำ","",""],["TECH-10","P2",null,6.5,"[ระบบกลาง] เช็กประกันของรถ และเปิดงานเคลมจากงานเดิม","",""],["TECH-11","P0","2027-01-05",6.5,"[ระบบกลาง] ส่งผลตรวจความปลอดภัยเข้าทะเบียน ปจ.2 และเปิดงานซ่อมจากผลไม่ผ่าน","",""],["TECH-12","P0","2027-01-04",5.0,"[ระบบกลาง] แม่แบบเอกสาร PDF ตามแบบ กฟภ.","",""],["TECH-13","P2",null,9.5,"[ระบบกลาง] อัปโหลดไฟล์ไม่สำเร็จต้องรู้ และลบไฟล์ที่ค้าง","",""],["TECH-14","P1","2027-03-02",12.5,"[ระบบกลาง] แจ้งเตือนเพิ่มทาง SMS / Push / PEA Life / Work-D","",""],["RP-F1","P0","2027-01-15",null,"[Repair] ผู้ทดสอบเห็นเมนูแจ้งซ่อมบน UAT เพื่อทดสอบงานซ่อมตาม JO1 ก่อนส่งงาน","MTD-1248","in_progress"],["RP-F2","P0","2027-01-15",null,"[Repair] กบค./กรย. บันทึกค่าแรง ค่าเดินทาง ค่าที่พัก และค่าใช้จ่ายอื่นของงานซ่อมตอนปิดงาน","MTD-1249","in_progress"],["RP-F3","P0","2027-01-15",null,"[Repair] กบค. กำหนดระยะรับประกันงานซ่อมตอนปิดงาน และผู้ดูแลรถเห็นวันหมดประกัน","MTD-1250","in_progress"],["RP-F4","P0","2027-01-15",null,"[Repair] ผู้เกี่ยวข้องได้รับแจ้งเตือนในระบบเมื่องานซ่อมเปลี่ยนสถานะ","MTD-1251","in_progress"],["RP-F5","P0","2027-01-15",null,"[Repair] ผยค./กบค. เห็นอู่ที่ใกล้ตำแหน่งรถ และเปิดนำทางด้วย Google Maps","MTD-1253","in_progress"],["RP-F6","P0","2027-01-15",null,"[Repair] ผู้ส่งอู่ทุกหน่วยงานใช้ขั้นตอนส่งอู่เดียวกัน: เลือกอู่ ใบเสนอราคา อนุมัติจ้าง นำรถเข้าอู่ ตรวจรับ ปิดงาน","MTD-1255","in_progress"],["RP-F7","P0","2027-01-15",null,"[Repair] กรย. เลือกส่งอู่ แล้วดำเนินการส่งอู่เองจนปิดงาน","MTD-1257","in_progress"],["RP-F8","P0","2027-01-15",null,"[Repair] กรย. รับไปซ่อมเองจนปิดงาน","MTD-1258","in_progress"],["RP-F9","P0","2027-01-15",null,"[Repair] กบค. เลือกจ้างอู่ภายนอก แล้วดำเนินการส่งอู่จนปิดงาน","MTD-1259","in_progress"]],G=G0.filter(o=>!(o[0].startsWith('OH')&&o[5])),DN={JO:['เอกสาร · ทดสอบ · ส่งมอบ JO1 (PM/BA/QA)','JO'],MT:['บำรุงรักษาตามวาระ (รวม ปจ.2)','MT'],RP:['งานซ่อม','RP'],TECH:['ระบบกลาง (แจ้งเตือน · ตัวรัน ฯลฯ)','TECH'],OH:['Overhaul (ข้อที่ขาดตาม JO1)','OH']};
 const rcg=o=>{const t=o[1],e=o[2];if((t!=='P0'&&t!=='P1')||!e)return 'later';if(o[0].startsWith('JO')&&e<='2027-01-15')return 'rc.3';return e<='2027-01-15'?'rc.2':e<='2027-01-29'?'rc.3':e<='2027-02-15'?'over':'later'};
 const cols=['rc.2','rc.3','over','later'],CN={'rc.2':'rc.2 · เริ่ม 4 ม.ค. ปิด 15 ม.ค.','rc.3':'rc.3 · เริ่ม 18 ม.ค. ปิด 29 ม.ค.',over:'เกิน freeze',later:'ไม่เข้า 1.1.0'},CC={'rc.2':'#3538CD','rc.3':'#067647',over:'#B42318',later:'#667085'};
 const T={},rows=Object.keys(DN);rows.forEach(d=>{T[d]={};cols.forEach(c=>T[d][c]=[])});
 G.forEach(o=>{const d0=o[0].split('-')[0],d=d0==='SI'?'MT':d0;if(T[d])T[d][rcg(o)].push(o)});
 const md=a=>a.reduce((s,o)=>s+o[3],0);
 let h='<div class="sec-head"><h2>งานทั้งหมดของ JO1 ตาม rc</h2><span class="muted">รวมทุกโดเมน (ไม่ใช่แค่ Overhaul) · ใช้วันเสร็จ (dev) จากแผน lean 14/12 · MD = ทุกบทบาทรวมกัน</span></div>'
 +'<p class="qs-note"><b>อ่านยังไง:</b> แต่ละช่อง = จำนวนการ์ด / MD ที่วันเสร็จตามแผนเดิมตกในช่วง rc นั้น · <b>เกิน freeze</b> = แผนเดิมวางให้เสร็จหลัง 29 ม.ค. (รอบ 26 ก.พ.) ถ้าจะส่ง 15 ก.พ. ต้องเลื่อนขึ้นมาหรือตัด · <b>ไม่เข้า 1.1.0</b> = P2/ไม่มีวัน/นอกแผน · แถว Overhaul ในตารางนี้เหลือเฉพาะ "ข้อที่ขาดและยังไม่มีการ์ด" (ตัดข้อที่มีการ์ดใน FLO แล้วออก เพราะอยู่ในการ์ด E2E ด้านบนแล้ว ห้ามรวมกัน)</p>'
 +'<div class="qs-tw"><table class="qs-tb"><thead><tr><th scope="col" style="text-align:left">โดเมน</th>'+cols.map(c=>'<th scope="col" style="color:'+CC[c]+'">'+CN[c]+'</th>').join('')+'<th scope="col">รวม</th></tr></thead><tbody>'
 +rows.map(d=>{const a=cols.reduce((s,c)=>s+T[d][c].length,0);return '<tr><th scope="row">'+esc(DN[d][0])+'</th>'+cols.map(c=>{const x=T[d][c];return '<td class="n">'+(x.length?'<b>'+x.length+'</b> <small class="muted">/ '+Math.round(md(x))+' MD</small>':'<span class="muted">–</span>')+'</td>'}).join('')+'<td class="n"><b>'+a+'</b></td></tr>'}).join('')
 +'<tr class="tot"><th scope="row">รวม</th>'+cols.map(c=>{const x=rows.reduce((s,d)=>s.concat(T[d][c]),[]);return '<td class="n"><b>'+x.length+'</b> <small>/ '+Math.round(md(x))+' MD</small></td>'}).join('')+'<td class="n"><b>'+G.length+'</b></td></tr></tbody></table></div>'
 +'<div style="display:grid;gap:8px;margin-top:10px">'+rows.map(d=>'<details style="background:#fff;border:1px solid #EAECF0;border-radius:10px;padding:8px 12px"><summary style="cursor:pointer;font-weight:600">'+esc(DN[d][0])+' · รายการ</summary>'+cols.map(c=>T[d][c].length?'<div style="margin-top:8px"><b style="color:'+CC[c]+'">'+CN[c]+' ('+T[d][c].length+')</b><ul style="margin:4px 0 0;padding-left:18px;font-size:12.5px;display:grid;gap:2px">'+T[d][c].sort((x,y)=>(x[2]||'9')<(y[2]||'9')?-1:1).map(o=>'<li>'+(o[2]?'<b>'+fs(o[2])+'</b> ':'')+'<span class="mono" style="font-size:11px">'+esc(o[0])+'</span> '+(o[5]?floA(o[5])+' ':'')+esc(o[4])+' <small class="muted">'+o[1]+' · '+(o[3]==null?'ยังไม่ประเมิน MD':o[3]+' MD')+'</small></li>').join('')+'</ul></div>':'').join('')+'</details>').join('')+'</div>';
 return h}
function roadmap(){
 const open=all.concat(OTI).filter(i=>i.k!=='done'&&i.k!=='pending'&&i.dl);
 let h='<div class="sec-head"><h2>Road map: ขึ้น UAT → แก้ defect → Release</h2><span class="muted">วันที่ทั้งหมดเป็นร่างถอยหลังจากวันส่งมอบ ต้องยืนยันกับ กฟภ. · วันที่ใน milestone ใช้ชุดเดียวกับ "วันสำคัญที่ต้องปักหมุด"</span></div><div class="qs-rm">';
 ROAD.forEach(r=>{const n=open.filter(i=>i.dl===r.dl).length;
  h+='<section class="qs-rr" style="--c:'+r.c+'"><div class="qs-rh"><b>'+esc(r.t)+'</b><small>งานค้างตั้งใจเข้ารอบนี้ '+n+' ใบ (ในหน้านี้)</small></div>'
  +r.st.map(s=>{const k=RK[s[2]],a=s[0],b=s[1],pass=b<TODAY;return '<div class="qs-rs'+(pass?' past':'')+'" style="--c:'+k[1]+';--bg:'+k[2]+'"><span class="qs-rd">'+(a===b?fs(a):fs(a)+' – '+fs(b))+'</span><span class="qs-rk2">'+k[0]+'</span><span class="qs-rt">'+esc(s[3])+'</span></div>'}).join('')+'</section>'});
 return h+'</div><p class="qs-note">เริ่มแก้ defect: ทันทีที่ UAT เจอ (เริ่มได้ตั้งแต่ rc.2 ขึ้น UAT 15 ม.ค.) · รับ defect เข้ารอบ 15 ก.พ.: ถึง cut-off พุธ 10 ก.พ. 12:00 หลังจากนั้นเข้า 1.1.1 · defect ที่กรรมการเจอ แก้ภายใน 15 วัน (TOR ข้อ 10) ≈ 2 มี.ค. · เอกสาร/Security scan เริ่ม 29 ม.ค. · ข้อรอบ 2 เริ่ม 15 ก.พ.</p>'}
function keydays(){
 return '<div class="sec-head"><h2>วันสำคัญที่ต้องปักหมุด</h2><span class="muted">Code freeze · UAT · แจ้งส่งมอบ · ส่งมอบ · นัดกรรมการตรวจรับ · วันที่ (ร่าง) ถอยหลังจากวันส่ง ต้องยืนยันกับ กฟภ.</span></div><div class="qs-kd">'
 +D.milestones.slice().sort((a,b)=>a.d<b.d?-1:1).filter(m=>m.d>=TODAY).map(m=>'<div class="qs-kr k-'+m.k+'"><b>'+fs(m.d)+'</b><span>'+MI(m.k)+' '+esc(m.t)+'</span></div>').join('')+'</div>'}
const openDue=()=>all.concat(OTI).filter(i=>i.due&&i.k!=='done'&&i.k!=='pending');
function calW(){
 const items=openDue();let h='<div class="qs-cal">';
 for(let w='2026-12-21';w<='2027-05-16';w=add(w,7)){const e=add(w,6),its=items.filter(i=>i.due>=w&&i.due<=e).sort((x,y)=>x.due<y.due?-1:1),ph=D.phases.filter(p=>p.s<=e&&p.e>=w),ms=D.milestones.filter(m=>m.d>=w&&m.d<=e),now=TODAY>=w&&TODAY<=e;
  h+='<div class="qs-w'+(now?' now':'')+'"><div class="qs-wh"><b>'+fs(w)+' – '+fs(e)+'</b>'+(now?'<span class="qs-today">สัปดาห์นี้</span>':'')+'<small>'+(its.length?its.length+' งานต้องเสร็จ':'ไม่มีงานครบกำหนด')+'</small></div><div class="qs-wb">'
  +ms.map(m=>'<div class="qs-ms '+m.k+'">'+MI(m.k)+' '+fs(m.d)+' · '+esc(m.t)+'</div>').join('')
  +ph.map(p=>'<span class="qs-ph" style="--c:'+p.c+'">'+esc(p.t)+'</span>').join('')
  +its.map(i=>'<div class="qs-ch" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'"><u>'+WD[pd(i.due).getUTCDay()]+' '+fs(i.due)+'</u><span>'+esc(i.title)+'</span><small>'+esc(i.flo||'ยังไม่มีการ์ด')+' · '+(i.ep?'Epic '+esc(i.ep)+' · ':'')+esc(i.stage)+' · '+ST[i.k][0]+' '+rnd(i)+'</small>'+rj(i)+who(i)+'</div>').join('')
  +'</div></div>'}
 return h+'</div>'}
function calM(){
 const y=2026+Math.floor((11+cm)/12),mo=(11+cm)%12,first=new Date(Date.UTC(y,mo,1)),dim=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
 const mk=d=>y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 const items=openDue(),inM=items.filter(i=>i.due.slice(0,7)===mk(1).slice(0,7));
 let h='<div class="qs-mc"><div class="qs-mh"><button type="button" class="qs-nav" data-cm="-1" '+(cm<=0?'disabled':'')+' aria-label="เดือนก่อน">‹</button><div><b>'+MON[mo]+' '+(y+543)+'</b><small>'+inM.length+' งานต้องเสร็จในเดือนนี้</small></div><button type="button" class="qs-nav" data-cm="1" '+(cm>=5?'disabled':'')+' aria-label="เดือนถัดไป">›</button></div>';
 h+='<div class="qs-pl">'+D.phases.filter(p=>p.s<=mk(dim)&&p.e>=mk(1)).map(p=>'<span style="--c:'+p.c+'">'+esc(p.t)+' <small>'+fs(p.s)+'–'+fs(p.e)+'</small></span>').join('')+'</div>';
 h+='<div class="qs-dw">'+WD.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="qs-dg">'+'<div class="qs-dc empty"></div>'.repeat(first.getUTCDay());
 for(let d=1;d<=dim;d++){const s=mk(d),its=items.filter(i=>i.due===s),ms=D.milestones.filter(m=>m.d===s),pp=D.phases.filter(p=>p.s<=s&&p.e>=s);
  h+='<div class="qs-dc'+(isOff(s)?' off':'')+(s===TODAY?' today':'')+(selDay===s?' sel':'')+(its.length||ms.length?'':' blank')+'" data-day="'+s+'" tabindex="'+(its.length?0:-1)+'" role="button" aria-label="'+d+' '+MON[mo]+' มี '+its.length+' งานต้องเสร็จ"><div class="qs-dn1"><b>'+d+'</b><small class="qs-wl">'+WD[pd(s).getUTCDay()]+'</small>'+(HOLS.has(s)?'<small class="qs-hl">หยุด</small>':'')+(its.length?'<span class="qs-cn">'+its.length+'</span>':'')+'</div><div class="qs-pb">'+pp.map(p=>'<i style="background:'+p.c+'" title="'+esc(p.t)+'"></i>').join('')+'</div>'
  +ms.map(m=>'<div class="qs-mf '+m.k+'">'+MI(m.k)+' '+esc(m.t)+'</div>').join('')
  +its.slice(0,4).map(i=>'<div class="qs-cc" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'" title="'+esc(i.title)+'"><u>'+esc(i.flo?i.flo.replace('MTD-',''):'—')+'</u> '+esc(i.title)+'</div>').join('')+(its.length>4?'<div class="qs-more">+ อีก '+(its.length-4)+' งาน</div>':'')+'</div>'}
 h+='</div>';
 if(selDay){const its=items.filter(i=>i.due===selDay);h+='<div class="qs-dd"><h3>ต้องเสร็จวันที่ '+fs(selDay)+' ('+its.length+' งาน)</h3><div class="qs-nd">'+(its.map(card).join('')||'<p class="muted">ไม่มีงานครบกำหนดวันนี้</p>')+'</div></div>'}
 else h+='<p class="qs-note">กดวันที่เพื่อดูงานของวันนั้น · แถบสีบนหัวเซลล์ = ช่วงงาน (ร่าง) · 🚩 = วันส่งมอบ · เทา = เสาร์-อาทิตย์/วันหยุด</p>';
 return h+'</div>'}
function render(){
 
 root.innerHTML=reltl()+docsPM()+rcmap()+storymap()+gapall()+flow()+other()+repair()+versions()+roadmap()+keydays()+'<div class="sec-head"><h2>ปฏิทิน: งานไหนต้องเสร็จเมื่อไร</h2><span class="muted">วันที่เป็นร่าง ถอยหลังจากวันส่ง รอทีมยืนยัน</span></div>'
 +'<div class="qs-tg" role="group" aria-label="มุมมองปฏิทิน"><button type="button" data-cmode="w" aria-pressed="'+(cmode==='w')+'" class="'+(cmode==='w'?'on':'')+'">รายสัปดาห์</button><button type="button" data-cmode="m" aria-pressed="'+(cmode==='m')+'" class="'+(cmode==='m'?'on':'')+'">รายเดือน</button></div>'+(cmode==='w'?calW():calM())
 +'<p class="qs-note">ข้อมูลจาก FLO ณ '+fs(D.updated)+' · วันครบกำหนดทุกใบเป็นร่าง รอทีมยืนยัน · ส่งรอบ: P0 29 ม.ค. · P1 15 ก.พ. · P2 6 พ.ค.</p><p class="qs-note">ระบบประเมิน · Safety Inspection อยู่ในปฏิทินแล้ว: ตั้งวันตาม JO1 ในชีต timeline (UC-17 · UC-22) ซึ่งยังไม่ยืนยันกับ กฟภ. · กำลังทำ/รอทำ = รอบ P0 · ยังไม่เข้าบอร์ด = รอบ P2 · ป้าย ↩ = ชื่อการ์ดเกี่ยวกับตีกลับ/ปฏิเสธ/ยกเลิก</p>';
 }
root.addEventListener('click',e=>{const c=e.target.closest('[data-day]');if(c){selDay=selDay===c.dataset.day?'':c.dataset.day;render();return}
 const b=e.target.closest('button');if(!b)return;if(b.dataset.cmode){cmode=b.dataset.cmode;selDay=''}else if(b.dataset.cm){cm=Math.max(0,Math.min(5,cm+Number(b.dataset.cm)));selDay=''}else return;render()});
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-day]')){e.preventDefault();e.target.click()}});
render();
})();
