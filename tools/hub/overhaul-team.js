/* มุมมองทีม: เส้นทาง E2E + วันสำคัญ + ปฏิทิน · สร้างโดย build_team.py */
(()=>{
const D=window.OV_QUEST,root=document.getElementById('tq-root');
if(!D||!root)return;
const NICK=(()=>{try{return JSON.parse(document.getElementById('card-data').textContent).nick||{}}catch(e){return window.OV_NICK||{}}})();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={done:['เสร็จแล้ว','#067647','#ECFDF3'],deploy:['รอทดสอบ','#3538CD','#EEF4FF'],doing:['กำลังทำ','#B54708','#FFFAEB'],proto:['ต้นแบบเสร็จ · ยังไม่เข้า dev','#A80689','#FFF5FD'],todo:['เป็นการ์ดแล้ว · รอทำ','#475467','#F2F4F7'],nocard:['ยังไม่เป็นการ์ด','#D92D20','#FEF3F2'],pending:['รอตัดสิน/รอลูกค้า','#667085','#fff'],back:['ยังไม่เข้าบอร์ด','#667085','#F2F4F7']};
D.items.forEach(i=>{i.k=i.pending?'pending':(i.state==='off'?'todo':i.state)});
const GK=k=>(k==='deploy'||k==='proto')?'doing':k;
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10),add=(s,n)=>iso(new Date(pd(s).getTime()+n*864e5));
const TODAY=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const fs=s=>{const d=pd(s);return d.getUTCDate()+' '+MON[d.getUTCMonth()]};
const HOLS=new Set(['2026-12-31','2027-01-01','2027-04-06','2027-04-13','2027-04-14','2027-04-15','2027-05-03','2027-05-04']);
const isOff=s=>{const w=pd(s).getUTCDay();return w===0||w===6||HOLS.has(s)};
const MI=k=>({ship:'🚩',end:'🏁',freeze:'🧊',uat:'🧪',ntf:'📣',cmt:'👥'}[k]||'🚩');
const DLN={D1:'ส่ง 29 ม.ค.',D2:'ส่ง 15 ก.พ.',D3:'ส่ง 6 พ.ค.',D4:'หลังส่งมอบ'};
const floA=k=>'<a target="_blank" rel="noopener" href="https://flo.odt.co.th/products/205/items/'+esc(k.replace('MTD-',''))+'">'+esc(k)+'</a>';
NICK.A=NICK.A||'Anu';
const AV=(()=>{try{return JSON.parse(document.getElementById('card-data').textContent).avatar||{}}catch(e){return {}}})();
const who=i=>i.who&&i.who.length?'<span class="qs-who">'+i.who.map(l=>'<span class="qs-av">'+(AV[l]?'<img src="'+esc(AV[l])+'" alt="" onerror="this.remove()">':'')+'<b>'+esc((NICK[l]||l)[0])+'</b></span><span>'+esc(NICK[l]||l)+'</span>').join(' ')+'</span>':'<span class="qs-noas">'+(i.flo?'การ์ดยังไม่มี assignee':'ยังไม่มีผู้รับ')+'</span>';
const rnd=i=>i.dl&&DLN[i.dl]?'<span class="qs-pr p'+(+i.dl[1]-1)+'">'+DLN[i.dl]+'</span>':'';
const RCX=[['rc.2','2027-01-04','#3538CD','#EEF4FF'],['rc.3','2027-01-15','#067647','#ECFDF3'],['rc.4','2027-01-29','#B54708','#FFFAEB']];
const rcOf=i=>{if(i.k==='done')return ['done'];if(i.k==='pending')return ['wait'];if(!i.due||i.dl==='D3'||i.dl==='D4'||i.dl==='W'||i.k==='back')return ['later'];const r=RCX.find(x=>i.due<=x[1]);return r?[r[0]]:['over']};
const RCL={done:['เสร็จแล้ว · อยู่ใน main (rc.1)','#067647','#ECFDF3'],'rc.2':['rc.2 · 4 ม.ค.','#3538CD','#EEF4FF'],'rc.3':['rc.3 · 15 ม.ค.','#067647','#ECFDF3'],'rc.4':['rc.4 · 29 ม.ค.','#B54708','#FFFAEB'],over:['เกิน feature freeze 29 ม.ค. · ต้องย้ายวันหรือตัด','#B42318','#FEF3F2'],later:['ไม่เข้า 1.1.0 · รอบ 6 พ.ค. หรือหลังจากนั้น','#475467','#F2F4F7'],wait:['รอตัดสิน/รอ กฟภ. · ยังไม่เข้ารุ่นไหน','#667085','#F2F4F7']};
const rcTag=i=>{const r=rcOf(i)[0],l=RCL[r];return r==='done'?'':'<span class="qs-ph2" style="background:'+l[2]+';color:'+l[1]+';border-color:'+l[1]+'55" title="'+esc(l[0])+'">→ '+esc(r==='over'?'เกิน freeze':r==='later'?'หลัง 1.1.0':r==='wait'?'รอตัดสิน':r)+'</span>'};
const card=i=>'<div class="qs-c k-'+GK(i.k)+'" style="--c:'+ST[GK(i.k)][1]+';--bg:'+ST[GK(i.k)][2]+'">'+(i.ep?'<span class="qs-ep">Epic · '+esc(i.ep)+' <u>'+esc(i.epk)+'</u></span>':'')+'<div class="qs-ct"><span class="qs-pill">'+ST[i.k][0]+'</span>'+rnd(i)+rcTag(i)+(i.flo?phTag(i.flo):'')+rj(i)+'</div><b>'+esc(i.title)+'</b><small>'+(i.flo?floA(i.flo):'<span class="qs-nc">ยังไม่มีการ์ด</span>')+'</small>'+who(i)+''+(i.due?'<em>เสร็จภายใน '+fs(i.due)+' <i>(ร่าง)</i></em>':'')+'</div>';
let cmode='w',cm=0,selDay='';
const all=D.items;
const RO={D1:1,D2:2,D3:3,D4:4},ro=i=>i.k==='pending'?9:(RO[i.dl]||5);
const pri=(x,y)=>ro(x)-ro(y)||((x.due||'9')<(y.due||'9')?-1:(x.due||'9')>(y.due||'9')?1:0)||((x.rank||999)-(y.rank||999));
const dur=i=>i.done?'เสร็จ '+fs(i.done):'';
const dcard=i=>'<div class="qs-c qs-dcard"><div class="qs-ct"><span class="qs-pill">เสร็จแล้ว</span></div><b>'+esc(i.title)+'</b><small>'+(i.flo?floA(i.flo):'ไม่มีการ์ดใน FLO')+'</small>'+who(i)+(dur(i)?'<em>'+dur(i)+'</em>':'')+'</div>';
function flow(){
 let h='<div class="sec-head"><h2>เส้นทาง E2E ของ Overhaul</h2><span class="muted">แต่ละขั้นเรียงตามลำดับความสำคัญ · กรอบประแดง = ยังไม่เป็นการ์ด</span></div>'
 +'<p class="qs-note qs-sortnote"><b>เรียงยังไง:</b> ① รอบส่งมอบ <span class="qs-pr p0">P0 ส่ง 29 ม.ค.</span> → <span class="qs-pr p1">P1 ส่ง 15 ก.พ.</span> → <span class="qs-pr p2">P2 ส่ง 6 พ.ค.</span> → หลังส่งมอบ ② ถ้ารอบเดียวกัน เรียงตามวันครบกำหนด (ร่าง) ก่อนหลัง ③ รอตัดสินอยู่ท้ายสุด · เลขในวงกลม = ลำดับที่ควรทำ · สีป้ายบอกสถานะ</p><div class="qs-lanes">';
 D.stages.forEach((s,ix)=>{const a=all.filter(i=>i.stage===s.name),dn=a.filter(i=>i.k==='done').sort((x,y)=>(y.done||'')<(x.done||'')?-1:1),op=a.filter(i=>i.k!=='done').sort(pri),nc=a.filter(i=>i.k==='nocard').length,p=a.length?Math.round(dn.length/a.length*100):0;
  h+='<section class="qs-lane"><div class="qs-lh"><span class="qs-dot" style="background:'+(nc?'#D92D20':(op.length?'#B54708':'#067647'))+'">'+(ix+1)+'</span><div><b>'+esc(s.name)+'</b><small>เสร็จ '+dn.length+'/'+a.length+' ใบ'+(nc?' · <u>ยังไม่เป็นการ์ด '+nc+'</u>':'')+'</small></div><div class="qs-sb"><i style="width:'+p+'%"></i></div></div>'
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
const ocard=(i,c)=>'<div class="qs-c" style="--c:'+OS[i.s][1]+';--bg:'+OS[i.s][2]+'">'+epTag(c)+'<div class="qs-ct"><span class="qs-pill">'+OS[i.s][0]+'</span>'+phTag(i.k)+'</div><b>'+esc(i.t)+'</b><small>'+floA(i.k)+'</small>'+who({who:i.w?[i.w]:[],flo:i.k})+'</div>';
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
 {id:'R1',t:'Release 1 · ส่งมอบ 29 ม.ค. (P0)',dl:'D1',c:'#3538CD',st:[
  ['2026-12-24','2026-12-24','uat','🏷 1.1.0-rc.1 = build ปัจจุบันบน main (ยังไม่มี tag)'],
  ['2027-01-04','2027-01-04','uat','🏷 1.1.0-rc.2 (หลังปีใหม่) · ขึ้น UAT ให้ QA เทสรอบแรก'],
  ['2026-12-28','2027-01-15','dev','ทำงานให้ครบ scope รอบ 1 (การ์ดรีวิว v3 + ข้อที่ขาดของ JO1) · เหลือเวลา dev จริงถึงวัน code freeze'],
  ['2027-01-13','2027-01-15','test','Performance / Load test'],
  ['2027-01-15','2027-01-15','uat','🧊 Code freeze = 1.1.0-rc.3 (P0 ครบ · ล็อก scope ส่ง 15 ก.พ.) + ขึ้น UAT (build #1) · ส่งหนังสือนัดกรรมการตรวจรับ'],
  ['2027-01-18','2027-01-22','uat','🧪 UAT กับ กฟภ. · เริ่ม "รับ defect" จากผลทดสอบ'],
  ['2027-01-22','2027-01-22','def','✂️ ตัดรอบรับ defect เข้า R1 (cut-off) · UAT ลงนาม · 📣 แจ้งกำหนดส่งมอบ กฟภ. ล่วงหน้า 5 วันทำการ'],
  ['2027-01-19','2027-01-27','def','🛠 เริ่มแก้ defect ทันทีที่เจอ · ขึ้น UAT build #2 (แก้ defect) 25 ม.ค. · SIT/regression 22–28 ม.ค.'],
  ['2027-01-29','2027-01-29','rel','🚩 Release R1 · ส่งมอบ (ถ้ายังส่ง · ถ้าไม่ส่ง = checkpoint rc.4 + ตัด release/1.1) (Hard copy + Thumb drive + Git + Source + Time Sheet)'],
  ['2027-02-02','2027-02-02','cmt','👥 กรรมการตรวจรับ R1 · defect ที่กรรมการเจอ ต้องแก้ภายใน 15 วัน (ข้อ 10) ≈ 17 ก.พ. ออกไปกับ R2'],
 ]},
 {id:'R2',t:'Release 2 · ส่งมอบ จ. 15 ก.พ. = 1.1.0 (P1 · เอกสาร + ทดสอบ)',dl:'D2',c:'#B54708',st:[
  ['2027-01-25','2027-02-12','dev','จัดทำเอกสารส่งมอบ + Security scan (Fortify SCA / Black Duck / WebInspect) · เริ่มต่อจาก R1 ไม่รอส่งมอบ'],
  ['2027-01-29','2027-01-29','uat','🧊 Feature freeze + migration freeze = 1.1.0-rc.4 · ตัด release/1.1 (BE+FE) · main เปิดต่อสำหรับรอบ 6 พ.ค.'],
  ['2027-02-05','2027-02-05','uat','🧊 Code freeze = 1.1.0-rc.5 บน release/1.1 · 📣 แจ้งส่งมอบ 5 วันทำการ · นัดกรรมการ · หลังนี้รับเฉพาะ defect High/Critical'],
  ['2027-02-08','2027-02-11','uat','🧪 UAT บน rc.5 · rc.6 อ 9 ก.พ. (แก้ defect) · รับ defect ถึง พุธ 10 ก.พ. 12:00 (cut-off) · พฤ 11 ก.พ. ลงนาม'],
  ['2027-02-08','2027-02-12','def','🛠 แก้ defect จาก UAT รอบนี้ บน release/1.1 แล้ว merge กลับ main ทุกครั้ง + defect ของกรรมการ R1 (≈ ก่อน 17 ก.พ.)'],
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
 ['1.1.0-rc.1 ถึง rc.7','รอบ 15 ก.พ.: rc.1 ปัจจุบัน (24 ธ.ค.) · rc.2 หลังปีใหม่ (4 ม.ค.) · rc.3 15 ม.ค. · rc.4 29 ม.ค. · rc.5 5 ก.พ. (code freeze) · rc.6 9 ก.พ. · rc.7 11 ก.พ. ถ้าจำเป็น','rc.4 ตัด release/1.1'],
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
  +p.cols.map(c=>c.steps.map(s=>'<div class="qs-c k-'+(s[2]?'nocard':'todo')+'" style="--c:'+(s[2]?'#D92D20':'#475467')+';--bg:'+(s[2]?'#FEF3F2':'#F2F4F7')+'"><div class="qs-ct"><span class="qs-pill">'+esc(s[0])+(s[3]?' · ตัดสินใจ':'')+'</span></div><b>'+esc(s[1])+'</b>'+(c.st.length?'<small>สถานะ: '+esc(c.st.join(' / '))+'</small>':'')+'</div>').join('')).join('')+'</div></section>'}).join('');
 return '<div class="sec-head"><h2>เส้นทาง E2E ของงานซ่อม</h2><span class="muted">จาก journey งานซ่อม · กรอบแดง = ยังไม่มี/ไม่ตรงในระบบ (มี ⚠)</span></div><p class="qs-note"><b>งานซ่อมยังไม่มีการ์ดใน FLO เลย</b> (ไม่มี epic งานซ่อมในบอร์ด) · แผน 48 การ์ดร่างยังไม่ได้สร้าง · '+tot+' ขั้น · '+warn+' จุดที่ต้องตัดสิน/สร้างการ์ด (G3–G7 · MTD ยังไม่มี) · ฉบับร่างรอเจ้าของงานทบทวน · '+esc(R.rev)+'</p><div class="qs-lanes">'+ph+'</div>'}
function reltl(){
 const K={meet:['🤝','นัดลูกค้า','#B42318','#FEF3F2'],freeze:['🧊','Freeze','#3538CD','#EEF4FF'],defect:['🐞','Defect','#B54708','#FFFAEB'],sign:['✍️','Sign-off','#067647','#ECFDF3'],tag:['🏷','Tag รุ่น','#6941C6','#F4EBFF'],rel:['🚩','ส่งมอบ','#A80689','#FFF5FD'],cmt:['👥','กรรมการ','#475467','#F2F4F7'],dev:['🛠','ทีม','#475467','#F2F4F7']};
 // [วัน, ชนิด, ป้ายสั้นในปฏิทิน, หัวข้อเต็ม, รายละเอียด, รุ่น, ต้องนัด กฟภ.]
 const E=[
 ['2026-12-24','dev','rc.1 (ปัจจุบัน)','rc.1 · build ปัจจุบันบน main','รุ่นตั้งต้นของรอบ 15 ก.พ. · ยังไม่มี tag (CI ยังไม่รับ -rc)','rc.1',0],
 ['2026-12-28','meet','ยืนยัน scope','ยืนยัน scope รอบ 15 ก.พ. กับ กฟภ./เจ้าของงาน','ตอบ: PEA deploy PROD กี่วันทำการ · รับส่งจันทร์ 15 ก.พ. · ยังต้องส่ง 29 ม.ค. ไหม · Dev 8 หรือ 9','',1],
 ['2027-01-04','dev','rc.2 หลังปีใหม่','ออก rc.2 วันแรกหลังปีใหม่','รวมงานที่ merge ช่วงปีใหม่ ขึ้น UAT ให้ QA เริ่มเทสรอบแรก','rc.2',0],
 ['2027-01-15','freeze','ล็อก scope','ล็อก scope · P0 ครบ','CR หลังวันนี้ = ต้องสลับของออกเท่า MD · แจ้ง กฟภ. รายการที่จะส่ง 15 ก.พ.','rc.3',1],
 ['2027-01-22','dev','ตัดรอบ P1','ตัดรอบเริ่มการ์ด P1','การ์ดที่ยังไม่เริ่ม = ไปรอบถัดไป (6 พ.ค.)','',0],
 ['2027-01-29','freeze','Feature freeze','Feature freeze + Migration freeze','ตัด release/1.1 (BE+FE) · เริ่ม Security scan · ส่งสคริปต์ UAT + ข้อมูลเดโมให้ กฟภ. เตรียม','rc.4',1],
 ['2027-02-05','freeze','Code freeze · แจ้งส่งมอบ','Code freeze + 📣 แจ้งส่งมอบอย่างเป็นทางการ','ส่งหนังสือแจ้งส่งมอบ (ล่วงหน้า 5 วันทำการ ช้าสุด 8 ก.พ.) + หนังสือนัดกรรมการ + นัด UAT · หลังนี้รับเฉพาะ defect High/Critical','rc.5',1],
 ['2027-02-08','meet','เริ่ม UAT','เริ่ม UAT กับ กฟภ. (kick-off)','UAT 8–11 ก.พ. บน rc.5 · นัดทบทวน defect ท้ายวันทุกวัน','',1],
 ['2027-02-09','defect','รีวิว defect','ออก rc.6 (แก้ defect รอบแรก)','ทบทวน defect กับ กฟภ. ท้ายวัน','rc.6',1],
 ['2027-02-10','defect','Defect cut-off 12:00','Defect cut-off 12:00 + ประชุมคัด defect','ก่อนเที่ยง = เข้ารอบนี้ · หลังเที่ยง/ไม่ร้ายแรง → 1.1.1 · ตกลงกับ กฟภ. ว่าข้อไหนต้องแก้ก่อนลงนาม','',1],
 ['2027-02-11','sign','UAT Sign-off','UAT Sign-off (กฟภ. ลงนาม)','ออก rc.7 ถ้ายังมีรายการที่ต้องแก้ก่อนลงนาม','rc.7',1],
 ['2027-02-12','tag','tag 1.1.0','tag 1.1.0 + ยื่นขอ deploy PROD','tag บน SHA เดียวกับ rc ที่ลงนาม ห้ามมีโค้ดใหม่ · เริ่มแพ็กเอกสาร','1.1.0',0],
 ['2027-02-15','rel','ส่งมอบ 1.1.0','PVT เช้า + ส่งมอบ','ส่งมอบรอบ 15 ก.พ. (วันจันทร์)','1.1.0',1],
 ['2027-02-16','cmt','กรรมการตรวจรับ','กรรมการตรวจรับ','นัดกับ กฟภ. · defect ที่เจอแก้ภายใน 15 วัน','',1],
 ['2027-03-02','defect','แก้ defect ครบ 15 วัน','ครบกำหนดแก้ defect ของกรรมการ (15 วัน)','ออก 1.1.1 จาก release/1.1 แล้ว merge กลับ main','1.1.1',0]];
 const cust=E.filter(e=>e[6]),by={};E.forEach(e=>(by[e[0]]=by[e[0]]||[]).push(e));
 const UAT=d=>d>='2027-02-08'&&d<='2027-02-11',MD=['จ','อ','พ','พฤ','ศ','ส','อา'];
 let h='<div class="sec-head"><h2>ปฏิทินส่งมอบ 15 ก.พ. (1.1.0)</h2><span class="muted">วันที่เป็นร่าง ต้องยืนยันกับ กฟภ. · 🤝 = ต้องนัด/แจ้ง กฟภ.</span></div>'
 +'<div class="qs-note" style="background:#FEF3F2;border-color:#FECDCA;color:#B42318"><b>ต้องนัด/แจ้ง กฟภ. '+cust.length+' ครั้ง:</b> '+cust.map(e=>WD[pd(e[0]).getUTCDay()]+' '+fs(e[0])).join(' · ')+'</div>'
 +'<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;margin:8px 0">'+Object.values(K).filter((k,i)=>i<7).map(k=>'<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border-radius:3px;background:'+k[2]+'"></i>'+k[0]+' '+k[1]+'</span>').join('')+'<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border-radius:3px;background:#ECFDF3;border:1px solid #ABEFC6"></i>ช่วง UAT</span></div>'
 +'<div style="overflow-x:auto"><div style="min-width:860px;border:1px solid #D0D5DD;border-radius:10px;overflow:hidden;background:#fff">'
 +'<div style="display:grid;grid-template-columns:repeat(7,1fr);background:#F2F4F7;font-weight:600;font-size:12.5px;text-align:center">'+MD.map((d,i)=>'<div style="padding:6px;border-left:1px solid #D0D5DD'+(i>4?';color:#98A2B3':'')+'">'+d+'</div>').join('')+'</div>';
 for(let w='2026-12-21';w<='2027-03-07';w=add(w,7)){
  h+='<div style="display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid #D0D5DD">';
  for(let i=0;i<7;i++){const d=add(w,i),dt=pd(d),we=i>4,hol=HOLS.has(d),ev=by[d]||[],isT=d===TODAY,uat=UAT(d)&&!we;
   h+='<div style="min-height:92px;border-left:1px solid #D0D5DD;padding:4px 5px;display:flex;flex-direction:column;gap:3px;background:'+(uat?'#ECFDF3':(we||hol)?'#F9FAFB':'#fff')+(isT?';outline:2px solid #A80689;outline-offset:-2px':'')+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px;'+(we||hol?'color:#98A2B3':'')+'">'+(dt.getUTCDate()===1||d===w&&i===0&&false?MON[dt.getUTCMonth()]+' ':'')+dt.getUTCDate()+(dt.getUTCDate()===1||d==='2026-12-21'?' <small style="font-weight:400">'+MON[dt.getUTCMonth()]+'</small>':'')+'</b>'+(hol?'<small style="color:#067647">หยุด</small>':'')+'</div>'
   +ev.map(e=>{const k=K[e[1]];return '<div title="'+esc(e[3]+' — '+e[4])+'" style="font-size:11.5px;line-height:1.3;background:'+k[3]+';border-left:4px solid '+k[2]+';border-radius:4px;padding:2px 5px"><b style="color:'+k[2]+'">'+k[0]+' '+esc(e[2])+'</b>'+(e[5]?'<br><span style="font-weight:700">'+esc(e[5].indexOf('.')<0||e[5][0]==='r'?(e[5][0]==='r'?'1.1.0-'+e[5]:e[5]):e[5])+'</span>':'')+(e[6]?' <span style="color:#B42318;font-weight:700">· นัด กฟภ.</span>':'')+'</div>'}).join('')+'</div>'}
  h+='</div>'}
 h+='</div></div>';
 h+='<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">รายละเอียดแต่ละวัน</summary><div style="display:grid;gap:6px;margin-top:8px">'+E.map(e=>{const k=K[e[1]];return '<div style="border-left:5px solid '+k[2]+';background:'+k[3]+';border-radius:6px;padding:6px 10px;font-size:13px"><b>'+WD[pd(e[0]).getUTCDay()]+' '+fs(e[0])+' · '+k[0]+' '+esc(e[3])+'</b>'+(e[5]?' <span class="qs-ph2 ph-uat">'+esc(e[5])+'</span>':'')+(e[6]?' <span class="qs-pr p0">ต้องนัด/แจ้ง กฟภ.</span>':'')+'<div class="muted">'+esc(e[4])+'</div></div>'}).join('')+'</div></details>';
 return h}
function rcmap(){
 const L=all.concat(OTI),G={};L.forEach(i=>{const r=rcOf(i)[0];(G[r]=G[r]||[]).push(i)});
 const order=['rc.2','rc.3','rc.4','over','later','wait','done'];
 const nc=a=>a.filter(i=>i.k==='nocard').length;
 let h='<div class="sec-head"><h2>อะไรอยู่ใน rc ไหน</h2><span class="muted">จัดตามวัน "เสร็จภายใน (ร่าง)" ของแต่ละการ์ด ถ้าเสร็จไม่เกินวันตัดของ rc ก็เข้า rc นั้น · ยังไม่ผ่านทีม dev</span></div>'
 +'<p class="qs-note"><b>วิธีจัด:</b> การ์ดเข้า rc แรกที่วันตัดมาถึงหลังการ์ดเสร็จ · rc.2 4 ม.ค. · rc.3 15 ม.ค. · rc.4 29 ม.ค. (feature freeze) · rc.5 5 ก.พ. รับเฉพาะ fix ไม่มีฟีเจอร์ใหม่ · การ์ดที่ยังไม่มีใน FLO ต้องสร้างก่อนถึงจะเข้ารุ่นได้</p>'
 +'<div class="qs-dl">';
 order.forEach(r=>{const a=(G[r]||[]).slice().sort((x,y)=>(x.due||'9')<(y.due||'9')?-1:1),l=RCL[r];
  h+='<div class="qs-dv" style="border-top:5px solid '+l[1]+'"><div class="qs-dvh"><b>'+esc(l[0])+'</b></div><div class="qs-dvp"><b style="color:'+l[1]+'">'+a.length+'</b><small>ใบ'+(nc(a)?' · ยังไม่เป็นการ์ด '+nc(a):'')+'</small></div>'
  +(a.length?'<details'+(r==='over'||r==='rc.2'?' open':'')+'><summary style="cursor:pointer;font-size:13px">ดูรายการ</summary><ul style="max-height:320px;overflow:auto;margin:6px 0 0;padding-left:16px;display:grid;gap:3px;font-size:12.5px">'+a.map(i=>'<li>'+(i.due?'<b>'+fs(i.due)+'</b> ':'')+(i.flo?floA(i.flo):'<span class="qs-nc">ไม่มีการ์ด</span>')+' '+esc(i.title.length>60?i.title.slice(0,60)+'…':i.title)+'</li>').join('')+'</ul></details>':'')+'</div>'});
 return h+'</div>'}
function roadmap(){
 const open=all.concat(OTI).filter(i=>i.k!=='done'&&i.k!=='pending'&&i.dl);
 let h='<div class="sec-head"><h2>Road map: ขึ้น UAT → แก้ defect → Release</h2><span class="muted">วันที่ทั้งหมดเป็นร่างถอยหลังจากวันส่งมอบ ต้องยืนยันกับ กฟภ. · วันที่ใน milestone ใช้ชุดเดียวกับ "วันสำคัญที่ต้องปักหมุด"</span></div><div class="qs-rm">';
 ROAD.forEach(r=>{const n=open.filter(i=>i.dl===r.dl).length;
  h+='<section class="qs-rr" style="--c:'+r.c+'"><div class="qs-rh"><b>'+esc(r.t)+'</b><small>งานค้างตั้งใจเข้ารอบนี้ '+n+' ใบ (ในหน้านี้)</small></div>'
  +r.st.map(s=>{const k=RK[s[2]],a=s[0],b=s[1],pass=b<TODAY;return '<div class="qs-rs'+(pass?' past':'')+'" style="--c:'+k[1]+';--bg:'+k[2]+'"><span class="qs-rd">'+(a===b?fs(a):fs(a)+' – '+fs(b))+'</span><span class="qs-rk2">'+k[0]+'</span><span class="qs-rt">'+esc(s[3])+'</span></div>'}).join('')+'</section>'});
 return h+'</div><p class="qs-note">เริ่มแก้ defect: ทันทีที่ UAT เจอ (R1 เริ่ม 19 ม.ค.) · รับ defect เข้ารอบ: ถึงวัน cut-off ของแต่ละรอบ หลังจากนั้นเข้ารอบถัดไป · defect ที่กรรมการเจอ แก้ภายใน 15 วัน (TOR ข้อ 10) · งานใหม่เริ่มต่อ: เอกสาร/Security scan 25 ม.ค. · ข้อรอบ 2 เริ่ม 15 ก.พ.</p>'}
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
 
 root.innerHTML=reltl()+rcmap()+flow()+other()+repair()+versions()+roadmap()+keydays()+'<div class="sec-head"><h2>ปฏิทิน: งานไหนต้องเสร็จเมื่อไร</h2><span class="muted">วันที่เป็นร่าง ถอยหลังจากวันส่ง รอทีมยืนยัน</span></div>'
 +'<div class="qs-tg" role="group" aria-label="มุมมองปฏิทิน"><button type="button" data-cmode="w" aria-pressed="'+(cmode==='w')+'" class="'+(cmode==='w'?'on':'')+'">รายสัปดาห์</button><button type="button" data-cmode="m" aria-pressed="'+(cmode==='m')+'" class="'+(cmode==='m'?'on':'')+'">รายเดือน</button></div>'+(cmode==='w'?calW():calM())
 +'<p class="qs-note">ข้อมูลจาก FLO ณ '+fs(D.updated)+' · วันครบกำหนดทุกใบเป็นร่าง รอทีมยืนยัน · ส่งรอบ: P0 29 ม.ค. · P1 15 ก.พ. · P2 6 พ.ค.</p><p class="qs-note">ระบบประเมิน · Safety Inspection อยู่ในปฏิทินแล้ว: ตั้งวันตาม JO1 ในชีต timeline (UC-17 · UC-22) ซึ่งยังไม่ยืนยันกับ กฟภ. · กำลังทำ/รอทำ = รอบ P0 · ยังไม่เข้าบอร์ด = รอบ P2 · ป้าย ↩ = ชื่อการ์ดเกี่ยวกับตีกลับ/ปฏิเสธ/ยกเลิก</p>';
 }
root.addEventListener('click',e=>{const c=e.target.closest('[data-day]');if(c){selDay=selDay===c.dataset.day?'':c.dataset.day;render();return}
 const b=e.target.closest('button');if(!b)return;if(b.dataset.cmode){cmode=b.dataset.cmode;selDay=''}else if(b.dataset.cm){cm=Math.max(0,Math.min(5,cm+Number(b.dataset.cm)));selDay=''}else return;render()});
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-day]')){e.preventDefault();e.target.click()}});
render();
})();
