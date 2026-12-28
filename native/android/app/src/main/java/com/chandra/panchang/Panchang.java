package com.chandra.panchang;

import java.io.*;
import java.util.Locale;

/** Offline geocentric ephemeris, generated from Astronomy Engine 2.1.19.
 *  Sidereal longitudes use the same approximate Lahiri correction as Chandra.
 *  Current-instant calculations, not sunrise-based festival dates.
 */
public final class Panchang {
    public static final String[] MASA={"Chaitra","Vaishakha","Jyeshtha","Ashadha","Shravana","Bhadrapada","Ashwin","Kartika","Margashirsha","Pausha","Magha","Phalguna"};
    public static final String[] MASA_HI={"चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद","आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन"};
    public static final String[] NAK={"Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"};
    public static final String[] NAK_SHORT={"ASH","BHA","KRI","ROH","MRI","ARD","PUN","PUS","ASL","MAG","P.PHA","U.PHA","HAS","CHI","SWA","VIS","ANU","JYE","MUL","P.ASH","U.ASH","SHR","DHA","SHA","P.BHA","U.BHA","REV"};
    public static final String[] TITHI={"Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi"};
    private static final long DAY=86400000L, HOUR=3600000L;
    private final long start; private final int step,n; private final float[][] v;
    public Panchang(InputStream stream) throws IOException {
        try(DataInputStream in=new DataInputStream(new BufferedInputStream(stream))){
            if(in.readInt()!=0x43484e44) throw new IOException("Invalid lunar ephemeris");
            start=in.readLong();step=in.readInt();n=in.readInt();int version=in.readInt();
            if(n<10||n>200000||step<=0||version!=1) throw new IOException("Invalid ephemeris dimensions");
            v=new float[4][n];for(int i=0;i<n;i++)for(int j=0;j<4;j++)v[j][i]=in.readFloat();
        }
    }
    static double wrap(double x){x%=360;return x<0?x+360:x;}
    static double near(double x,double ref){return ref+wrap(x-ref+180)-180;}
    public double sample(long t,int channel){
        double idx=(t-start)/(double)step;int i=(int)Math.floor(idx);
        if(i<1||i+2>=n)throw new IllegalArgumentException("Date outside bundled 2000–2070 ephemeris");
        double f=idx-i,y1=v[channel][i],y0=v[channel][i-1],y2=v[channel][i+1],y3=v[channel][i+2];
        if(channel<3){y0=near(y0,y1);y2=near(y2,y1);y3=near(y3,y2);}
        double r=y1+0.5*f*(y2-y0+f*(2*y0-5*y1+4*y2-y3+f*(3*(y1-y2)+y3-y0)));
        return channel<3?wrap(r):Math.max(0,Math.min(1,r));
    }
    private long phaseBoundary(long t,double target,boolean forward){
        double now=sample(t,2), remain=forward?wrap(target-now):wrap(now-target);
        if(remain<1e-5)return t;
        long lo=t,hi=t;double sign=forward?1:-1,travel=0,last=now;
        // Unwrap incrementally so a target just behind us is found on the next cycle.
        for(int i=1;i<=145;i++){
            long test=t+(long)(sign*i*6*HOUR);
            double lon=sample(test,2),inc=forward?wrap(lon-last):wrap(last-lon);
            if(travel+inc>=remain){hi=test;break;}
            travel+=inc;lo=test;last=lon;
        }
        if(hi==t)throw new IllegalArgumentException("Moon phase unavailable");
        final double reference=last,already=travel;
        for(int i=0;i<40&&Math.abs(hi-lo)>1000;i++){
            long mid=lo+(hi-lo)/2;double lon=sample(mid,2);
            double elapsed=already+(forward?wrap(lon-reference):wrap(reference-lon));
            if(elapsed>=remain)hi=mid;else lo=mid;
        }
        return hi;
    }
    private long nextNak(long t,int initial){
        final double width=360.0/27;long lo=t,hi=t;
        for(int i=1;i<=12;i++){long test=t+i*6*HOUR;if((int)(sample(test,0)/width)!=initial){hi=test;break;}lo=test;}
        if(hi==t)throw new IllegalArgumentException("Nakshatra boundary unavailable");
        while(hi-lo>1000){long mid=lo+(hi-lo)/2;if((int)(sample(mid,0)/width)==initial)lo=mid;else hi=mid;}
        return hi;
    }
    public Data calculate(long now,boolean purnimanta){
        double moon=sample(now,0),sun=sample(now,1),phase=sample(now,2),lit=sample(now,3),width=360.0/27;
        int ti=(int)(phase/12),ni=(int)(moon/width),pada=(int)((moon%width)/(width/4))+1;
        long previous=phaseBoundary(now,0,false),next=phaseBoundary(now,0,true);
        long basis=purnimanta&&ti>=15?next:previous;
        long end=phaseBoundary(basis+60000L,0,true);
        int sign=(int)(sample(basis,1)/30),nextSign=(int)(sample(end,1)/30),mi=(sign+1)%12;
        String tithi=ti==14?"Purnima":ti==29?"Amavasya":TITHI[ti%15];
        String paksha=ti<15?"Shukla":"Krishna";
        String phaseName=phase<6||phase>354?"Near New Moon":phase<84?"Waxing Crescent":phase<96?"First Quarter":phase<174?"Waxing Gibbous":phase<186?"Near Full Moon":phase<264?"Waning Gibbous":phase<276?"Last Quarter":"Waning Crescent";
        long te=phaseBoundary(now,((ti+1)*12)%360,true),ne=nextNak(now,ni);
        return new Data(now,moon,sun,phase,lit,mi,sign==nextSign,ti,ni,pada,tithi,paksha,phaseName,te,ne,next,phaseBoundary(now,180,true),purnimanta);
    }
    public static final class Data{
        public final long time,tithiEnd,nakEnd,nextNew,nextFull;
        public final double moon,sun,phase,lit;
        public final int masaIndex,tithiIndex,nakIndex,pada;
        public final boolean adhika,purnimanta;
        public final String tithi,paksha,phaseName;
        Data(long time,double moon,double sun,double phase,double lit,int mi,boolean adhika,int ti,int ni,int pada,String tithi,String paksha,String phaseName,long te,long ne,long nn,long nf,boolean pur){
            this.time=time;this.moon=moon;this.sun=sun;this.phase=phase;this.lit=lit;this.masaIndex=mi;this.adhika=adhika;this.tithiIndex=ti;this.nakIndex=ni;this.pada=pada;this.tithi=tithi;this.paksha=paksha;this.phaseName=phaseName;this.tithiEnd=te;this.nakEnd=ne;this.nextNew=nn;this.nextFull=nf;this.purnimanta=pur;
        }
        public String masa(){return (adhika?"Adhika ":"")+MASA[masaIndex];}
        public String nakshatra(){return NAK[nakIndex];}
        public String line(){return String.format(Locale.ROOT,"%s | %s %s | %s P%d | %.3f%% | %d | %d",masa(),paksha,tithi,nakshatra(),pada,lit*100,tithiEnd,nakEnd);}
    }
}
