package com.chandra.panchang;

import android.graphics.*;
import android.content.Context;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

public final class ChandraRenderer {
    private static final int BG=Color.rgb(9,11,18), CARD=Color.rgb(18,24,37), INK=0xfff2eee6, SUB=0xffa2afc4,GOLD=0xffd4aa72, BLUE=0xff91a8df, RED=0xfff3655d, EDGE=0xff30394c;
    private static final String[] MSHORT={"CHAITRA","VAISHAKHA","JYESHTHA","ASHADHA","SHRAVANA","BHADRAPADA","ASHWIN","KARTIKA","MARGASHIRSHA","PAUSHA","MAGHA","PHALGUNA"};
    private ChandraTheme theme=ChandraTheme.of(ChandraTheme.DEFAULT_DARK);
    private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
    private final Bitmap moonPhoto;
    private boolean photographicMoon;
    private final Typeface sans=Typeface.create("sans-serif",Typeface.NORMAL), medium=Typeface.create("sans-serif-medium",Typeface.NORMAL);
    public ChandraRenderer(Context context){
        p.setTextAlign(Paint.Align.CENTER);
        Bitmap image=null;
        try(InputStream in=context.getAssets().open("moon-near-side.jpg")){image=BitmapFactory.decodeStream(in);}catch(Exception ignored){}
        moonPhoto=image;
    }
    private void fill(Canvas c,int color,float x,float y,float r){p.setShader(null);p.setStyle(Paint.Style.FILL);p.setColor(theme.color(color));c.drawCircle(x,y,r,p);}
    private void text(Canvas c,String s,float x,float baseline,float size,int color,boolean bold){p.setShader(null);p.setStyle(Paint.Style.FILL);p.setTypeface(bold?medium:sans);p.setTextSize(size);p.setColor(theme.color(color));p.setTextAlign(Paint.Align.CENTER);c.drawText(s,x,baseline,p);}
    private void arc(Canvas c,float cx,float cy,float r,float angle,float extent,int color,float stroke){p.setShader(null);p.setColor(theme.color(color));p.setStrokeWidth(stroke);p.setStyle(Paint.Style.STROKE);p.setStrokeCap(Paint.Cap.BUTT);c.drawArc(cx-r,cy-r,cx+r,cy+r,angle-90,extent,false,p);p.setStyle(Paint.Style.FILL);}
    private float x(float c,float r,double a){return c+r*(float)Math.cos(Math.toRadians(a-90));}
    private float y(float c,float r,double a){return c+r*(float)Math.sin(Math.toRadians(a-90));}
    private static double rnd(int n){double v=Math.sin(n*195.317+18.9)*43758.5453;return v-Math.floor(v);}
    private void asterism(Canvas c,int n,float cx,float cy,float scale,boolean active){
        float[][] stars=Asterisms.POINTS[n];
        int[][] edges=Asterisms.EDGES[n];
        p.setShader(null); p.setStyle(Paint.Style.STROKE);p.setStrokeCap(Paint.Cap.ROUND);
        for(int[] link:edges){float[] a=stars[link[0]],b=stars[link[1]];
            p.setColor(theme.color(active?(link[2]==1?0xffe6c27f:0xff6c7a91):(link[2]==1?0xff8799b7:0xff3b4a63)));
            p.setStrokeWidth(Math.max(.7f,scale*(link[2]==1?.065f:.035f)));
            c.drawLine(cx+a[0]*scale,cy+a[1]*scale,cx+b[0]*scale,cy+b[1]*scale,p);
        }
        p.setStyle(Paint.Style.FILL);
        for(float[] a:stars){float r=Math.max(.7f,scale*(a[3]==1?.075f:.043f)*(0.7f+a[2]*.5f));float px=cx+a[0]*scale,py=cy+a[1]*scale;
            if(active&&a[3]==1)glow(c,px,py,r*2.5f,0x55efcb91);
            fill(c,a[3]==1?(active?0xffffe1a8:0xffdce5f5):(active?0xffa0b2cc:0xff71809c),px,py,r);
        }
    }
    private void namedAsterism(Canvas c,Panchang.Data d,float cx,float cy,float font,float scale){
        String name=d.nakshatra()+" · Pada "+d.pada;
        p.setTypeface(medium);p.setTextSize(font);float tw=p.measureText(name);
        float iconWidth=scale*2.1f,gap=scale*.55f,total=tw+iconWidth+gap;
        float ix=cx-total/2+iconWidth/2,tx=ix+iconWidth/2+gap+tw/2;
        asterism(c,d.nakIndex,ix,cy-font*.32f,scale,true);
        text(c,name,tx,cy,font,BLUE,true);
    }
    private void ring(Canvas c,float cx,float cy,float radius,Panchang.Data d,boolean labels){
        float k=radius/230f;
        arc(c,cx,cy,230*k,0,360,EDGE,1.1f*k);
        for(int i=0;i<27;i++){
            float step=360f/27,mid=i*step+step/2,ang=i*step+.65f;boolean active=i==d.nakIndex;
            arc(c,cx,cy,201*k,ang,step-1.3f,active?0xff40362a:0xff101723,52*k);
            arc(c,cx,cy,226*k,ang,step-1.3f,active?GOLD:EDGE,active?1.7f*k:.6f*k);
            asterism(c,i,x(cx,201*k,mid),y(cy,201*k,mid),17.7f*k,active);
        }
        for(int i=0;i<12;i++){
            boolean active=i==d.masaIndex;float angle=i*30+1.1f,mid=i*30+15;
            arc(c,cx,cy,139*k,angle,27.8f,active?0xff33456b:0xff121927,52*k);
            arc(c,cx,cy,164.5f*k,angle,27.8f,active?BLUE:EDGE,active?1.5f*k:.7f*k);
            if(labels)text(c,MSHORT[i],x(cx,138*k,mid),y(cy,138*k,mid)+3*k,active?8.5f*k:6.6f*k,active?0xffe5edff:0xff7e8ba5,active);
        }
        arc(c,cx,cy,106*k,0,360,EDGE,1*k);
        boolean usePhoto=photographicMoon&&moonPhoto!=null;
        moon(c,cx,cy,(usePhoto?66:52)*k,d.phase,usePhoto);
        text(c,Math.round(d.lit*100)+"% LIT",cx,cy+79*k,10*k,SUB,true);
        markerLegend(c,cx,cy+94*k,k);
        float mx=x(cx,174*k,d.moon),my=y(cy,174*k,d.moon),sx=x(cx,174*k,d.sun),sy=y(cy,174*k,d.sun);
        glow(c,mx,my,15*k,0x55e2e4f9);if(!theme.dark)fill(c,0xff515b6d,mx,my,8*k);fill(c,0xfff7f0dc,mx,my,7*k);glow(c,sx,sy,13*k,0x66f3655d);fill(c,RED,sx,sy,5.5f*k);
    }
    private void glow(Canvas c,float cx,float cy,float r,int color){p.setStyle(Paint.Style.FILL);p.setShader(new RadialGradient(cx,cy,r,new int[]{theme.color(color),Color.TRANSPARENT},null,Shader.TileMode.CLAMP));c.drawCircle(cx,cy,r,p);p.setShader(null);}
    private void markerLegend(Canvas c,float cx,float y,float k){
        fill(c,0xfff7f0dc,cx-48*k,y-2.5f*k,3*k);
        text(c,"Moon sign",cx-23*k,y,8*k,SUB,true);
        fill(c,RED,cx+5*k,y-2.5f*k,3*k);
        text(c,"Sun sign",cx+29*k,y,8*k,SUB,true);
    }
    private void moon(Canvas c,float cx,float cy,float r,double phase,boolean usePhoto){
        fill(c,0xff252c3a,cx,cy,r);
        double side=phase<180?1:-1,cos=Math.cos(Math.toRadians(phase));
        Path path=new Path();
        for(int i=0;i<=80;i++){double y=-1+2*i/80.0;float px=cx+(float)(side*r*Math.sqrt(Math.max(0,1-y*y))),py=cy+(float)(r*y);if(i==0)path.moveTo(px,py);else path.lineTo(px,py);}
        for(int i=80;i>=0;i--){double y=-1+2*i/80.0;path.lineTo(cx+(float)(side*cos*r*Math.sqrt(Math.max(0,1-y*y))),cy+(float)(r*y));}
        path.close();p.setStyle(Paint.Style.FILL);
        if(usePhoto){
            // Fixed NASA near-side photograph; current phase masks the illuminated portion.
            // Source 512x497, visible lunar limb centred at 258,251 with radius ~244.
            float scale=r/244f;
            RectF dest=new RectF(cx-258*scale,cy-251*scale,cx+254*scale,cy+246*scale);
            Path disc=new Path();disc.addCircle(cx,cy,r,Path.Direction.CW);
            c.save();c.clipPath(disc);p.setShader(null);p.setColor(Color.WHITE);p.setAlpha(36);
            c.drawBitmap(moonPhoto,null,dest,p);p.setAlpha(255);
            if((1-cos)/2>1e-10){c.save();if((1-cos)/2<1-1e-10)c.clipPath(path);c.drawBitmap(moonPhoto,null,dest,p);c.restore();}
            c.restore();arc(c,cx,cy,r,0,360,0xff777e8d,.65f);return;
        }
        p.setShader(new RadialGradient(cx-r*.2f,cy-r*.15f,r*1.5f,new int[]{0xfff2edde,0xffbac0c9},null,Shader.TileMode.CLAMP));c.drawPath(path,p);p.setShader(null);
        c.save();c.clipPath(path);for(int i=0;i<26;i++){double a=i*137.507764;float rr=(float)(r*.85*rnd(i+30));fill(c,0x1b777c86,cx+rr*(float)Math.cos(a),cy+rr*(float)Math.sin(a),r*(.04f+(float)rnd(i+90)*.15f));}c.restore();
        arc(c,cx,cy,r,0,360,0xff515b6d,.8f);
    }
    private String date(long t,boolean local,String format){SimpleDateFormat f=new SimpleDateFormat(format,Locale.ENGLISH);f.setTimeZone(local?TimeZone.getDefault():TimeZone.getTimeZone("Asia/Kolkata"));return f.format(new Date(t));}
    /** Draw within the real viewport. Reserve top and bottom launcher/lock-screen regions. */
    public void draw(Canvas c,Panchang.Data d,boolean local,boolean minimal,float vertical,boolean darkMode,boolean photographicMoon){
        this.photographicMoon=photographicMoon;
        theme=ChandraTheme.of(darkMode);
        int w=c.getWidth(),h=c.getHeight();if(w<=0||h<=0)return;
        p.setStyle(Paint.Style.FILL);p.setShader(new LinearGradient(0,0,w,h,new int[]{theme.color(BG),theme.color(0xff101725),theme.color(BG)},null,Shader.TileMode.CLAMP));c.drawRect(0,0,w,h,p);p.setShader(null);
        float cx=w/2f;float width=Math.min(w,h*.68f),u=width/500f;
        for(int i=0;i<110;i++)fill(c,i%15==0?0x88a6bada:0x338ca3c5,(float)(rnd(i)*w),(float)(rnd(i+200)*h),(i%15==0?1.35f:.55f)*u);
        if(d==null){text(c,"Chandra",cx,h*.48f,34*u,INK,true);text(c,"Lunar data unavailable for this date",cx,h*.52f,15*u,SUB,false);return;}
        // On tall phones: ring center is around 43%; on landscape, keep it left of center and data to its right.
        boolean landscape=w>h;
        if(landscape){float r=Math.min(w*.23f,h*.39f);ring(c,w*.29f,h*.50f,r,d,true);float tx=w*.72f;float scale=h/500f;
            text(c,"CHANDRA",tx,h*.23f,15*scale,GOLD,true);text(c,d.masa(),tx,h*.35f,34*scale,INK,true);text(c,d.paksha+" "+d.tithi,tx,h*.44f,23*scale,INK,false);namedAsterism(c,d,tx,h*.52f,20*scale,17*scale);text(c,d.phaseName+" · "+Math.round(d.lit*100)+"% lit",tx,h*.60f,15*scale,SUB,false);text(c,"Tithi until "+date(d.tithiEnd,local,"d MMM, h:mm a"),tx,h*.69f,15*scale,SUB,false);text(c,"Nakshatra until "+date(d.nakEnd,local,"d MMM, h:mm a"),tx,h*.75f,15*scale,SUB,false);return;}
        float cy=h*vertical,r=width*.455f;
        text(c,"C H A N D R A",cx,cy-r-34*u,17*u,GOLD,true);
        text(c,date(d.time,local,"EEE, d MMM yyyy"),cx,cy-r-12*u,12*u,SUB,false);
        ring(c,cx,cy,r,d,true);
        if(minimal){namedAsterism(c,d,cx,cy+r+32*u,20*u,19*u);return;}
        float cardY=cy+r+34*u;float maxY=h*.84f;float dy=Math.min(1f,(maxY-cardY)/(159*u));dy=Math.max(.68f,dy);
        text(c,d.masa(),cx,cardY,36*u*dy,INK,true);
        text(c,Panchang.MASA_HI[d.masaIndex]+" · "+(d.purnimanta?"Purnimanta":"Amanta"),cx,cardY+23*u*dy,13*u*dy,SUB,false);
        text(c,d.paksha+" Paksha  ·  "+d.tithi,cx,cardY+56*u*dy,21*u*dy,GOLD,true);
        namedAsterism(c,d,cx,cardY+86*u*dy,20*u*dy,18*u*dy);
        text(c,d.phaseName+"  ·  "+Math.round(d.lit*100)+"% illuminated",cx,cardY+111*u*dy,14*u*dy,SUB,false);
        text(c,"Tithi ends "+date(d.tithiEnd,local,"d MMM, h:mm a"),cx,cardY+137*u*dy,12*u*dy,SUB,false);
        text(c,"Nakshatra ends "+date(d.nakEnd,local,"d MMM, h:mm a")+" "+(local?"":"IST"),cx,cardY+155*u*dy,12*u*dy,SUB,false);
    }
}
