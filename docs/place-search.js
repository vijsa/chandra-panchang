'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ChandraPlaces=factory();})(typeof globalThis==='object'?globalThis:this,()=>{
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\x00-\x7F]/g,'').replace(/-/g,' ').replace(/'/g,'').trim().replace(/\s+/g,' ');
const bucket=s=>/^[a-z]/.test(normalize(s))?normalize(s)[0]:'other';
const countries=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames(['en'],{type:'region'}):null;
const countryName=code=>{try{return countries?.of(code)||code;}catch{return code;}};
function search(rows,query,limit=8){
 const [name,...where]=String(query).split(',').map(normalize);if(name.length<2)return [];
 const filters=where.filter(Boolean), matches=[];
 for(const row of rows){
  const [id,city,region,cc,lat,lon,tz,pop,aliases]=row;
  let rank=0;for(const alias of aliases){if(alias===name)rank=Math.max(rank,alias===normalize(city)?5:4);else if(alias.startsWith(name))rank=Math.max(rank,2);}
  if(!rank)continue;
  const country=countryName(cc), location=normalize([region,country,cc,cc==='GB'?'UK Britain Great Britain':cc==='US'?'USA America':cc==='IN'?'Bharat':''].join(' '));
  if(!filters.every(f=>location.includes(f)))continue;
  matches.push({id,city,region,country,cc,lat,lon,tz,pop,rank,label:[city,region,country].filter(Boolean).join(', ')});
 }
 matches.sort((a,b)=>b.rank-a.rank||b.pop-a.pop||a.label.localeCompare(b.label)||a.id-b.id);
 return matches.slice(0,limit);
}
const loaded=new Map();
async function lookup(query){
 const name=normalize(String(query).split(',')[0]);if(name.length<2)return [];
 const key=bucket(name);
 if(!loaded.has(key)){
  const p=fetch('./places/'+key+'.json').then(r=>{if(!r.ok)throw Error('City index unavailable');return r.json();}).catch(e=>{loaded.delete(key);throw e;});
  loaded.set(key,p);
 }
 return search(await loaded.get(key),query);
}
return {normalize,bucket,search,lookup};
});
