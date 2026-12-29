const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('../docs/place-search.js'),H=require('../docs/horoscope-engine.js');
const rows=new Map();function search(q){const b=P.bucket(q);if(!rows.has(b))rows.set(b,JSON.parse(fs.readFileSync('docs/places/'+b+'.json','utf8')));return P.search(rows.get(b),q);}
assert.equal(search('Jalandhar')[0].label,'Jalandhar, Punjab, India');
assert.equal(search('Bangalore')[0].city,'Bengaluru');
assert.equal(search('Hoskote')[0].region,'Karnataka');
assert.equal(search('London, UK')[0].tz,'Europe/London');
assert.equal(search('London, Canada')[0].tz,'America/Toronto');
assert.equal(search('Springfield, Illinois')[0].tz,'America/Chicago');
assert.equal(search('Paris, Texas')[0].country,'United States');
assert.equal(search('Québec, Canada')[0].tz,'America/Toronto');
assert.equal(search('zzznotreal').length,0);
assert.equal(search('a').length,0);
const birth={date:'1990-01-15',time:'10:30',fold:'earlier'};
const india=H.chart({...birth,...search('Jalandhar')[0]}),canada=H.chart({...birth,...search('London, Canada')[0]});
assert.equal(india.date.toISOString(),'1990-01-15T05:00:00.000Z');
assert.equal(canada.date.toISOString(),'1990-01-15T15:30:00.000Z');
assert(india.lagna&&canada.lagna);assert.notEqual(india.lagna.lon,canada.lagna.lon);
console.log('City search tests passed: Indian towns, aliases, ambiguous place names, time zones, no match and chart integration.');
