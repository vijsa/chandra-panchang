# Chandra — Live Panchang 🌙

A cross-platform, offline-capable lunar calendar featuring an animated celestial wheel: 27 nakshatras, 12 lunar months (masa), present tithi, paksha, lunar phase and upcoming transitions.

## Progressive web app

The complete static PWA is in `docs/`. It uses client-side JavaScript, with no API keys, network data calls, user accounts, or tracking. It defaults to India Standard Time; you can select Amanta or Purnimanta and explore dates. Use HTTPS for the service worker and home-screen installation.

To run locally: from this directory, run `python3 -m http.server 8000 --directory docs`, then open http://localhost:8000.

To host using GitHub Pages: Settings → Pages → Deploy from a branch → main → /docs. Published URL: https://vijsa.github.io/chandra-panchang/.

## Other versions

- `native/ios/Chandra-Chakra-Masa.scriptable`: Scriptable iPhone widget. Use parameter `purnimanta` for the full-moon-ending tradition, or leave it blank for Amanta. iOS controls background refresh; interactive refresh is supported by newer Scriptable builds.
- `native/android/`: Java Android WallpaperService project (SDK 35), offline ephemeris, with standard Android Studio/Gradle project structure. APK signing key intentionally not included.

## Accuracy and attribution

Current instantaneous geocentric Sun/Moon positions use Astronomy Engine 2.1.19 (MIT), with an approximate Lahiri ayanamsa. This is an astronomical display, not a sunrise-based festival calendar. The star diagrams are based on HYG v4.1 by Astronexus (CC BY-SA 4.0) and representative traditional astronomical identifications. See [credits](docs/ASTERISM-CREDITS.txt). Coordinate diagrams are individually normalized and lines are illustrative, not angular sky maps. Original app code is shared here without a separate open-source license.
