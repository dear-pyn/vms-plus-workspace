import json
d=open('overhaul-quest-data.json').read()
js="/* แผนที่เควส Overhaul · สร้างโดย docs/overhaul-quest/assemble.py */\n{const st=document.createElement('style');st.textContent="+json.dumps(open('quest.css').read())+";document.head.appendChild(st);}\nwindow.OV_QUEST="+d+";\n"+open('quest-code.js').read()
open('../../tools/hub/overhaul-quest.js','w').write(js);print(len(js))
