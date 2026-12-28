const fs=require('fs'), A=require('./tools/astronomy.cjs'), P=require('./tools/panchang.cjs');
const start=Date.UTC(1999,11,1),end=Date.UTC(2071,1,1),step=6*3600*1000,count=Math.floor((end-start)/step)+1;
const out=Buffer.alloc(24+count*16);out.write('CHND',0);out.writeBigInt64BE(BigInt(start),4);out.writeInt32BE(step,12);out.writeInt32BE(count,16);out.writeInt32BE(1,20);
for(let i=0;i<count;i++){let d=new Date(start+i*step);[P.moon(d),P.sun(d),P.moonPhase(d),A.Illumination(A.Body.Moon,d).phase_fraction].forEach((x,j)=>out.writeFloatBE(x,24+i*16+j*4));}
fs.writeFileSync('app/src/main/assets/ephemeris.bin',out);console.log('Generated',count,'samples',out.length,'bytes');
