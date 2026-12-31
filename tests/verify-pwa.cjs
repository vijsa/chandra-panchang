const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const P=require('../docs/panchang.js'),A=require('../astro-node.cjs');
const now=new Date('2026-12-28T19:21:17Z');
for(const [mode,month] of [['amanta','Margashirsha'],['purnimanta','Pausha']]){
 const d=P.calculate(now,mode);assert.equal(d.masa.name,month);assert.equal(d.tithi,'Shashthi');assert.equal(d.nakshatra,'Purva Phalguni');
}
const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,{style:{},classList:{toggle(){}},attributes:{},handlers:{},setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this.handlers[k]=fn},hidden:false});return nodes.get(id)};
const doc={getElementById:node,querySelector:()=>node('themeMeta'),documentElement:{dataset:{}},activeElement:null,addEventListener(){},body:{classList:{toggle(){}}}};
const stored=new Map([['chandra.tradition','purnimanta']]);const sandbox={Panchang:P,Astronomy:A,document:doc,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},navigator:{},Date:class extends Date{constructor(...x){super(...(x.length?x:[now]))}},Intl,console,setInterval(){},setTimeout(){}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync('docs/theme.js','utf8'),sandbox);for(const f of ['asterisms.js','moon-photo-data.js','moon-visual.js'])vm.runInContext(fs.readFileSync('docs/'+f,'utf8'),sandbox);vm.runInContext(fs.readFileSync('docs/app.js','utf8'),sandbox);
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
const html=fs.readFileSync('docs/index.html','utf8'),sw=fs.readFileSync('docs/sw.js','utf8');for(const a of ['theme.js?v=4','app.js?v=5','styles.css?v=5','horoscope.css?v=5'])assert(html.includes(a)&&sw.includes(a));
console.log('Theme regression checks passed: default dark, light/dark toggle, saved preference, themed wheel, active constellation and export colors.');
assert(node('wheel').innerHTML.includes('photographic-moon'));assert(!node('wheel').innerHTML.includes('Moon photo: Off'));assert(node('moonMarkerLabel').textContent.startsWith('Moon sign · '));assert(node('sunMarkerLabel').textContent.startsWith('Sun sign · '));
node('moonPhotoToggle').handlers.click();
assert.equal(stored.get('chandra.moonPhoto'),'off');assert.equal(node('moonPhotoToggle').attributes['aria-pressed'],'false');assert(!node('wheel').innerHTML.includes('photographic-moon'));assert(node('wheel').innerHTML.includes('url(#lunar)'));
node('moonPhotoToggle').handlers.click();
assert.equal(stored.get('chandra.moonPhoto'),'on');assert(node('wheel').innerHTML.includes('photographic-moon'));assert.equal(node('masa').textContent,'Pausha');
const V=require('../docs/moon-visual.js');for(const [phase,lit] of [[0,0],[90,.5],[180,1],[270,.5],[360,0]])assert(Math.abs(V.geometry(phase).lit-lit)<1e-10);
assert(V.geometry(90).wax);assert(!V.geometry(270).wax);assert(!V.photo(0,'TEST').includes('<g clip-path="url(#photoTerminator)">'));assert(!V.photo(180,'TEST').includes('<g clip-path="url(#photoTerminator)">'));assert(V.photo(90,'TEST').includes('<g clip-path="url(#photoTerminator)">'));
const source=fs.readFileSync('native/android/app/src/main/assets/moon-near-side.jpg');assert(fs.readFileSync('docs/moon-photo-data.js','utf8').includes(source.toString('base64')));

for(const a of ['moon-photo-data.js','moon-visual.js','app.js?v=5'])assert(html.includes(a)&&sw.includes(a));
console.log('Photographic Moon tests passed: persistence, phase fractions and marker labels.');
console.log('PWA smoke checks passed: live values, full 27-pattern wheel, active asterism, relative install paths.');
