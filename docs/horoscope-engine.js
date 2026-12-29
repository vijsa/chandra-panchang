/* Chandra horoscope beta. Astronomical positions use Astronomy Engine; readings are
   original, rule-based Vedic-astrology-inspired reflections, not scientific predictions.
   This module is portable to native platforms. No network, storage, or DOM required. */
(function(root,factory){
 if(typeof module==="object"&&module.exports)module.exports=factory(require("../astro-node.cjs"),require("./panchang.js"));
 else root.ChandraHoroscope=factory(root.Astronomy,root.Panchang);
})(typeof globalThis!=="undefined"?globalThis:this,function(A,P){
'use strict';
const RAD=Math.PI/180,wrap=x=>((x%360)+360)%360;
const signEnglish=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const signHindi=["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];
const signPunjabi=["ਮੇਖ","ਵ੍ਰਿਸ਼ਭ","ਮਿਥੁਨ","ਕਰਕ","ਸਿੰਘ","ਕੰਨਿਆ","ਤੁਲਾ","ਵ੍ਰਿਸ਼ਚਿਕ","ਧਨੁ","ਮਕਰ","ਕੁੰਭ","ਮੀਨ"];
const CITIES={
 "New Delhi":{lat:28.6139,lon:77.2090,tz:"Asia/Kolkata"},"Bengaluru":{lat:12.9716,lon:77.5946,tz:"Asia/Kolkata"},
 "Kanpur":{lat:26.4499,lon:80.3319,tz:"Asia/Kolkata"},"Patiala":{lat:30.3398,lon:76.3869,tz:"Asia/Kolkata"},
 "Ludhiana":{lat:30.9010,lon:75.8573,tz:"Asia/Kolkata"},"Chandigarh":{lat:30.7333,lon:76.7794,tz:"Asia/Kolkata"},
 "Amritsar":{lat:31.6340,lon:74.8723,tz:"Asia/Kolkata"},"Mumbai":{lat:19.0760,lon:72.8777,tz:"Asia/Kolkata"},
 "Pune":{lat:18.5204,lon:73.8567,tz:"Asia/Kolkata"},"Chennai":{lat:13.0827,lon:80.2707,tz:"Asia/Kolkata"},
 "Hyderabad":{lat:17.3850,lon:78.4867,tz:"Asia/Kolkata"},"Kolkata":{lat:22.5726,lon:88.3639,tz:"Asia/Kolkata"},
 "Ahmedabad":{lat:23.0225,lon:72.5714,tz:"Asia/Kolkata"},"Lucknow":{lat:26.8467,lon:80.9462,tz:"Asia/Kolkata"},
 "Jaipur":{lat:26.9124,lon:75.7873,tz:"Asia/Kolkata"},"Noida":{lat:28.5355,lon:77.3910,tz:"Asia/Kolkata"},
 "Gurugram":{lat:28.4595,lon:77.0266,tz:"Asia/Kolkata"},"Hoskote":{lat:13.0702,lon:77.7981,tz:"Asia/Kolkata"},
 "Singapore":{lat:1.3521,lon:103.8198,tz:"Asia/Singapore"},"Dubai":{lat:25.2048,lon:55.2708,tz:"Asia/Dubai"},
 "London":{lat:51.5074,lon:-0.1278,tz:"Europe/London"},"New York":{lat:40.7128,lon:-74.0060,tz:"America/New_York"},
 "Sydney":{lat:-33.8688,lon:151.2093,tz:"Australia/Sydney"}
};
function parts(d,tz){return Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(d).filter(p=>p.type!=="literal").map(p=>[p.type,Number(p.value)]));}
function dateKey(d,tz){const p=parts(d,tz);return [p.year,String(p.month).padStart(2,"0"),String(p.day).padStart(2,"0")].join("-");}
function birthInstant(date,time,tz,fold="earlier"){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))throw Error("Enter a complete birth date and time.");
 const [y,m,d]=date.split("-").map(Number),[h,min]=time.split(":").map(Number);
 if(y<1900||y>2100||h>23||min>59)throw Error("Use a valid date (1900–2100) and time.");
 const desired=Date.UTC(y,m-1,d,h,min,0);let chk=new Date(desired);
 if(chk.getUTCFullYear()!==y||chk.getUTCMonth()!==m-1||chk.getUTCDate()!==d)throw Error("Invalid birth date.");
 const actual=ms=>{const p=parts(new Date(ms),tz);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);};
 // Sample offsets on both sides of a potential DST transition; validate the round trip.
 const candidates=[];for(const shift of [-36,-24,-12,0,12,24,36]){
   let t=desired+shift*3600000,offset=actual(t)-t,candidate=desired-offset;
   if(actual(candidate)===desired&&!candidates.includes(candidate))candidates.push(candidate);
 }
 if(!candidates.length)throw Error("This local time does not exist in the selected time zone. Check the birth time.");
 candidates.sort((a,b)=>a-b);return {date:new Date(fold==="later"?candidates[candidates.length-1]:candidates[0]),ambiguous:candidates.length>1};
}
function ascendant(date,lat,lon){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>=89||Math.abs(lon)>180)throw Error("Enter valid coordinates (latitude below 89°, longitude ±180°).");
 const theta=wrap(A.SiderealTime(date)*15+lon)*RAD,phi=lat*RAD,eps=A.e_tilt(A.MakeTime(date)).tobl*RAD;
 const x=Math.cos(phi)*Math.cos(theta);
 const y=Math.cos(phi)*Math.sin(theta)*Math.cos(eps)+Math.sin(phi)*Math.sin(eps);
 let l=Math.atan2(-x,y);
 if(-Math.sin(theta)*Math.cos(l)+Math.cos(theta)*Math.cos(eps)*Math.sin(l)<0)l+=Math.PI;
 return wrap(l/RAD-P.ayan(date));
}
const position=(name,lon)=>{lon=wrap(lon);let idx=Math.floor(lon/30);return {name,lon,index:idx,degree:lon%30,rashi:P.rashis[idx],western:signEnglish[idx]};};
function chart(profile){
 const b=birthInstant(profile.date,profile.time,profile.tz,profile.fold||"earlier"),date=b.date;
 if(+date>Date.now())throw Error("Birth date and time must not be in the future.");
 const p=P.calculate(date,"amanta"),positions=[position("Sun",P.sun(date)),position("Moon",P.moon(date))];
 for(const name of ["Mercury","Venus","Mars","Jupiter","Saturn"])positions.push(position(name,A.Ecliptic(A.GeoVector(A.Body[name],date,true)).elon-P.ayan(date)));
 const T=(+date-Date.UTC(2000,0,1,12))/86400000/36525,node=wrap(125.04452-1934.136261*T+.0020708*T*T+T*T*T/450000-P.ayan(date));
 positions.push(position("Rahu",node),position("Ketu",node+180));
 const coords=Number.isFinite(profile.lat)&&Number.isFinite(profile.lon),lagna=coords?position("Lagna",ascendant(date,profile.lat,profile.lon)):null;
 const moon=positions[1];return {date,uncertainTime:b.ambiguous,positions,lagna,moon,nakshatra:p.nakshatra,nakHi:p.nakHi,nakIndex:p.nakIndex,pada:p.pada,tithi:p.tithi,paksha:p.paksha,masa:p.masa.name};
}
// Twelve lunar-transit themes, localized with the same practical, low-stakes meaning.
const themes=[
 ["Make space for yourself today. Start with one small intention and allow yourself a calm beginning.","आज अपने लिए थोड़ा समय निकालें। एक छोटा संकल्प लेकर शांत शुरुआत करें।","ਅੱਜ ਆਪਣੇ ਲਈ ਕੁਝ ਸਮਾਂ ਕੱਢੋ। ਇੱਕ ਛੋਟੇ ਇਰਾਦੇ ਨਾਲ ਸ਼ਾਂਤ ਸ਼ੁਰੂਆਤ ਕਰੋ।"],
 ["Focus on what you value. Listen carefully in conversations and pause before making a new commitment.","आज अपनी प्राथमिकताओं पर ध्यान दें। बातचीत में ध्यान से सुनें और नया वादा करने से पहले रुककर सोचें।","ਅੱਜ ਆਪਣੀਆਂ ਤਰਜੀਹਾਂ ਉੱਤੇ ਧਿਆਨ ਦਿਓ। ਗੱਲਬਾਤ ਵਿੱਚ ਧਿਆਨ ਨਾਲ ਸੁਣੋ ਅਤੇ ਨਵਾਂ ਵਾਅਦਾ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਸੋਚੋ।"],
 ["Curiosity can guide your day. Reach out to someone you trust, or make progress on a small learning goal.","आज जिज्ञासा को अपना मार्गदर्शक बनाएं। किसी भरोसेमंद व्यक्ति से बात करें या कुछ नया सीखने की दिशा में छोटा कदम लें।","ਅੱਜ ਜਿਗਿਆਸਾ ਨੂੰ ਆਪਣਾ ਮਾਰਗਦਰਸ਼ਕ ਬਣਾਓ। ਕਿਸੇ ਭਰੋਸੇਮੰਦ ਵਿਅਕਤੀ ਨਾਲ ਗੱਲ ਕਰੋ ਜਾਂ ਕੁਝ ਨਵਾਂ ਸਿੱਖਣ ਵੱਲ ਛੋਟਾ ਕਦਮ ਚੁੱਕੋ।"],
 ["Bring comfort to your surroundings. A little tidying, rest or time with loved ones can help you feel grounded.","आज अपने आसपास सुकून का माहौल बनाएं। थोड़ी सफाई, आराम या अपनों के साथ समय मन को स्थिर कर सकता है।","ਅੱਜ ਆਪਣੇ ਆਲੇ-ਦੁਆਲੇ ਸਕੂਨ ਬਣਾਓ। ਥੋੜ੍ਹੀ ਸਫ਼ਾਈ, ਆਰਾਮ ਜਾਂ ਪਿਆਰਿਆਂ ਨਾਲ ਸਮਾਂ ਮਨ ਨੂੰ ਸਥਿਰ ਕਰ ਸਕਦਾ ਹੈ।"],
 ["Let your creativity lead. Make room for something joyful without putting pressure on the result.","अपनी रचनात्मकता को समय दें। परिणाम का दबाव लिए बिना किसी आनंददायक काम के लिए जगह बनाएं।","ਆਪਣੀ ਰਚਨਾਤਮਕਤਾ ਨੂੰ ਸਮਾਂ ਦਿਓ। ਨਤੀਜੇ ਦਾ ਦਬਾਅ ਲਏ ਬਿਨਾਂ ਕਿਸੇ ਖੁਸ਼ੀ ਦੇਣ ਵਾਲੇ ਕੰਮ ਲਈ ਸਮਾਂ ਕੱਢੋ।"],
 ["Keep your day simple and organized. Choose one practical task to finish, and take a short break when you need it.","आज दिन को सरल और व्यवस्थित रखें। पूरा करने के लिए एक व्यावहारिक काम चुनें और जरूरत पड़ने पर छोटा विराम लें।","ਅੱਜ ਦਿਨ ਨੂੰ ਸਾਦਾ ਅਤੇ ਸੁਚੱਜਾ ਰੱਖੋ। ਪੂਰਾ ਕਰਨ ਲਈ ਇੱਕ ਵਿਹਾਰਕ ਕੰਮ ਚੁਣੋ ਅਤੇ ਲੋੜ ਪੈਣ 'ਤੇ ਛੋਟਾ ਆਰਾਮ ਕਰੋ।"],
 ["Give relationships your attention today. A kind, honest conversation can help you understand another point of view.","आज रिश्तों पर ध्यान दें। दयालु और ईमानदार बातचीत किसी दूसरे का दृष्टिकोण समझने में मदद कर सकती है।","ਅੱਜ ਰਿਸ਼ਤਿਆਂ ਵੱਲ ਧਿਆਨ ਦਿਓ। ਪਿਆਰ ਭਰੀ ਅਤੇ ਇਮਾਨਦਾਰ ਗੱਲਬਾਤ ਕਿਸੇ ਹੋਰ ਦਾ ਨਜ਼ਰੀਆ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦੀ ਹੈ।"],
 ["Make time to reflect. If something feels complicated, break it into smaller steps rather than rushing to resolve it.","आज मनन के लिए समय निकालें। कोई बात उलझी लगे तो जल्दबाजी के बजाय उसे छोटे चरणों में बांटें।","ਅੱਜ ਵਿਚਾਰ ਕਰਨ ਲਈ ਸਮਾਂ ਕੱਢੋ। ਜੇ ਕੋਈ ਗੱਲ ਉਲਝੀ ਲੱਗੇ ਤਾਂ ਜਲਦਬਾਜ਼ੀ ਦੀ ਬਜਾਏ ਉਸ ਨੂੰ ਛੋਟੇ ਕਦਮਾਂ ਵਿੱਚ ਵੰਡੋ।"],
 ["Look beyond your usual routine. A new idea, a thoughtful book or a different perspective may inspire your next step.","आज अपनी सामान्य दिनचर्या से थोड़ा आगे सोचें। कोई नया विचार, अच्छी किताब या अलग दृष्टिकोण आपके अगले कदम को प्रेरित कर सकता है।","ਅੱਜ ਆਪਣੀ ਆਮ ਰੁਟੀਨ ਤੋਂ ਕੁਝ ਅੱਗੇ ਸੋਚੋ। ਨਵਾਂ ਵਿਚਾਰ, ਚੰਗੀ ਕਿਤਾਬ ਜਾਂ ਵੱਖਰਾ ਨਜ਼ਰੀਆ ਤੁਹਾਡੇ ਅਗਲੇ ਕਦਮ ਨੂੰ ਪ੍ਰੇਰਿਤ ਕਰ ਸਕਦਾ ਹੈ।"],
 ["Give steady attention to your responsibilities. Meaningful progress matters more than trying to do everything at once.","अपनी जिम्मेदारियों पर स्थिर ध्यान दें। एक साथ सब कुछ करने से बेहतर है छोटे लेकिन सार्थक कदम बढ़ाना।","ਆਪਣੀਆਂ ਜ਼ਿੰਮੇਵਾਰੀਆਂ ਵੱਲ ਟਿਕ ਕੇ ਧਿਆਨ ਦਿਓ। ਇੱਕੋ ਵਾਰ ਸਭ ਕੁਝ ਕਰਨ ਨਾਲੋਂ ਛੋਟੇ ਪਰ ਅਰਥਪੂਰਨ ਕਦਮ ਵਧੀਆ ਹਨ।"],
 ["Connect with people who encourage you. Share an idea or celebrate a small achievement with someone close.","उन लोगों से जुड़ें जो आपका उत्साह बढ़ाते हैं। कोई विचार साझा करें या किसी अपने के साथ छोटी उपलब्धि का आनंद लें।","ਉਨ੍ਹਾਂ ਲੋਕਾਂ ਨਾਲ ਜੁੜੋ ਜੋ ਤੁਹਾਡਾ ਹੌਸਲਾ ਵਧਾਉਂਦੇ ਹਨ। ਕੋਈ ਵਿਚਾਰ ਸਾਂਝਾ ਕਰੋ ਜਾਂ ਕਿਸੇ ਆਪਣੇ ਨਾਲ ਛੋਟੀ ਪ੍ਰਾਪਤੀ ਦੀ ਖੁਸ਼ੀ ਮਨਾਓ।"],
 ["A quieter pace may suit you today. Leave room for reflection and let go of tasks that can wait.","आज थोड़ा शांत रहना अच्छा लग सकता है। मनन के लिए समय रखें और जिन कामों को इंतजार हो सकता है उन्हें बाद के लिए छोड़ दें।","ਅੱਜ ਕੁਝ ਸ਼ਾਂਤ ਰਫ਼ਤਾਰ ਚੰਗੀ ਲੱਗ ਸਕਦੀ ਹੈ। ਵਿਚਾਰ ਲਈ ਸਮਾਂ ਰੱਖੋ ਅਤੇ ਜਿਹੜੇ ਕੰਮ ਉਡੀਕ ਸਕਦੇ ਹਨ, ਉਨ੍ਹਾਂ ਨੂੰ ਬਾਅਦ ਲਈ ਛੱਡ ਦਿਓ।"]
];
const greetings=["Namaste. Wishing you a peaceful day.","नमस्ते। आपका दिन शांतिमय हो।","ਸਤ ਸ੍ਰੀ ਅਕਾਲ। ਤੁਹਾਡਾ ਦਿਨ ਸ਼ਾਂਤੀ ਭਰਿਆ ਹੋਵੇ।"];
const closings=[
 ["Take one thoughtful step at a time.","एक समय में एक सोच-समझकर कदम बढ़ाएं।","ਇੱਕ ਸਮੇਂ ਇੱਕ ਸੋਚਿਆ-ਸਮਝਿਆ ਕਦਮ ਚੁੱਕੋ।"],
 ["Let patience and kindness guide you.","धैर्य और दयालुता को अपना मार्गदर्शक बनाएं।","ਧੀਰਜ ਅਤੇ ਦਿਆਲਤਾ ਨੂੰ ਆਪਣਾ ਮਾਰਗਦਰਸ਼ਕ ਬਣਾਓ।"],
 ["Give yourself permission to pause and begin again.","खुद को रुकने और फिर से शुरू करने की अनुमति दें।","ਆਪਣੇ ਆਪ ਨੂੰ ਰੁਕਣ ਅਤੇ ਮੁੜ ਸ਼ੁਰੂ ਕਰਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।"],
 ["Stay curious, and make choices at your own pace.","जिज्ञासु बने रहें और अपनी गति से निर्णय लें।","ਜਿਗਿਆਸੂ ਰਹੋ ਅਤੇ ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਫ਼ੈਸਲੇ ਕਰੋ।"],
 ["Notice one good thing, however small.","आज एक अच्छी बात पर ध्यान दें, चाहे वह कितनी भी छोटी हो।","ਅੱਜ ਇੱਕ ਚੰਗੀ ਗੱਲ ਵੱਲ ਧਿਆਨ ਦਿਓ, ਭਾਵੇਂ ਉਹ ਕਿੰਨੀ ਵੀ ਛੋਟੀ ਹੋਵੇ।"]
];
function daily(natal,now=new Date(),tz="Asia/Kolkata"){
 const key=dateKey(now,tz),midday=birthInstant(key,"12:00",tz).date,sky=P.calculate(midday,"amanta"),current=Math.floor(P.moon(midday)/30),house=(current-natal.moon.index+12)%12;
 const dayIndex=Math.floor(+new Date(key+"T00:00:00Z")/86400000);
 const close=wrap(dayIndex+natal.nakIndex+sky.tithiNumber)%closings.length;
 const keys=["en","hi","pa"];const readings={};for(let i=0;i<3;i++)readings[keys[i]]=greetings[i]+" "+themes[house][i]+" "+closings[Math.floor(close)][i];
 return {date:key,timezone:tz,house:house+1,moonRashi:P.rashis[current],transitNakshatra:sky.nakshatra,tithi:sky.tithi,readings};
}
return {birthInstant,chart,daily,ascendant,dateKey,CITIES,signEnglish,signHindi,signPunjabi};
});
