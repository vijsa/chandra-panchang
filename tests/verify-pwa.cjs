const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../docs/panchang.js'),A=require('../astro-node.cjs');
const now=new Date('2026-12-28T19:21:17Z');
for(const [mode,month] of [['amanta','Margashirsha'],['purnimanta','Pausha']]){
 const d=P.calculate(now,mode);assert.equal(d.masa.name,month);assert.equal(d.tithi,'Shashthi');assert.equal(d.nakshatra,'Purva Phalguni');
}
const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},attributes:{},handlers:{},setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this.handlers[k]=fn},hidden:false});return nodes.get(id)};
const doc={getElementById:node,querySelector:()=>node('themeMeta'),documentElement:{dataset:{}},activeElement:null,addEventListener(){},body:{classList:{toggle(){}}}};
const stored=new Map([['chandra.tradition','purnimanta']]);const sandbox={Panchang:P,Astronomy:A,document:doc,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},navigator:{},Date:class extends Date{constructor(...x){super(...(x.length?x:[now]))}},Intl,console,setInterval(){},setTimeout(){}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync('docs/theme.js','utf8'),sandbox);vm.runInContext(fs.readFileSync('docs/asterisms.js','utf8'),sandbox);vm.runInContext(fs.readFileSync('docs/app.js','utf8'),sandbox);
assert.equal(node('masa').textContent,'Pausha');assert.equal(node('nak').textContent,'Purva Phalguni');
assert(node('wheel').innerHTML.includes('MARGASHIRSHA'));assert(node('wheel').innerHTML.includes('P.PHA'));
assert(node('activeAsterism').innerHTML.includes('<circle'));assert(node('activeAsterism').innerHTML.includes('<path'));
const manifest=JSON.parse(fs.readFileSync('docs/manifest.webmanifest'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');for(const icon of manifest.icons)assert(fs.existsSync('docs/'+icon.src));
const originalWheel=node('wheel').innerHTML, originalNak=node('activeAsterism').innerHTML;
assert.equal(doc.documentElement.dataset.theme,'dark');assert.equal(node('themeToggle').attributes['aria-pressed'],'true');
node('themeToggle').handlers.click();
assert.equal(doc.documentElement.dataset.theme,'light');assert.equal(stored.get('chandra.theme'),'light');assert.equal(node('themeToggle').attributes['aria-pressed'],'false');assert.equal(node('themeMeta').attributes.content,'#f6f8fb');
assert(node('wheel').innerHTML.includes('#e7edf5'));assert(node('wheel').innerHTML.includes('MARGASHIRSHA'));assert(node('wheel').innerHTML.includes('P.PHA'));assert.notEqual(node('activeAsterism').innerHTML,originalNak);assert.equal(node('masa').textContent,'Pausha');assert.equal(node('nak').textContent,'Purva Phalguni');
assert.equal(sandbox.ChandraTheme.read(sandbox.localStorage),'light');assert.equal(sandbox.ChandraTheme.recolor('<rect fill="#090b12"/>','light'),'<rect fill="#f6f8fb"/>');
node('themeToggle').handlers.click();
assert.equal(doc.documentElement.dataset.theme,'dark');assert.equal(node('wheel').innerHTML,originalWheel);assert.equal(node('activeAsterism').innerHTML,originalNak);
const html=fs.readFileSync('docs/index.html','utf8'),sw=fs.readFileSync('docs/sw.js','utf8');for(const a of ['theme.js?v=4','app.js?v=4','styles.css?v=4','horoscope.css?v=4'])assert(html.includes(a)&&sw.includes(a));
console.log('Theme regression checks passed: default dark, light/dark toggle, saved preference, themed wheel, active constellation and export colors.');
console.log('PWA smoke checks passed: live values, full 27-pattern wheel, active asterism, relative install paths.');
