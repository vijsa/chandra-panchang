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
const html=fs.readFileSync('docs/index.html','utf8'),sw=fs.readFileSync('docs/sw.js','utf8');for(const a of ['horoscope-engine.js?v=2','horoscope-ui.js?v=4','horoscope.css?v=5'])assert(html.includes(a)&&sw.includes(a));
console.log('Horoscope engine tests passed: birth time, DST, natal positions, eastern horizon Lagna, multilingual and personalized daily readings.');

// Regression for consecutive-day and cross-profile repetition. Test synthetic profiles only.
const profiles=Array.from({length:8},(_,i)=>H.chart({...p,date:`199${i}-0${i+1}-15`}));
profiles.push(H.chart({...p,time:'17:30'}),H.chart({...p,time:'05:30'}),H.chart({...p,lat:null,lon:null}),H.chart({...p,date:'1995-02-02',time:'01:30'}));
const langKeys=['en','hi','pa'],all=new Map(langKeys.map(l=>[l,new Set()])),seenPlanets=new Set();
for(const profile of profiles){
 const history=new Map(langKeys.map(l=>[l,[]]));
 for(let d=0;d<45;d++){
  const reading=H.daily(profile,new Date(Date.UTC(2026,11,20+d,7)),'Asia/Kolkata'),midday=H.birthInstant(reading.date,'12:00','Asia/Kolkata').date,sky=P.calculate(midday);
  assert.equal(reading.transitNakIndex,sky.nakIndex);assert.equal(reading.transitPada,sky.pada);assert.equal(reading.tithiNumber,sky.tithiNumber);
  assert.equal(reading.house,(Math.floor(P.moon(midday)/30)-profile.moon.index+12)%12+1);
  const {contact}=reading;seenPlanets.add(contact.transit);assert.equal(contact.natalPosition,profile.positions.find(x=>x.name===contact.natal));
  const separation=Math.abs(((contact.transitPosition.lon-contact.natalPosition.lon+540)%360)-180);
  assert(Math.abs(contact.orb-Math.abs(separation-(contact.aspect==='conjunction'?0:180)))<1e-9);assert.equal(contact.close,contact.orb<=6);
  assert.equal(reading.focusHouse,(contact.transitPosition.index-(profile.lagna||profile.moon).index+12)%12+1);
  assert.equal(reading.reference,profile.lagna?'lagna':'moon');
  for(const l of langKeys){const values=history.get(l),text=reading.readings[l];assert.notEqual(text,values.at(-1),'No consecutive identical reflections');assert.notEqual(text,values.at(-2),'No every-other-day identical reflections');assert(!text.includes('undefined'));assert(reading.basis[l].includes('Asia/Kolkata'));values.push(text);all.get(l).add(text);}
 }
}
for(const l of langKeys) assert(all.get(l).size>=520,'At least 96% of the 540 sample readings should differ: '+l);
assert(seenPlanets.size>=7,'Planetary focus must not always use the Moon');
const sameMoonA=profiles[8],sameMoonB=profiles[9],sameDay=new Date('2026-12-31T06:00Z');assert.equal(sameMoonA.moon.index,sameMoonB.moon.index);assert.notEqual(sameMoonA.lagna.index,sameMoonB.lagna.index);
for(const l of langKeys) assert.notEqual(H.daily(sameMoonA,sameDay).readings[l],H.daily(sameMoonB,sameDay).readings[l]);
assert.deepEqual(H.daily(c,new Date('2026-12-31T00:00Z')).readings,H.daily(c,new Date('2026-12-31T18:29Z')).readings);
assert.equal(H.daily(c,new Date('2026-12-31T18:30Z')).date,'2027-01-01');
assert.notDeepEqual(H.daily(c,new Date('2026-12-31T18:29Z')).readings,H.daily(c,new Date('2026-12-31T18:30Z')).readings);
const fallback=H.daily(profiles[10],sameDay);assert.equal(fallback.reference,'moon');assert(fallback.basis.en.includes('from birth Moon'));
assert(/\p{Script=Devanagari}/u.test(fallback.basis.hi));assert(/\p{Script=Gurmukhi}/u.test(fallback.basis.pa));
assert(sw.includes('chandra-production-v6-'));assert(html.includes('dailyBasisTitle'));
console.log('Chart-aware daily reflection tests passed: '+Array.from(all.entries()).map(([l,v])=>l+' '+v.size+'/540 distinct').join(', ')+'; zero one- or two-day repeats, same-Moon profiles differ, local midnight, and exact transit metadata.');
