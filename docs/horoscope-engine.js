/* Chandra chart-aware horoscope. Astronomical positions use Astronomy Engine; readings are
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
function planetPositions(date){
 const positions=[position("Sun",P.sun(date)),position("Moon",P.moon(date))];
 for(const name of ["Mercury","Venus","Mars","Jupiter","Saturn"])positions.push(position(name,A.Ecliptic(A.GeoVector(A.Body[name],date,true)).elon-P.ayan(date)));
 const T=(+date-Date.UTC(2000,0,1,12))/86400000/36525,node=wrap(125.04452-1934.136261*T+.0020708*T*T+T*T*T/450000-P.ayan(date));
 positions.push(position("Rahu",node),position("Ketu",node+180));
 return positions;
}
function chart(profile){
 const b=birthInstant(profile.date,profile.time,profile.tz,profile.fold||"earlier"),date=b.date;
 if(+date>Date.now())throw Error("Birth date and time must not be in the future.");
 const p=P.calculate(date,"amanta"),positions=planetPositions(date);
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
// Original editorial prompts, not quotations or predictions. The lunar mansion,
// tithi phase, house and angular contacts determine the content, not a random horoscope.
const nakActions=[
 ["Give a task you have postponed a gentle start.","जिस काम को टाल रहे थे, उसकी सहज शुरुआत करें।","ਜਿਹੜਾ ਕੰਮ ਟਾਲਿਆ ਸੀ, ਉਸ ਦੀ ਹੌਲੀ ਸ਼ੁਰੂਆਤ ਕਰੋ।"],
 ["Decide what you can reasonably carry, and what you can set down.","तय करें कि आप कौन-सी जिम्मेदारी निभा सकते हैं और किसे छोड़ सकते हैं।","ਤੈਅ ਕਰੋ ਕਿਹੜੀ ਜ਼ਿੰਮੇਵਾਰੀ ਨਿਭਾ ਸਕਦੇ ਹੋ ਅਤੇ ਕਿਹੜੀ ਛੱਡ ਸਕਦੇ ਹੋ।"],
 ["Clear away one distraction before deciding what matters most.","सबसे जरूरी बात तय करने से पहले एक भटकाव दूर करें।","ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਗੱਲ ਤੈਅ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਰੁਕਾਵਟ ਹਟਾਓ।"],
 ["Nurture something that has been quietly growing.","जो धीरे-धीरे बढ़ रहा है, उसे आज थोड़ा समय और देखभाल दें।","ਜੋ ਹੌਲੀ-ਹੌਲੀ ਵਧ ਰਿਹਾ ਹੈ, ਉਸ ਨੂੰ ਅੱਜ ਸਮਾਂ ਤੇ ਦੇਖਭਾਲ ਦਿਓ।"],
 ["Follow a question rather than rushing toward an answer.","जल्दी उत्तर खोजने के बजाय किसी सवाल को ध्यान से समझें।","ਜਲਦੀ ਜਵਾਬ ਲੱਭਣ ਦੀ ਬਜਾਏ ਕਿਸੇ ਸਵਾਲ ਨੂੰ ਸਮਝੋ।"],
 ["Allow an unsettled feeling to pass before responding.","बेचैनी कम होने दें, फिर प्रतिक्रिया दें।","ਬੇਚੈਨੀ ਘਟਣ ਦਿਓ, ਫਿਰ ਜਵਾਬ ਦਿਓ।"],
 ["Return to a practice that once brought clarity.","उस अभ्यास की ओर लौटें जिससे पहले स्पष्टता मिली थी।","ਉਸ ਅਭਿਆਸ ਵੱਲ ਮੁੜੋ ਜਿਸ ਨਾਲ ਪਹਿਲਾਂ ਸਪਸ਼ਟਤਾ ਮਿਲੀ ਸੀ।"],
 ["Offer care in a practical, sustainable way.","किसी की मदद ऐसे करें जिसे आप लगातार निभा सकें।","ਮਦਦ ਅਜਿਹੇ ਢੰਗ ਨਾਲ ਕਰੋ ਜੋ ਤੁਸੀਂ ਲਗਾਤਾਰ ਨਿਭਾ ਸਕੋ।"],
 ["Notice your boundaries before taking on someone else's concerns.","दूसरों की चिंता अपनाने से पहले अपनी सीमाएं पहचानें।","ਦੂਜਿਆਂ ਦੀ ਚਿੰਤਾ ਲੈਣ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣੀਆਂ ਹੱਦਾਂ ਪਛਾਣੋ।"],
 ["Recall a lesson passed down by someone you respect.","किसी आदरणीय व्यक्ति से मिली सीख याद करें।","ਕਿਸੇ ਸਤਿਕਾਰਯੋਗ ਵਿਅਕਤੀ ਤੋਂ ਮਿਲੀ ਸਿੱਖਿਆ ਯਾਦ ਕਰੋ।"],
 ["Give yourself a moment of enjoyment without needing to earn it.","बिना किसी शर्त के आनंद का एक पल अपने लिए रखें।","ਬਿਨਾਂ ਕਿਸੇ ਸ਼ਰਤ ਦੇ ਖੁਸ਼ੀ ਦਾ ਇੱਕ ਪਲ ਆਪਣੇ ਲਈ ਰੱਖੋ।"],
 ["Follow through on a promise you freely chose.","अपनी इच्छा से किए गए किसी वादे को निभाएं।","ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਕੀਤਾ ਕੋਈ ਵਾਅਦਾ ਨਿਭਾਓ।"],
 ["Use your hands or skills to improve something tangible.","अपने हुनर से किसी ठोस काम को बेहतर बनाएं।","ਆਪਣੇ ਹੁਨਰ ਨਾਲ ਕਿਸੇ ਠੋਸ ਕੰਮ ਨੂੰ ਬਿਹਤਰ ਬਣਾਓ।"],
 ["Sketch a rough plan before refining the details.","बारीकियों से पहले योजना का एक मोटा खाका बनाएं।","ਵੇਰਵਿਆਂ ਤੋਂ ਪਹਿਲਾਂ ਯੋਜਨਾ ਦਾ ਇੱਕ ਖਾਕਾ ਬਣਾਓ।"],
 ["Make a little room for independence and flexibility.","स्वतंत्रता और लचीलेपन के लिए थोड़ी जगह रखें।","ਆਜ਼ਾਦੀ ਅਤੇ ਲਚਕ ਲਈ ਥੋੜ੍ਹੀ ਜਗ੍ਹਾ ਰੱਖੋ।"],
 ["Choose one meaningful goal rather than competing priorities.","कई प्राथमिकताओं के बजाय एक सार्थक लक्ष्य चुनें।","ਕਈ ਤਰਜੀਹਾਂ ਦੀ ਬਜਾਏ ਇੱਕ ਸਾਰਥਕ ਟੀਚਾ ਚੁਣੋ।"],
 ["Check in with a friend without expecting anything in return.","बिना किसी अपेक्षा के किसी मित्र का हाल पूछें।","ਬਿਨਾਂ ਕਿਸੇ ਉਮੀਦ ਦੇ ਕਿਸੇ ਦੋਸਤ ਦਾ ਹਾਲ ਪੁੱਛੋ।"],
 ["Use your experience to support someone, not to control the outcome.","अपने अनुभव से किसी का साथ दें, नतीजे को नियंत्रित न करें।","ਆਪਣੇ ਤਜਰਬੇ ਨਾਲ ਕਿਸੇ ਦਾ ਸਾਥ ਦਿਓ, ਨਤੀਜੇ ਨੂੰ ਕਾਬੂ ਨਾ ਕਰੋ।"],
 ["Look at the root of a problem instead of treating only its symptoms.","केवल लक्षणों के बजाय समस्या की जड़ को देखें।","ਸਿਰਫ਼ ਲੱਛਣਾਂ ਦੀ ਬਜਾਏ ਸਮੱਸਿਆ ਦੀ ਜੜ੍ਹ ਵੇਖੋ।"],
 ["Review an assumption before defending it.","किसी धारणा का बचाव करने से पहले उसे परखें।","ਕਿਸੇ ਧਾਰਨਾ ਦਾ ਪੱਖ ਲੈਣ ਤੋਂ ਪਹਿਲਾਂ ਉਸ ਨੂੰ ਪਰਖੋ।"],
 ["Take a steady step toward a long-term responsibility.","दीर्घकालिक जिम्मेदारी की ओर एक स्थिर कदम बढ़ाएं।","ਲੰਮੇ ਸਮੇਂ ਦੀ ਜ਼ਿੰਮੇਵਾਰੀ ਵੱਲ ਇੱਕ ਮਜ਼ਬੂਤ ਕਦਮ ਚੁੱਕੋ।"],
 ["Listen to understand, not simply to reply.","सिर्फ जवाब देने के लिए नहीं, समझने के लिए सुनें।","ਸਿਰਫ਼ ਜਵਾਬ ਦੇਣ ਲਈ ਨਹੀਂ, ਸਮਝਣ ਲਈ ਸੁਣੋ।"],
 ["Find a rhythm that makes shared work easier.","ऐसी लय खोजें जिससे मिलकर काम करना आसान हो।","ਅਜਿਹੀ ਲੈ ਲੱਭੋ ਜਿਸ ਨਾਲ ਮਿਲ ਕੇ ਕੰਮ ਕਰਨਾ ਸੌਖਾ ਹੋਵੇ।"],
 ["Make time for quiet observation and an honest check-in with yourself.","शांत अवलोकन और अपने मन से ईमानदार बातचीत के लिए समय निकालें।","ਸ਼ਾਂਤ ਨਿਰੀਖਣ ਅਤੇ ਆਪਣੇ ਮਨ ਨਾਲ ਇਮਾਨਦਾਰ ਗੱਲ ਲਈ ਸਮਾਂ ਕੱਢੋ।"],
 ["Consider what you believe and how it shows up in your actions.","सोचें कि आपकी मान्यताएं आपके कामों में कैसे दिखती हैं।","ਸੋਚੋ ਕਿ ਤੁਹਾਡੇ ਵਿਸ਼ਵਾਸ ਤੁਹਾਡੇ ਕੰਮਾਂ ਵਿੱਚ ਕਿਵੇਂ ਦਿਖਦੇ ਹਨ।"],
 ["Be patient with a task that needs time to settle.","जिस काम को समय चाहिए, उसके साथ धैर्य रखें।","ਜਿਸ ਕੰਮ ਨੂੰ ਸਮਾਂ ਚਾਹੀਦਾ ਹੈ, ਉਸ ਨਾਲ ਧੀਰਜ ਰੱਖੋ।"],
 ["Finish a small unfinished task with care before starting another.","नया काम शुरू करने से पहले एक छोटा अधूरा काम ध्यान से पूरा करें।","ਨਵਾਂ ਕੰਮ ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਛੋਟਾ ਅਧੂਰਾ ਕੰਮ ਧਿਆਨ ਨਾਲ ਪੂਰਾ ਕਰੋ।"]
];
// The twelve sign-relative areas are used for the transit planet's whole-sign house.
const houseTopics=[
 ["your own priorities","अपनी प्राथमिकताएं","ਆਪਣੀਆਂ ਤਰਜੀਹਾਂ"],
 ["personal resources and values","अपने संसाधन और मूल्य","ਆਪਣੇ ਸਰੋਤ ਅਤੇ ਮੁੱਲ"],
 ["communication and learning","संवाद और सीख","ਗੱਲਬਾਤ ਅਤੇ ਸਿੱਖਣ"],
 ["home and family","घर और परिवार","ਘਰ ਅਤੇ ਪਰਿਵਾਰ"],
 ["creative interests","रचनात्मक रुचियां","ਰਚਨਾਤਮਕ ਰੁਚੀਆਂ"],
 ["daily routines and responsibilities","दिनचर्या और जिम्मेदारियां","ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ ਅਤੇ ਜ਼ਿੰਮੇਵਾਰੀਆਂ"],
 ["close relationships","करीबी रिश्ते","ਨੇੜਲੇ ਰਿਸ਼ਤੇ"],
 ["shared responsibilities and change","साझी जिम्मेदारियां और बदलाव","ਸਾਂਝੀਆਂ ਜ਼ਿੰਮੇਵਾਰੀਆਂ ਅਤੇ ਬਦਲਾਅ"],
 ["learning and broader perspectives","सीख और व्यापक दृष्टिकोण","ਸਿੱਖਣ ਅਤੇ ਵਿਆਪਕ ਨਜ਼ਰੀਏ"],
 ["work and long-term goals","काम और दीर्घकालिक लक्ष्य","ਕੰਮ ਅਤੇ ਲੰਮੇ ਸਮੇਂ ਦੇ ਟੀਚੇ"],
 ["friends and shared goals","मित्र और साझा लक्ष्य","ਦੋਸਤ ਅਤੇ ਸਾਂਝੇ ਟੀਚੇ"],
 ["rest and personal reflection","आराम और आत्मचिंतन","ਆਰਾਮ ਅਤੇ ਆਤਮ-ਚਿੰਤਨ"]
];
const planetTopics={
 Sun:["purpose and confidence","उद्देश्य और आत्मविश्वास","ਮਕਸਦ ਅਤੇ ਆਤਮ-ਵਿਸ਼ਵਾਸ"],
 Moon:["feelings and comfort","भावनाएं और सुकून","ਭਾਵਨਾਵਾਂ ਅਤੇ ਸਕੂਨ"],
 Mercury:["ideas and conversations","विचार और बातचीत","ਵਿਚਾਰ ਅਤੇ ਗੱਲਬਾਤ"],
 Venus:["connection and enjoyment","रिश्ते और आनंद","ਰਿਸ਼ਤੇ ਅਤੇ ਆਨੰਦ"],
 Mars:["energy and initiative","ऊर्जा और पहल","ਊਰਜਾ ਅਤੇ ਪਹਿਲ"],
 Jupiter:["learning and perspective","सीख और दृष्टिकोण","ਸਿੱਖਣ ਅਤੇ ਨਜ਼ਰੀਆ"],
 Saturn:["patience and discipline","धैर्य और अनुशासन","ਧੀਰਜ ਅਤੇ ਅਨੁਸ਼ਾਸਨ"],
 Rahu:["new interests and ambitions","नई रुचियां और आकांक्षाएं","ਨਵੀਆਂ ਰੁਚੀਆਂ ਅਤੇ ਇੱਛਾਵਾਂ"],
 Ketu:["reflection and letting go","मनन और त्याग","ਵਿਚਾਰ ਅਤੇ ਛੱਡਣਾ"]
};
const planetActions={
 Sun:["Set a clear intention","एक स्पष्ट संकल्प बनाएं","ਇੱਕ ਸਪਸ਼ਟ ਇਰਾਦਾ ਬਣਾਓ"],
 Moon:["Pause to check what you need","रुककर अपनी जरूरत समझें","ਰੁਕ ਕੇ ਆਪਣੀ ਲੋੜ ਸਮਝੋ"],
 Mercury:["Ask a clarifying question","स्पष्टता के लिए एक सवाल पूछें","ਸਪਸ਼ਟਤਾ ਲਈ ਇੱਕ ਸਵਾਲ ਪੁੱਛੋ"],
 Venus:["Make space for a kind gesture","एक स्नेहपूर्ण काम के लिए जगह रखें","ਇੱਕ ਪਿਆਰ ਭਰੇ ਕੰਮ ਲਈ ਜਗ੍ਹਾ ਰੱਖੋ"],
 Mars:["Choose a manageable action","एक ऐसा कदम चुनें जिसे निभा सकें","ਇੱਕ ਅਜਿਹਾ ਕਦਮ ਚੁਣੋ ਜੋ ਨਿਭਾ ਸਕੋ"],
 Jupiter:["Consider a different perspective","एक अलग दृष्टिकोण पर विचार करें","ਇੱਕ ਵੱਖਰੇ ਨਜ਼ਰੀਏ ਬਾਰੇ ਸੋਚੋ"],
 Saturn:["Set a realistic pace","एक व्यावहारिक गति तय करें","ਇੱਕ ਵਿਹਾਰਕ ਰਫ਼ਤਾਰ ਤੈਅ ਕਰੋ"],
 Rahu:["Question an unfamiliar impulse","किसी नई इच्छा को परखें","ਕਿਸੇ ਨਵੀਂ ਇੱਛਾ ਨੂੰ ਪਰਖੋ"],
 Ketu:["Simplify what no longer serves you","जो अब उपयोगी नहीं है उसे सरल करें","ਜੋ ਹੁਣ ਲਾਭਦਾਇਕ ਨਹੀਂ ਉਸ ਨੂੰ ਸਰਲ ਕਰੋ"]
};
// Tithi prompts use the current lunation stage, with two equivalent action variants.
// Exact tithi and nakshatra are also exposed in the basis.
const phaseAdvice=[
 [["Make one modest start.","एक छोटी शुरुआत करें।","ਇੱਕ ਛੋਟੀ ਸ਼ੁਰੂਆਤ ਕਰੋ।"],["Write down a first step.","पहला कदम लिखें।","ਪਹਿਲਾ ਕਦਮ ਲਿਖੋ।"]],
 [["Build on something already underway.","जो शुरू हो चुका है, उसे आगे बढ़ाएं।","ਜੋ ਸ਼ੁਰੂ ਹੋ ਚੁੱਕਾ ਹੈ, ਉਸ ਨੂੰ ਅੱਗੇ ਵਧਾਓ।"],["Set aside time for steady progress.","धीमी और स्थिर प्रगति के लिए समय रखें।","ਹੌਲੀ ਅਤੇ ਲਗਾਤਾਰ ਤਰੱਕੀ ਲਈ ਸਮਾਂ ਰੱਖੋ।"]],
 [["Review progress without demanding perfection.","पूर्णता की मांग किए बिना प्रगति देखें।","ਸੰਪੂਰਨਤਾ ਦੀ ਮੰਗ ਕੀਤੇ ਬਿਨਾਂ ਤਰੱਕੀ ਵੇਖੋ।"],["Notice what is working before adding more.","और काम जोड़ने से पहले देखें क्या सही चल रहा है।","ਹੋਰ ਜੋੜਨ ਤੋਂ ਪਹਿਲਾਂ ਵੇਖੋ ਕੀ ਸਹੀ ਚੱਲ ਰਿਹਾ ਹੈ।"]],
 [["Acknowledge what has come to fruition.","जो फल मिला है, उसे स्वीकार करें।","ਜੋ ਫਲ ਮਿਲਿਆ ਹੈ, ਉਸ ਨੂੰ ਸਵੀਕਾਰ ਕਰੋ।"],["Give thanks for one completed effort.","किसी पूरे हुए प्रयास के लिए आभार जताएं।","ਕਿਸੇ ਪੂਰੇ ਹੋਏ ਯਤਨ ਲਈ ਸ਼ੁਕਰ ਕਰੋ।"]],
 [["Share a lesson from recent experience.","हाल के अनुभव से मिली सीख साझा करें।","ਹਾਲ ਦੇ ਤਜਰਬੇ ਤੋਂ ਮਿਲੀ ਸਿੱਖ ਸਾਂਝੀ ਕਰੋ।"],["Consider what you can pass on to someone else.","सोचें कि आप किसी और को क्या सिखा सकते हैं।","ਸੋਚੋ ਕਿ ਤੁਸੀਂ ਕਿਸੇ ਹੋਰ ਨੂੰ ਕੀ ਸਿਖਾ ਸਕਦੇ ਹੋ।"]],
 [["Release one task that is no longer necessary.","जो काम अब जरूरी नहीं है उसे छोड़ें।","ਜੋ ਕੰਮ ਹੁਣ ਜ਼ਰੂਰੀ ਨਹੀਂ ਉਹ ਛੱਡੋ।"],["Allow a little room in your schedule.","अपनी दिनचर्या में थोड़ी खाली जगह रखें।","ਆਪਣੀ ਰੁਟੀਨ ਵਿੱਚ ਥੋੜ੍ਹੀ ਖਾਲੀ ਜਗ੍ਹਾ ਰੱਖੋ।"]],
 [["Wrap up what you can and leave tomorrow open.","जितना हो सके उसे पूरा करें और कल के लिए जगह छोड़ें।","ਜਿੰਨਾ ਹੋ ਸਕੇ ਪੂਰਾ ਕਰੋ ਅਤੇ ਕੱਲ੍ਹ ਲਈ ਜਗ੍ਹਾ ਛੱਡੋ।"],["Choose an ending rather than another obligation.","नई जिम्मेदारी लेने के बजाय एक काम पूरा करें।","ਨਵੀਂ ਜ਼ਿੰਮੇਵਾਰੀ ਲੈਣ ਦੀ ਬਜਾਏ ਇੱਕ ਕੰਮ ਪੂਰਾ ਕਰੋ।"]],
 [["Make space for rest and a fresh intention.","आराम और नए संकल्प के लिए जगह रखें।","ਆਰਾਮ ਅਤੇ ਨਵੇਂ ਇਰਾਦੇ ਲਈ ਜਗ੍ਹਾ ਰੱਖੋ।"],["Take a quiet moment before a new beginning.","नई शुरुआत से पहले एक शांत पल लें।","ਨਵੀਂ ਸ਼ੁਰੂਆਤ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਸ਼ਾਂਤ ਪਲ ਲਵੋ।"]]
];
const planetNames={
 Sun:["Sun","सूर्य","ਸੂਰਜ"],Moon:["Moon","चंद्र","ਚੰਦਰਮਾ"],Mercury:["Mercury","बुध","ਬੁੱਧ"],Venus:["Venus","शुक्र","ਸ਼ੁੱਕਰ"],Mars:["Mars","मंगल","ਮੰਗਲ"],Jupiter:["Jupiter","गुरु","ਗੁਰੂ"],Saturn:["Saturn","शनि","ਸ਼ਨੀ"],Rahu:["Rahu","राहु","ਰਾਹੂ"],Ketu:["Ketu","केतु","ਕੇਤੂ"]
};
const nakPunjabi=["ਅਸ਼ਵਿਨੀ","ਭਰਣੀ","ਕ੍ਰਿਤਿਕਾ","ਰੋਹਿਣੀ","ਮ੍ਰਿਗਸ਼ਿਰਾ","ਆਰਦਰਾ","ਪੁਨਰਵਸੂ","ਪੁਸ਼ਿਆ","ਆਸ਼ਲੇਸ਼ਾ","ਮਘਾ","ਪੂਰਵ ਫਾਲਗੁਨੀ","ਉੱਤਰ ਫਾਲਗੁਨੀ","ਹਸਤ","ਚਿਤਰਾ","ਸਵਾਤੀ","ਵਿਸ਼ਾਖਾ","ਅਨੁਰਾਧਾ","ਜਯੇਸ਼ਠਾ","ਮੂਲ","ਪੂਰਵ ਆਸ਼ਾੜਾ","ਉੱਤਰ ਆਸ਼ਾੜਾ","ਸ਼੍ਰਵਣ","ਧਨਿਸ਼ਠਾ","ਸ਼ਤਭਿਸ਼ਾ","ਪੂਰਵ ਭਾਦਰਪਦਾ","ਉੱਤਰ ਭਾਦਰਪਦਾ","ਰੇਵਤੀ"];
const tithiPunjabi=["ਪ੍ਰਤਿਪਦਾ","ਦ੍ਵਿਤੀਆ","ਤ੍ਰਿਤੀਆ","ਚਤੁਰਥੀ","ਪੰਚਮੀ","ਛੱਠੀ","ਸਪਤਮੀ","ਅਸ਼ਟਮੀ","ਨਵਮੀ","ਦਸ਼ਮੀ","ਏਕਾਦਸ਼ੀ","ਦ੍ਵਾਦਸ਼ੀ","ਤ੍ਰਯੋਦਸ਼ੀ","ਚਤੁਰਦਸ਼ੀ"];
function phaseBucket(t){return t<=4?0:t<=9?1:t<=14?2:t===15?3:t<=20?4:t<=25?5:t<30?6:7;}
function circularDistance(a,b){return Math.abs(wrap(a-b+180)-180);}
function selectContact(transits,natal){
 // Conjunction and opposition are simplified geometric contacts. Prioritize the
 // smallest measured deviation; when no contact is within 6°, label it nearest only.
 // Avoid duplicate node geometry: Ketu is already opposite Rahu.
 const candidates=[];
 for(const t of transits.filter(x=>x.name!=="Ketu")){
   for(const n of natal.filter(x=>x.name!=="Ketu")){
     const separation=circularDistance(t.lon,n.lon),aspect=separation<=90?"conjunction":"opposition",orb=Math.abs(separation-(aspect==="conjunction"?0:180));
     candidates.push({transit:t.name,natal:n.name,aspect,orb,separation,transitPosition:t,natalPosition:n});
   }
 }
 candidates.sort((a,b)=>a.orb-b.orb||a.transit.localeCompare(b.transit)||a.natal.localeCompare(b.natal));
 const c=candidates[0];return {...c,close:c.orb<=6};
}
function daily(natal,now=new Date(),tz="Asia/Kolkata"){
 const key=dateKey(now,tz),midday=birthInstant(key,"12:00",tz).date,sky=P.calculate(midday,"amanta"),transits=planetPositions(midday);
 const current=transits[1].index,house=(current-natal.moon.index+12)%12;
 const reference=natal.lagna||natal.moon;
 const contact=selectContact(transits,natal.positions);
 const focusHouse=(contact.transitPosition.index-reference.index+12)%12;
 // The natal mansion and pada are used as an editorial angle, not as a prediction.
 // The relative mansion is a real 27-sector distance; vary only the phrasing of
 // the same tithi phase using that distance, natal pada and the local civil date.
 const relativeNak=(sky.nakIndex-natal.nakIndex+27)%27;
 const dayIndex=Math.floor(+new Date(key+"T00:00:00Z")/86400000);
 const phaseVariant=((dayIndex+relativeNak+natal.pada)%2+2)%2;
 const keys=["en","hi","pa"],readings={},basis={};
 const signs=[signEnglish,signHindi,signPunjabi],naks=[P.nak,P.nakHi,nakPunjabi];
 const stage=phaseAdvice[phaseBucket(sky.tithiNumber)][phaseVariant];
 const tithiPa=sky.tithiNumber===15?"ਪੂਰਨਿਮਾ":sky.tithiNumber===30?"ਅਮਾਵਸਿਆ":tithiPunjabi[(sky.tithiNumber-1)%15];
 for(let i=0;i<3;i++){
   const lang=keys[i],area=houseTopics[focusHouse][i],topic=planetTopics[contact.natal][i],action=planetActions[contact.transit][i];
   const personal=[`Reflect on ${topic}, particularly in matters of ${area}. ${action}.`,`${topic} पर विचार करें, खासकर ${area} से जुड़ी बातों में। ${action}।`,`${topic} ਬਾਰੇ ਸੋਚੋ, ਖ਼ਾਸ ਕਰਕੇ ${area} ਨਾਲ ਜੁੜੀਆਂ ਗੱਲਾਂ ਵਿੱਚ। ${action}।`][i];
   readings[lang]=[greetings[i],nakActions[sky.nakIndex][i],personal,themes[house][i],stage[i]].join(" ");
   const sign=signs[i],nak=naks[i],phase=i===0?sky.paksha:i===1?(sky.paksha==="Shukla"?"शुक्ल":"कृष्ण"):(sky.paksha==="Shukla"?"ਸ਼ੁਕਲ":"ਕ੍ਰਿਸ਼ਨ");
   const tithi=[sky.tithi,sky.tihi,tithiPa][i],ref=[natal.lagna?"Lagna":"birth Moon",natal.lagna?"लग्न":"जन्म चंद्र",natal.lagna?"ਲਗਨ":"ਜਨਮ ਚੰਦਰਮਾ"][i];
   const aspect=contact.aspect==="conjunction"?["conjunction","युति","ਯੁਤੀ"][i]:["opposition","विपरीत स्थिति","ਵਿਰੋਧੀ ਸਥਿਤੀ"][i];
   const closeness=contact.close?["close contact","निकट संबंध","ਨੇੜਲਾ ਸੰਬੰਧ"][i]:["nearest contact (not close)","निकटतम संबंध (दूर)","ਸਭ ਤੋਂ ਨੇੜਲਾ ਸੰਬੰਧ (ਦੂਰ)"][i];
   const tName=planetNames[contact.transit][i],nName=planetNames[contact.natal][i],orb=contact.orb.toFixed(1)+"°";
   basis[lang]=[
     [`Local noon · ${tz}`,`स्थानीय दोपहर · ${tz}`,`ਸਥਾਨਕ ਦੁਪਹਿਰ · ${tz}`][i],
     [`Birth Moon: ${sign[natal.moon.index]} · ${nak[natal.nakIndex]} (pada ${natal.pada}); transit Moon: ${sign[current]} · ${nak[sky.nakIndex]} (pada ${sky.pada}) · ${phase} ${tithi}`,`जन्म चंद्र: ${sign[natal.moon.index]} · ${nak[natal.nakIndex]} (चरण ${natal.pada}); गोचर चंद्र: ${sign[current]} · ${nak[sky.nakIndex]} (चरण ${sky.pada}) · ${phase} ${tithi}`,`ਜਨਮ ਚੰਦਰਮਾ: ${sign[natal.moon.index]} · ${nak[natal.nakIndex]} (ਪਦ ${natal.pada}); ਗੋਚਰ ਚੰਦਰਮਾ: ${sign[current]} · ${nak[sky.nakIndex]} (ਪਦ ${sky.pada}) · ${phase} ${tithi}`][i],
     [`Moon house ${house+1} from birth Moon; focus house ${focusHouse+1} from ${ref} · ${tName} → natal ${nName}: ${aspect}, ${orb} from exact (${closeness})`,`जन्म चंद्र से चंद्र भाव ${house+1}; ${ref} से केंद्रित भाव ${focusHouse+1} · गोचर ${tName} → जन्म ${nName}: ${aspect}, सटीक कोण से ${orb} (${closeness})`,`ਜਨਮ ਚੰਦਰਮਾ ਤੋਂ ਚੰਦਰ ਭਾਵ ${house+1}; ${ref} ਤੋਂ ਕੇਂਦਰਿਤ ਭਾਵ ${focusHouse+1} · ਗੋਚਰ ${tName} → ਜਨਮ ${nName}: ${aspect}, ਸਹੀ ਕੋਣ ਤੋਂ ${orb} (${closeness})`][i]
   ].join("\n");
 }
 return {date:key,timezone:tz,house:house+1,moonRashi:P.rashis[current],transitNakshatra:sky.nakshatra,tithi:sky.tithi,transitNakIndex:sky.nakIndex,transitPada:sky.pada,tithiNumber:sky.tithiNumber,reference: natal.lagna?"lagna":"moon",focusHouse:focusHouse+1,contact,relativeNak,readings,basis};
}
return {birthInstant,chart,daily,ascendant,dateKey,CITIES,signEnglish,signHindi,signPunjabi};
});
