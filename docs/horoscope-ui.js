'use strict';
(()=>{const H=ChandraHoroscope,$=id=>document.getElementById(id),KEY='chandra.beta.birth-vault.v1';
let session=null,secret=null,editing=false,example=false,currentChart=null,currentReading=null,lang='en',record=null,utterance=null;
let selectedPlace=null,manual=false,searchSeq=0,searchTimer=null;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))),un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const sanitize=s=>String(s||'').trim();
function status(message='',error=false){$('profileStatus').textContent=message;$('profileStatus').classList.toggle('error',error);}
function readRecord(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch{return null}}
function show(id){for(const p of ['setupPanel','unlockPanel','chartPanel'])$(p).hidden=p!==id;}
function hasCrypto(){return !!(globalThis.crypto&&crypto.subtle);}
async function keyFor(pass,salt){const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:250000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encrypt(profile,key,salt){const iv=crypto.getRandomValues(new Uint8Array(12));const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(profile)));return {version:1,salt:b64(salt),iv:b64(iv),ciphertext:b64(bytes)};}
async function unlockRecord(password,r){if(r.version!==1)throw Error('Unsupported profile format');let key=await keyFor(password,un64(r.salt)),bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(r.iv)},key,un64(r.ciphertext));return {key,profile:JSON.parse(dec.decode(bytes))};}
function dateString(d,tz){return new Intl.DateTimeFormat('en-IN',{timeZone:tz,day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'}).format(d);}
function dateOnly(key){return new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(key+'T00:00:00Z'));}
function degree(n){return n.toFixed(2)+'°';}
function put(id,s){$(id).textContent=s;}
function initSelects(){
 const existing=new Set(['Asia/Kolkata','UTC','Asia/Kathmandu','Asia/Dhaka','Asia/Dubai','Asia/Singapore','Asia/Karachi','Europe/London','America/New_York','America/Los_Angeles','Australia/Sydney','Europe/Paris','Asia/Tokyo']);
 try{for(const z of Intl.supportedValuesOf('timeZone'))existing.add(z)}catch{}try{existing.add(Intl.DateTimeFormat().resolvedOptions().timeZone)}catch{}
 const zs=[...existing].sort((a,b)=>a==='Asia/Kolkata'?-1:b==='Asia/Kolkata'?1:a.localeCompare(b));
 for(const z of zs){const o=document.createElement('option');o.value=z;o.textContent=z==='Asia/Kolkata'?'Asia/Kolkata (India · IST)':z;$('birthZone').append(o);}
 $('birthZone').value='Asia/Kolkata';
 $('birthDate').max=H.dateKey(new Date(),Intl.DateTimeFormat().resolvedOptions().timeZone);
}
function setZone(zone){
 if(zone==='Asia/Calcutta')zone='Asia/Kolkata';
 try{new Intl.DateTimeFormat('en',{timeZone:zone});}catch{throw Error('Time zone unavailable on this device; choose the correct birth time zone manually.');}
 if(![...$('birthZone').options].some(o=>o.value===zone)){const o=document.createElement('option');o.value=zone;o.textContent=zone;$('birthZone').append(o);}
 $('birthZone').value=zone;
}
function clearResults(){clearTimeout(searchTimer);searchSeq++;$('cityResults').replaceChildren();$('cityResults').hidden=true;}
function cityMessage(s=''){put('cityStatus',s);}
function choosePlace(p){clearResults();selectedPlace=p;$('birthCity').value=p.label;try{setZone(p.tz);cityMessage('Selected: '+p.label+' · '+$('birthZone').value);}catch(err){cityMessage(err.message);}}
function setManual(value){manual=value;clearResults();selectedPlace=null;$('coordinates').hidden=!manual;$('manualPlace').textContent=manual?'Search for city instead':'Enter coordinates instead';cityMessage(manual?'Enter the city label, coordinates and correct birth time zone.':'Type at least two letters to search.');}
function scheduleSearch(){
 selectedPlace=null;clearResults();if(manual)return;
 const query=sanitize($('birthCity').value);
 if(!query){cityMessage('Leave blank if birthplace is unknown.');return;}
 if(ChandraPlaces.normalize(query.split(',')[0]).length<2){cityMessage('Type at least two letters of the city name.');return;}
 const seq=searchSeq;cityMessage('Searching places…');
 searchTimer=setTimeout(async()=>{
  try{const places=await ChandraPlaces.lookup(query);if(seq!==searchSeq||manual)return;
   const list=$('cityResults');list.replaceChildren();
   for(const p of places){const b=document.createElement('button');b.type='button';b.className='city-result';const name=document.createElement('b');name.textContent=p.label;const data=document.createElement('small');data.textContent=p.lat.toFixed(3)+'°, '+p.lon.toFixed(3)+'° · '+p.tz;b.append(name,data);b.addEventListener('click',()=>choosePlace(p));list.append(b);}
   list.hidden=!places.length;cityMessage(places.length?'Choose the matching city from the results.':'No match. Try another spelling, a nearby town, or enter coordinates.');
  }catch{if(seq===searchSeq)cityMessage('City search is unavailable offline for this letter. Connect to load it, or enter coordinates.');}
 },180);
}
function getForm(){
 const query=sanitize($('birthCity').value);let lat=null,lon=null,city='',place=query;
 if(manual){
  let lx=$('birthLat').value.trim(),ly=$('birthLon').value.trim();
  if(!lx||!ly)throw Error('Enter both coordinates or switch to search and leave the birthplace blank.');
  lat=Number(lx);lon=Number(ly);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>=89||Math.abs(lon)>180)throw Error('Check latitude and longitude.');city='custom';
 }else if(query){
  if(!selectedPlace||query!==selectedPlace.label)throw Error('Choose the matching city from the search results before saving.');
  ({lat,lon,city, label:place}=selectedPlace);
 }
 return {name:sanitize($('profileName').value),date:$('birthDate').value,time:$('birthTime').value,tz:$('birthZone').value,fold:$('birthFold').value,city,place,lat,lon,placeId:selectedPlace?.id??null};
}
function beginSetup(p=null){
 editing=!!p;show('setupPanel');status();$('profileForm').reset();setManual(p?.city==='custom');setZone(p?.tz||'Asia/Kolkata');
 $('profileName').value=p?.name||'';$('birthDate').value=p?.date||'';$('birthTime').value=p?.time||'';$('birthFold').value=p?.fold||'earlier';
 $('birthCity').value=p?.place||'';$('birthLat').value=p?.lat??'';$('birthLon').value=p?.lon??'';
 if(p&&!manual&&p.place&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)){selectedPlace={id:p.placeId??null,city:p.city||p.place,label:p.place,lat:p.lat,lon:p.lon,tz:p.tz};cityMessage('Selected: '+p.place+' · '+p.tz);}
 $('passphraseLabel').hidden=editing;$('profilePass').required=!editing;$('profilePass').value='';$('saveProfile').textContent=editing?'Save changes':'Create & save profile';$('cancelEdit').hidden=!editing;$('demoProfile').hidden=editing;
}
function showLocked(){clearResults();session=null;secret=null;example=false;currentChart=null;currentReading=null;stopSpeech();$('unlockPass').value='';record=readRecord();if(record)show('unlockPanel');else beginSetup();status();}
function exampleProfile(){session={name:'Example profile',date:'1990-01-15',time:'10:30',tz:'Asia/Kolkata',city:'New Delhi',place:'New Delhi',fold:'earlier',...H.CITIES['New Delhi']};example=true;secret=null;renderProfile();}
function buildChart(c){
 const grid=$('birthChart');grid.replaceChildren();
 const cells=[[1,2],[1,3],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[3,1],[2,1],[1,1]];
 const short={Sun:'Su',Moon:'Mo',Mercury:'Me',Venus:'Ve',Mars:'Ma',Jupiter:'Ju',Saturn:'Sa',Rahu:'Ra',Ketu:'Ke'};
 for(let i=0;i<12;i++){const div=document.createElement('div');div.className='birth-sign'+(i===c.moon.index?' moon-rashi':'')+(c.lagna?.index===i?' lagna-rashi':'');div.style.gridRow=cells[i][0];div.style.gridColumn=cells[i][1];const label=document.createElement('span');label.textContent=H.signHindi[i]+' · '+(c.lagna?'H'+((i-c.lagna.index+12)%12+1):H.signEnglish[i].slice(0,3));const pl=document.createElement('b');let listed=c.positions.filter(x=>x.index===i).map(x=>short[x.name]);if(c.lagna?.index===i)listed.unshift('Asc');pl.textContent=listed.join(' ')||'·';div.append(label,pl);div.setAttribute('aria-label',H.signEnglish[i]+': '+listed.join(', '));grid.append(div);}
 const center=document.createElement('div');center.className='birth-center';const ico=document.createElement('span');ico.className='circle-moon';ico.textContent='◐';const b=document.createElement('strong');b.textContent=c.moon.rashi;const t=document.createElement('small');t.textContent=c.nakshatra+' · Pada '+c.pada;center.append(ico,b,t);grid.append(center);
 const rows=$('planetRows');rows.replaceChildren();for(const x of [...(c.lagna?[c.lagna]:[]),...c.positions]){const tr=document.createElement('tr');for(const value of [x.name,x.rashi+' · '+x.western,degree(x.degree)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}rows.append(tr);}
}
function displayReading(){if(!currentReading)return;put('dailyText',currentReading.readings[lang]);$('dailyText').lang=lang;for(const b of document.querySelectorAll('.lang-button'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));put('dailyDate',dateOnly(currentReading.date));const labels={en:'Basis: birth Moon sign and midday Moon transit',hi:'आधार: जन्म की चंद्र राशि और आज दोपहर का चंद्र गोचर',pa:'ਆਧਾਰ: ਜਨਮ ਦੀ ਚੰਦਰ ਰਾਸ਼ੀ ਅਤੇ ਅੱਜ ਦੁਪਹਿਰ ਦਾ ਚੰਦਰ ਗੋਚਰ'};
 put('dailyBasis',labels[lang]+' · '+currentChart.moon.rashi+' → '+currentReading.moonRashi+' · '+currentReading.transitNakshatra+' · '+currentReading.timezone);}
function refreshReading(){if(!session||!currentChart)return;const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata';const next=H.daily(currentChart,new Date(),tz);if(!currentReading||next.date!==currentReading.date||next.timezone!==currentReading.timezone){currentReading=next;displayReading();}}
function renderProfile(){
 try{currentChart=H.chart(session);currentReading=null;const c=currentChart;
 show('chartPanel');status();put('profileType',example?'EXAMPLE · NOT SAVED':'LOCAL BIRTH PROFILE');put('greeting',session.name?session.name:'Your birth profile');
 let summary=dateString(c.date,session.tz);if(session.place)summary+=' · '+session.place;summary+=' · '+session.tz;put('birthDetails',summary);
 put('natalNak',c.nakshatra);put('natalNakSub',c.nakHi+' · Pada '+c.pada);put('natalRashi',c.moon.rashi+' · '+c.moon.western);put('natalMoonDegree',H.signHindi[c.moon.index]+' · '+degree(c.moon.degree)+' within sign');
 put('natalLagna',c.lagna?c.lagna.rashi+' · '+c.lagna.western:'Not calculated');put('natalLagnaSub',c.lagna?'Ascendant '+degree(c.lagna.degree)+' · approximate Lahiri':'Add valid birthplace coordinates to calculate Lagna.');
 put('natalTithi',c.paksha+' '+c.tithi);put('natalTime',dateString(c.date,session.tz)+(c.uncertainTime?' · repeated local time; '+session.fold+' occurrence':''));
 $('editProfile').hidden=example;$('lockProfile').textContent=example?'Close example':'Lock / sign out';buildChart(c);refreshReading();
 }catch(err){status(err.message,true);showLocked();status(err.message,true);}
}
function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel();utterance=null;put('speakHoroscope','🔊 Listen');$('speakHoroscope').setAttribute('aria-label','Read daily horoscope aloud');}
function chooseVoice(synth,language){
 const tags={en:'en-IN',hi:'hi-IN',pa:'pa-IN'},tag=tags[language],base=tag.split('-')[0],voices=synth.getVoices();
 const candidates=voices.filter(v=>v.lang.toLowerCase().replace('_','-')===tag.toLowerCase()||v.lang.toLowerCase().replace('_','-').startsWith(base+'-')||v.lang.toLowerCase()===base);
 candidates.sort((a,b)=>{const rank=v=>((v.lang.toLowerCase().replace('_','-')===tag.toLowerCase())?10:0)+(v.localService?5:0)+(/natural|enhanced|premium|neural/i.test(v.name)?6:0);return rank(b)-rank(a)});
 return {tag,voice:candidates[0]||null,voicesExist:voices.length>0};
}
$('speakHoroscope').addEventListener('click',()=>{if(!currentReading)return;if(utterance){stopSpeech();put('voiceStatus','');return}if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){put('voiceStatus','Read aloud is not supported in this browser.');return}
 const synth=window.speechSynthesis,{tag,voice,voicesExist}=chooseVoice(synth,lang);if(voicesExist&&!voice&&lang!=='en'){put('voiceStatus','This device has no '+(lang==='pa'?'Punjabi':'Hindi')+' speech voice available. Install or enable that language in your device’s text-to-speech settings.');return}
 const u=new SpeechSynthesisUtterance(currentReading.readings[lang]);u.lang=tag;u.voice=voice||null;u.rate=.92;u.pitch=1.03;u.volume=1;utterance=u;
 const done=()=>{if(utterance===u){utterance=null;put('speakHoroscope','🔊 Listen');$('speakHoroscope').setAttribute('aria-label','Read daily horoscope aloud')}};
 u.onend=done;u.onerror=e=>{done();put('voiceStatus',e.error==='canceled'?'': 'Speech could not play in this language. Check installed voices and try again.');};
 put('voiceStatus',voice?'Voice: '+voice.name:'Using your device’s default '+tag+' voice.');put('speakHoroscope','■ Stop');$('speakHoroscope').setAttribute('aria-label','Stop reading');synth.speak(u);
});
for(const b of document.querySelectorAll('.lang-button'))b.addEventListener('click',()=>{stopSpeech();put('voiceStatus','');lang=b.dataset.lang;displayReading();});
$('birthCity').addEventListener('input',scheduleSearch);$('birthCity').addEventListener('keydown',e=>{if(e.key==='Enter'&&!manual&&sanitize($('birthCity').value)&&!selectedPlace){e.preventDefault();const b=$('cityResults').querySelector('button');if(b)b.focus();}});$('manualPlace').addEventListener('click',()=>{setManual(!manual);if(!manual)scheduleSearch();});$('demoProfile').addEventListener('click',exampleProfile);$('demoLocked').addEventListener('click',exampleProfile);$('cancelEdit').addEventListener('click',renderProfile);$('editProfile').addEventListener('click',()=>beginSetup(session));$('lockProfile').addEventListener('click',showLocked);
$('profileForm').addEventListener('submit',async e=>{e.preventDefault();status();const btn=$('saveProfile');btn.disabled=true;try{
 const profile=getForm();H.chart(profile);if(!hasCrypto())throw Error('Secure local storage requires HTTPS or localhost. Try the example mode to test the chart.');
 let salt,key;if(editing){if(!secret||!record)throw Error('Unlock your profile again.');salt=un64(record.salt);key=secret;}
 else{if($('profilePass').value.length<8)throw Error('Use a local passphrase of at least eight characters.');salt=crypto.getRandomValues(new Uint8Array(16));key=await keyFor($('profilePass').value,salt);}
 record=await encrypt(profile,key,salt);localStorage.setItem(KEY,JSON.stringify(record));$('profilePass').value='';session=profile;secret=key;editing=false;example=false;renderProfile();status('Encrypted profile saved on this device.');}catch(err){status(err.message||'Could not save this profile.',true);}finally{btn.disabled=false;}});
$('unlockForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('unlockBtn');btn.disabled=true;status();try{if(!hasCrypto())throw Error('Secure context required');const result=await unlockRecord($('unlockPass').value,record);session=result.profile;secret=result.key;example=false;$('unlockPass').value='';renderProfile();}catch{status('Could not unlock the profile. Check your passphrase.',true);}finally{btn.disabled=false;}});
$('resetProfile').addEventListener('click',()=>{if(confirm('Forget the encrypted birth profile on this device? This cannot be undone.')){localStorage.removeItem(KEY);showLocked();status('Saved birth profile deleted.');}});
initSelects();showLocked();setInterval(refreshReading,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReading();});
})();
