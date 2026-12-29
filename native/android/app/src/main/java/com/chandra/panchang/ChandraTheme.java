package com.chandra.panchang;

/** Explicit, device-local theme for the native preview and live wallpaper.
 * The original night artwork is unchanged. Light colors mirror the PWA palette.
 * Color constants use ARGB; astronomical phase geometry is never modified.
 */
public final class ChandraTheme {
    public static final String DARK_MODE_PREF = "darkMode";
    public static final boolean DEFAULT_DARK = true;
    private static final ChandraTheme DARK = new ChandraTheme(true), LIGHT = new ChandraTheme(false);
    public final boolean dark;
    private ChandraTheme(boolean dark) { this.dark=dark; }
    public static ChandraTheme of(boolean dark) { return dark?DARK:LIGHT; }

    public int color(int night) {
        if(dark)return night;
        switch(night) {
            // Surface, text and progress/selection accents
            case 0xff090b12: return 0xfff6f8fb;
            case 0xff101725: return 0xffe4edf7;
            case 0xff121825: return 0xffffffff;
            case 0xfff2eee6: return 0xff21344d;
            case 0xffa2afc4: case 0xffa6b3c7: return 0xff52647b;
            case 0xffd4aa72: return 0xff865519;
            case 0xff91a8df: return 0xff315f9a;
            case 0xfff3655d: return 0xffbf453f;
            case 0xff30394c: return 0xffacbbcd;
            // The constellation and month rings
            case 0xff40362a: return 0xfff5e4c6;
            case 0xff101723: return 0xffe7edf5;
            case 0xff33456b: return 0xffd5e5fa;
            case 0xff121927: return 0xffeef3f9;
            case 0xffe5edff: return 0xff234876;
            case 0xff7e8ba5: return 0xff4d6078;
            // Asterism contrast, including active and contextual stars
            case 0xffe6c27f: return 0xff89581d;
            case 0xff6c7a91: return 0xff64748b;
            case 0xff8799b7: return 0xff4a617c;
            case 0xff3b4a63: return 0xff8190a2;
            case 0xffffe1a8: return 0xff73470f;
            case 0xffdce5f5: return 0xff334e6e;
            case 0xffa0b2cc: return 0xff61748e;
            case 0xff71809c: return 0xff788da7;
            case 0x55efcb91: return 0x55a58b60;
            // Sky texture and celestial markers. Keep lit/unlit Moon colors.
            case 0x88a6bada: return 0x6692a5bf;
            case 0x338ca3c5: return 0x337789a1;
            case 0x55e2e4f9: return 0x559d885f;
            case 0xfff7f0dc: return 0xfff7e6ba;
            case 0x66f3655d: return 0x66bf453f;
            case 0xff515b6d: return 0xff687f9a;
            default: return night;
        }
    }
}
