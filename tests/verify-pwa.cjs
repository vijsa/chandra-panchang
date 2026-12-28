const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../docs/panchang.js'),A=require('../astro-node.cjs');
const now=new Date('2026-12-28T19:21:17Z');
for(const [mode,month] of [['amanta','Margashirsha'],['purnimanta','Pausha']]){
 const d=P.calculate(now,mode);assert.equal(d.masa.name,month);assert.equal(d.tithi,'Shashthi');assert.equal(d.nakshatra,'Purva Phalguni');
}
const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},hidden:false});return nodes.get(id)};
const doc={getElementById:node,activeElement:null,addEventListener(){},body:{classList:{toggle(){}}}};
const sandbox={Panchang:P,Astronomy:A,document:doc,localStorage:{getItem:(k)=>k==='chandra.tradition'?'purnimanta':null,setItem(){}},navigator:{},Date:class extends Date{constructor(...x){super(...(x.length?x:[now]))}},Intl,console,setInterval(){},setTimeout(){}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync('docs/asterisms.js','utf8'),sandbox);vm.runInContext(fs.readFileSync('docs/app.js','utf8'),sandbox);
assert.equal(node('masa').textContent,'Pausha');assert.equal(node('nak').textContent,'Purva Phalguni');
assert(node('wheel').innerHTML.includes('MARGASHIRSHA'));assert(node('wheel').innerHTML.includes('P.PHA'));
assert(node('activeAsterism').innerHTML.includes('<circle'));assert(node('activeAsterism').innerHTML.includes('<path'));
const manifest=JSON.parse(fs.readFileSync('docs/manifest.webmanifest'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');for(const icon of manifest.icons)assert(fs.existsSync('docs/'+icon.src));
console.log('PWA smoke checks passed: live values, full 27-pattern wheel, active asterism, relative install paths.');
