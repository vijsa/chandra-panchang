(function(root,factory){if(typeof module==="object"&&module.exports){module.exports=factory(require("../astro-node.cjs"));}else{root.Panchang=factory(root.Astronomy);}})(typeof globalThis!=="undefined"?globalThis:this,function(A){
'use strict';
const DAY=86400000, wrap=x=>((x%360)+360)%360;
const months=['Chaitra','Vaishakha','Jyeshtha','Ashadha','Shravana','Bhadrapada','Ashwin','Kartika','Margashirsha','Pausha','Magha','Phalguna'];
const monthHi=['चैत्र','वैशाख','ज्येष्ठ','आषाढ़','श्रावण','भाद्रपद','आश्विन','कार्तिक','मार्गशीर्ष','पौष','माघ','फाल्गुन'];
const nak=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const nakHi=['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्व फाल्गुनी','उत्तर फाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्व भाद्रपद','उत्तर भाद्रपद','रेवती'];
const tithis=['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
const tithiHi=['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी'];
const rashis=['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrishchika','Dhanu','Makara','Kumbha','Meena'];
const ayan=d=>23.85307+50.29/3600*((+d-Date.UTC(2000,0,1,12))/DAY/365.2422);
const moon=d=>wrap(A.EclipticGeoMoon(d).lon-ayan(d));
const sun=d=>wrap(A.SunPosition(d).elon-ayan(d));
const moonPhase=d=>wrap(A.MoonPhase(d));
function findBoundary(date,fn,step){let t=+date;const initial=Math.floor(fn(date)/step);let lo=t,hi=t+2*DAY;while(Math.floor(fn(new Date(hi))/step)===initial&&hi<t+4*DAY)hi+=DAY;for(let i=0;i<35&&hi-lo>1000;i++){let mid=(lo+hi)/2;if(Math.floor(fn(new Date(mid))/step)===initial)lo=mid;else hi=mid;}return new Date(hi);}
function monthAt(start){const end=A.SearchMoonPhase(0,new Date(+start+1000),35)?.date;if(!end)throw Error('No next new moon');const starSign=Math.floor(sun(start)/30),nextSign=Math.floor(sun(end)/30);let i=(starSign+1)%12;let extra=starSign===nextSign; // no ingress during lunation = adhika
return {name:months[i],hi:monthHi[i],index:i,adhika:extra,start,end,sign:starSign,nextSign,kshaya:(nextSign-starSign+12)%12===2};}
function calculate(date,tradition='amanta'){
const ph=moonPhase(date),m=moon(date),s=sun(date),t=Math.floor(ph/12),n=Math.floor(m/(360/27)),pada=Math.floor((m%(360/27))/(360/108))+1;
let start=A.SearchMoonPhase(0,date,-35)?.date, next=A.SearchMoonPhase(0,date,35)?.date;
if(!start||!next) throw Error('Lunar phase calculation failed');
if(tradition==='purnimanta'&&t>=15){start=next;}let masa=monthAt(start);
const tithi=t===14?'Purnima':t===29?'Amavasya':tithis[t%15],tihi=t===14?'पूर्णिमा':t===29?'अमावस्या':tithiHi[t%15];
const phaseName=ph<6||ph>354?'New Moon':ph<84?'Waxing Crescent':ph<96?'First Quarter':ph<174?'Waxing Gibbous':ph<186?'Full Moon':ph<264?'Waning Gibbous':ph<276?'Last Quarter':'Waning Crescent';
const nextTithi=A.SearchMoonPhase(((t+1)*12)%360,date,3)?.date||findBoundary(date,moonPhase,12);
return {date,ph,moon:m,sun:s,nakshatra:nak[n],nakHi:nakHi[n],nakIndex:n,pada,rashi:rashis[Math.floor(m/30)],masa,tithi,tihi,tithiNumber:t+1,paksha:t<15?'Shukla':'Krishna',phaseName,illumination:A.Illumination(A.Body.Moon,date).phase_fraction,nextTithi,nextNak:findBoundary(date,moon,360/27),nextNew:next,nextFull:A.SearchMoonPhase(180,date,35)?.date,prevNew:A.SearchMoonPhase(0,date,-35)?.date};
}
return {calculate,months,monthHi,nak,nakHi,rashis,ayan,moon,sun,moonPhase};
});
