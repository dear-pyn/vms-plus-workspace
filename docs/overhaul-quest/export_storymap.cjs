// รันจาก tools/hub: node ../../docs/overhaul-quest/export_storymap.js → tools/story-map-plugin/data.json
const fs=require('fs');
const cd=fs.readFileSync('index.html','utf8').match(/<script id="card-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const root={innerHTML:'',addEventListener(){},querySelector(){return null},querySelectorAll(){return []},contains(){return false}};
const el=()=>({style:{},appendChild(){},set textContent(v){}});
global.window={};global.document={getElementById:i=>i==='card-data'?{textContent:cd}:(i==='tq-root'?root:{innerHTML:'',addEventListener(){},querySelector(){return null},querySelectorAll(){return []},contains(){return false},appendChild(){}}),createElement:el,head:{appendChild(){}},body:{},activeElement:null};
eval(fs.readFileSync('overhaul-quest.js','utf8').replace(/^\{const st=[\s\S]*?\}\nwindow/,'window'));
eval(fs.readFileSync('overhaul-team.js','utf8'));
const d=window.__smExport();d.exported=new Date().toISOString().slice(0,10);
fs.mkdirSync('../story-map-plugin',{recursive:true});
fs.writeFileSync('../story-map-plugin/data.json',JSON.stringify(d));
console.log('items',d.items.length);
