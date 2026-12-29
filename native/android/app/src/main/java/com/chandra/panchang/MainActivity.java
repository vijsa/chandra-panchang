package com.chandra.panchang;

import android.app.Activity;
import android.app.WallpaperManager;
import android.content.*;
import android.graphics.Canvas;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.*;
import android.widget.*;

public final class MainActivity extends Activity {
    private static final int INK=0xfff2eee6,SUB=0xffa6b3c7,GOLD=0xffd4aa72,BG=0xff090b12;
    private SharedPreferences prefs;
    private ChandraTheme theme;
    private Preview preview;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable tick=new Runnable(){public void run(){if(preview!=null)preview.invalidate();handler.postDelayed(this,15000);}};
    private int dp(float x){return Math.round(x*getResources().getDisplayMetrics().density);}
    private TextView text(String s,float size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(theme.color(color));if(bold)t.setTypeface(android.graphics.Typeface.create("sans-serif-medium",0));return t;}
    @Override public void onCreate(Bundle b){
        prefs=getSharedPreferences("chandra",MODE_PRIVATE);
        theme=ChandraTheme.of(prefs.getBoolean(ChandraTheme.DARK_MODE_PREF,ChandraTheme.DEFAULT_DARK));
        setTheme(theme.dark?R.style.AppTheme:R.style.AppTheme_Light);
        super.onCreate(b);
        getWindow().setStatusBarColor(theme.color(BG));getWindow().setNavigationBarColor(theme.color(BG));
        getWindow().getDecorView().setSystemUiVisibility(theme.dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(theme.color(BG));root.setPadding(dp(16),dp(12),dp(16),dp(12));
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){public WindowInsets onApplyWindowInsets(View v,WindowInsets insets){v.setPadding(dp(16)+insets.getSystemWindowInsetLeft(),dp(12)+insets.getSystemWindowInsetTop(),dp(16)+insets.getSystemWindowInsetRight(),dp(12)+insets.getSystemWindowInsetBottom());return insets;}});
        TextView title=text("CHANDRA",21,GOLD,true);root.addView(title);TextView sub=text("Live lunar wallpaper · चन्द्र",13,SUB,false);root.addView(sub);preview=new Preview();LinearLayout.LayoutParams pv=new LinearLayout.LayoutParams(-1,0,1f);pv.topMargin=dp(6);pv.bottomMargin=dp(5);root.addView(preview,pv);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(false);LinearLayout settings=new LinearLayout(this);settings.setOrientation(LinearLayout.VERTICAL);
        Button set=new Button(this);set.setText("Set live wallpaper");set.setTextColor(theme.dark?BG:Color.WHITE);set.setBackgroundTintList(android.content.res.ColorStateList.valueOf(theme.color(GOLD)));set.setOnClickListener(new View.OnClickListener(){public void onClick(View v){openWallpaper();}});settings.addView(set,new LinearLayout.LayoutParams(-1,dp(52)));
        Switch dark=toggle("Dark mode",ChandraTheme.DARK_MODE_PREF,ChandraTheme.DEFAULT_DARK);settings.addView(dark);
        Switch photo=toggle("Photographic Moon (NASA/LRO)","moonphoto",true);settings.addView(photo);
        Switch pur=toggle("Purnimanta (full-moon ending)","purnimanta");settings.addView(pur);
        Switch local=toggle("Use device time zone (otherwise IST)","localtime");settings.addView(local);
        Switch minimal=toggle("Minimal view • hide details below wheel","minimal");settings.addView(minimal);
        TextView verticalTitle=text("Wheel position",12,SUB,true);settings.addView(verticalTitle);
        SeekBar position=new SeekBar(this);position.setMax(20);position.setProgress(Math.round((prefs.getFloat("vertical",.43f)-.32f)*100));position.setContentDescription("Move wheel vertically");position.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onProgressChanged(SeekBar s,int p,boolean fromUser){if(fromUser){prefs.edit().putFloat("vertical",.32f+p*.01f).apply();preview.invalidate();}}public void onStartTrackingTouch(SeekBar s){}public void onStopTrackingTouch(SeekBar s){}});settings.addView(position,new LinearLayout.LayoutParams(-1,dp(32)));
        TextView info=text("Offline ephemeris for 2000–2070 · approximate Lahiri. Updates every 15 seconds when visible. Dates are current instants, not sunrise festival dates.",11,SUB,false);settings.addView(info);
        scroll.addView(settings);LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(-1,dp(244));root.addView(scroll,sp);
        setContentView(root);root.requestApplyInsets();
    }
    private Switch toggle(String label,final String pref){return toggle(label,pref,false);}
    private Switch toggle(String label,final String pref,boolean defaultValue){Switch s=new Switch(this);s.setText(label);s.setTextColor(theme.color(INK));s.setTextSize(12);s.setPadding(0,dp(2),0,dp(2));s.setChecked(prefs.getBoolean(pref,defaultValue));s.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener(){public void onCheckedChanged(CompoundButton button,boolean checked){prefs.edit().putBoolean(pref,checked).apply();if(ChandraTheme.DARK_MODE_PREF.equals(pref))recreate();else preview.invalidate();}});return s;}
    private void openWallpaper(){
        try{Intent intent=new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER);intent.putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,new ComponentName(this,ChandraWallpaperService.class));startActivity(intent);}
        catch(ActivityNotFoundException e){try{startActivity(new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER));}catch(ActivityNotFoundException ex){Toast.makeText(this,"This device does not expose a live wallpaper picker.",Toast.LENGTH_LONG).show();}}
    }
    @Override protected void onResume(){super.onResume();handler.removeCallbacks(tick);handler.post(tick);}
    @Override protected void onPause(){handler.removeCallbacks(tick);super.onPause();}
    private class Preview extends View{
        private final ChandraRenderer renderer=new ChandraRenderer(MainActivity.this);
        Preview(){super(MainActivity.this);setContentDescription("Live preview of Chandra wallpaper");}
        @Override protected void onDraw(Canvas c){super.onDraw(c);Panchang.Data d=null;try{Panchang engine=ChandraWallpaperService.engine(MainActivity.this);if(engine!=null)d=engine.calculate(System.currentTimeMillis(),prefs.getBoolean("purnimanta",false));}catch(Exception ignored){}renderer.draw(c,d,prefs.getBoolean("localtime",false),prefs.getBoolean("minimal",false),prefs.getFloat("vertical",.43f),prefs.getBoolean(ChandraTheme.DARK_MODE_PREF,ChandraTheme.DEFAULT_DARK),prefs.getBoolean("moonphoto",true));}
    }
}
