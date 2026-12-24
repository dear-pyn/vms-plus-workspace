# หน้ามุมมองทีม: เส้นทาง E2E + วันสำคัญ + ปฏิทิน -> tools/hub/overhaul-team.html (ไฟล์เดียว เปิดได้เลย)
import json,re
hub=open('../../tools/hub/index.html').read()
root_css=re.search(r':root\{.*?\n\}',hub,re.S).group(0)
nick=json.loads(re.search(r'<script id="card-data" type="application/json">(.*?)</script>',hub,re.S).group(1))['nick']
data=open('overhaul-quest-data.json').read()
html='''<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Overhaul · มุมมองทีม</title>
<style>%s
*{box-sizing:border-box}body{margin:0;background:var(--gray-50);color:var(--gray-900);font-family:var(--font);font-size:15px;line-height:1.6}
h1,h2,h3{margin:0;line-height:1.3;font-weight:600}h2{font-size:20px}h1{font-size:26px;font-weight:700}a{color:var(--brand-900)}.muted{color:var(--gray-600)}
.sec-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:28px 0 12px}
header{background:linear-gradient(100deg,var(--brand-950),var(--brand-900) 55%%,var(--brand-800));color:#fff;padding:20px 0}
.inner{max-width:1180px;margin:0 auto;padding:0 16px}main{padding-bottom:48px}
button{font:inherit}
%s</style></head><body><header><div class="inner"><h1>Overhaul · มุมมองทีม</h1><div>เส้นทาง E2E · วันสำคัญ · ปฏิทินงานที่ต้องเสร็จ</div></div></header>
<main class="inner"><div id="tq-root"></div></main>
<script>window.OV_QUEST=%s;window.OV_NICK=%s;</script><script>%s</script></body></html>'''%(root_css,open('quest.css').read(),data,json.dumps(nick,ensure_ascii=False),open('team-code.js').read().replace('__OTHER__',open('ov-other.json').read()).replace('__COL__',open('ov-col.json').read()).replace('__REPAIR__',open('repair-e2e.json').read()).replace('__GAP__',open('gap-rc.json').read()))
open('../../tools/hub/overhaul-team.html','w').write(html);print(len(html))

# สำหรับแท็บในฮับ: ใช้ team-code.js ตรง ๆ (ข้อมูลมาจาก overhaul-quest.js)
open('../../tools/hub/overhaul-team.js','w').write(open('team-code.js').read().replace('__OTHER__',open('ov-other.json').read()).replace('__COL__',open('ov-col.json').read()).replace('__REPAIR__',open('repair-e2e.json').read()).replace('__GAP__',open('gap-rc.json').read()))
