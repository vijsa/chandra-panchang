import com.chandra.panchang.ChandraTheme;

public final class VerifyTheme {
    static void expect(boolean condition,String message){if(!condition)throw new AssertionError(message);}
    static double channel(int c){double x=c/255.0;return x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4);}
    static double luminance(int rgb){return 0.2126*channel((rgb>>16)&255)+0.7152*channel((rgb>>8)&255)+0.0722*channel(rgb&255);}
    static double contrast(int a,int b){double x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
    public static void main(String[] args){
        expect(ChandraTheme.DEFAULT_DARK,"Default remains dark");
        ChandraTheme dark=ChandraTheme.of(true), light=ChandraTheme.of(false);
        int bg=0xff090b12, ink=0xfff2eee6, sub=0xffa2afc4, gold=0xffd4aa72, inactive=0xff101723, active=0xff40362a;
        for(int c:new int[]{bg,ink,sub,gold,inactive,active})expect(dark.color(c)==c,"Dark palette unchanged");
        expect(light.color(bg)==0xfff6f8fb,"Light surface");
        expect(contrast(light.color(ink),light.color(bg))>=4.5,"Primary text contrast");
        expect(contrast(light.color(sub),light.color(bg))>=4.5,"Secondary text contrast");
        expect(contrast(light.color(gold),light.color(bg))>=4.5,"Gold text contrast");
        expect(contrast(light.color(0xff8799b7),light.color(inactive))>=3,"Core star-lines distinguishable");
        expect(contrast(light.color(0xffe6c27f),light.color(active))>=3,"Active star-lines distinguishable");
        expect(light.color(active)!=light.color(inactive),"Active ring stays visible");
        expect(light.color(0xff252c3a)==0xff252c3a,"Moon shadow stays physically dark");
        System.out.println("Android theme palette checks passed, including contrast and original dark appearance.");
    }
}
