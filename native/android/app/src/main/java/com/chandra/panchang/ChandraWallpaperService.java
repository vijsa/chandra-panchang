package com.chandra.panchang;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.os.Handler;
import android.os.Looper;
import android.service.wallpaper.WallpaperService;
import android.util.Log;
import android.view.SurfaceHolder;

public final class ChandraWallpaperService extends WallpaperService {
    private static Panchang data;
    static synchronized Panchang engine(Context c){
        if(data==null)try{data=new Panchang(c.getAssets().open("ephemeris.bin"));}catch(Exception e){Log.e("Chandra","Ephemeris unavailable",e);}
        return data;
    }
    @Override public Engine onCreateEngine(){return new ChandraEngine();}
    private final class ChandraEngine extends Engine{
        private final Handler handler=new Handler(Looper.getMainLooper());
        private final ChandraRenderer renderer=new ChandraRenderer(ChandraWallpaperService.this);
        private final Runnable tick=new Runnable(){public void run(){render();}};
        private boolean visible=false, surfaceReady=false;
        private SharedPreferences prefs;
        private final SharedPreferences.OnSharedPreferenceChangeListener changed=new SharedPreferences.OnSharedPreferenceChangeListener(){public void onSharedPreferenceChanged(SharedPreferences p,String key){if(visible&&surfaceReady)render();}};
        @Override public void onCreate(SurfaceHolder h){super.onCreate(h);setTouchEventsEnabled(false);setOffsetNotificationsEnabled(false);prefs=getSharedPreferences("chandra",MODE_PRIVATE);prefs.registerOnSharedPreferenceChangeListener(changed);}
        @Override public void onVisibilityChanged(boolean v){visible=v;handler.removeCallbacks(tick);if(v&&surfaceReady)render();}
        @Override public void onSurfaceCreated(SurfaceHolder h){super.onSurfaceCreated(h);surfaceReady=true;}
        @Override public void onSurfaceChanged(SurfaceHolder h,int format,int w,int hh){super.onSurfaceChanged(h,format,w,hh);surfaceReady=true;render();}
        @Override public void onSurfaceDestroyed(SurfaceHolder h){surfaceReady=false;handler.removeCallbacks(tick);super.onSurfaceDestroyed(h);}
        @Override public void onDestroy(){handler.removeCallbacks(tick);if(prefs!=null)prefs.unregisterOnSharedPreferenceChangeListener(changed);super.onDestroy();}
        private void render(){
            handler.removeCallbacks(tick);if(!surfaceReady)return;
            Canvas c=null;
            try{
                Panchang p=engine(ChandraWallpaperService.this);boolean pur=prefs.getBoolean("purnimanta",false);
                Panchang.Data d=p==null?null:p.calculate(System.currentTimeMillis(),pur);
                c=getSurfaceHolder().lockCanvas();
                if(c!=null)renderer.draw(c,d,prefs.getBoolean("localtime",false),prefs.getBoolean("minimal",false),prefs.getFloat("vertical",.43f),prefs.getBoolean(ChandraTheme.DARK_MODE_PREF,ChandraTheme.DEFAULT_DARK),prefs.getBoolean("moonphoto",true));
            }catch(Exception ex){Log.w("Chandra","Wallpaper render interrupted",ex);if(c!=null)renderer.draw(c,null,false,false,.43f,prefs.getBoolean(ChandraTheme.DARK_MODE_PREF,ChandraTheme.DEFAULT_DARK),prefs.getBoolean("moonphoto",true));}
            finally{if(c!=null){try{getSurfaceHolder().unlockCanvasAndPost(c);}catch(Exception ignored){}}}
            if(visible&&surfaceReady)handler.postDelayed(tick,15000);
        }
    }
}
