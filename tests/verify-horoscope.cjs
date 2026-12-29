const H=require('../docs/horoscope-engine.js'),A=require('../astro-node.cjs'),P=require('../docs/panchang.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const p={name:'Example only',date:'1990-01-15',time:'10:30',tz:'Asia/Kolkata',lat:28.6139,lon:77.2090,fold:'earlier'},c=H.chart(p);
assert.equal(c.date.toISOString(),'1990-01-15T05:00:00.000Z');
assert.equal(c.moon.rashi,'Simha');assert.equal(c.nakshatra,'Purva Phalguni');assert.equal(c.positions.length,9);assert(c.lagna&&c.lagna.lon>=0&&c.lagna.lon<360);
assert.equal(H.chart({...p,lat:null,lon:null}).lagna,null);
assert.equal(H.birthInstant('2024-11-03','01:30','America/New_York','later').date.toISOString(),'2024-11-03T06:30:00.000Z');
assert(H.birthInstant('2024-11-03','01:30','America/New_York').ambiguous);
assert.throws(()=>H.birthInstant('2024-03-10','02:30','America/New_York'),/does not exist/);assert.throws(()=>H.birthInstant('2024-02-30','12:00','Asia/Kolkata'),/Invalid/);
// Ascendant at the intersection between ecliptic and eastern horizon.
for(const [lat,lon] of [[28.6,77.2],[12.9,77.6],[-33.9,151.2],[51.5,-.12],[0,0]]) {
 const asc=H.ascendant(c.date,lat,lon),r=Math.PI/180,l=(asc+P.ayan(c.date))*r,e=A.e_tilt(A.MakeTime(c.date)).tobl*r,t=(A.SiderealTime(c.date)*15+lon)*r,f=lat*r;
 const horizon=Math.cos(f)*Math.cos(t)*Math.cos(l)+Math.cos(f)*Math.sin(t)*Math.sin(l)*Math.cos(e)+Math.sin(f)*Math.sin(l)*Math.sin(e);assert(Math.abs(horizon)<1e-9);
 const east=-Math.sin(t)*Math.cos(l)+Math.cos(t)*Math.sin(l)*Math.cos(e);assert(east>0);
}
const now=new Date('2026-12-29T01:00Z'),daily=H.daily(c,now,'Asia/Kolkata'),later=H.daily(c,new Date('2026-12-29T15:30Z'),'Asia/Kolkata'),other=H.daily(H.chart({...p,date:'1991-06-21'}),now,'Asia/Kolkata');
assert.deepEqual(daily.readings,later.readings);assert.notDeepEqual(daily.readings,other.readings);assert.equal(daily.date,'2026-12-29');
assert(/\p{Script=Devanagari}/u.test(daily.readings.hi));assert(/\p{Script=Gurmukhi}/u.test(daily.readings.pa));assert(daily.readings.en.startsWith('Namaste'));
const html=fs.readFileSync('docs/index.html','utf8'),sw=fs.readFileSync('docs/sw.js','utf8');for(const a of ['horoscope-engine.js','horoscope-ui.js','horoscope.css'])assert(html.includes(a)&&sw.includes(a));
console.log('Horoscope engine tests passed: birth time, DST, natal positions, eastern horizon Lagna, multilingual and personalized daily readings.');
