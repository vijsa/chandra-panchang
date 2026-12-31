# Chandra — Live Panchang 🌙

A cross-platform, offline-capable lunar calendar featuring an animated celestial wheel: 27 nakshatras, 12 lunar months (masa), present tithi, paksha, lunar phase and upcoming transitions.

## Progressive web app

The complete static PWA is in `docs/`. It uses client-side JavaScript, with no API keys, network data calls, user accounts, or tracking. The header theme toggle switches between dark (default) and light, including the wheel, birth chart, immersive view and exported wallpaper snapshots. The preference stays on your device. It defaults to India Standard Time; you can select Amanta or Purnimanta and explore dates. Use HTTPS for the service worker and home-screen installation.

To run locally: from this directory, run `python3 -m http.server 8000 --directory docs`, then open http://localhost:8000.

To host using GitHub Pages: Settings → Pages → Deploy from a branch → main → /docs. Published URL: https://vijsa.github.io/chandra-panchang/.

For Vercel (Hobby): import this repository with production branch `main` and root directory `./`. The tracked `vercel.json` serves the static `docs` directory without dependencies or a build step. No paid integrations or backend are required.

## Other versions

- `native/ios/Chandra-Chakra-Masa.scriptable`: Scriptable iPhone widget. Use parameter `purnimanta` for the full-moon-ending tradition, or leave it blank for Amanta. iOS controls background refresh; interactive refresh is supported by newer Scriptable builds.
- `native/android/`: Java Android WallpaperService project (SDK 35), offline ephemeris, with standard Android Studio/Gradle project structure. APK signing key intentionally not included.

## Accuracy and attribution

Current instantaneous geocentric Sun/Moon positions use Astronomy Engine 2.1.19 (MIT), with an approximate Lahiri ayanamsa. This is an astronomical display, not a sunrise-based festival calendar. The star diagrams are based on HYG v4.1 by Astronexus (CC BY-SA 4.0) and representative traditional astronomical identifications. See [credits](docs/ASTERISM-CREDITS.txt). Coordinate diagrams are individually normalized and lines are illustrative, not angular sky maps. Original app code is shared here without a separate open-source license.

## Personal horoscope

Chandra includes a device-local, single-profile login. Birth data is encrypted with AES-GCM using a key derived from a local passphrase via PBKDF2. It is not a cloud account; no profile data leaves the device, no account sync or password recovery. To trial without personal details, select Try example profile. Type a city or town, select the matching region from the local GeoNames index, and the app fills its coordinates and birth time zone. The index contains 238,176 places worldwide, includes alternate spellings, and downloads only a same-origin search shard when needed (cached for offline reuse). Searches and birth details are not sent to a geocoding service. Enter coordinates manually for smaller places not in the index, or leave the field blank to omit the ascendant. See [place data credits](docs/places/CREDITS.txt).

The offline engine (`docs/horoscope-engine.js`) computes a D1 sidereal chart with the seven visible grahas, approximate mean Rahu/Ketu, Moon nakshatra/pada/rashi, and birthplace-based ascendant. Daily readings are deterministic and stay stable for the local civil day. The engine calculates seven planetary longitudes and mean lunar nodes at local noon; it combines the Moon’s house from the birth Moon, current nakshatra and tithi phase, nearest transit-to-natal conjunction or opposition (close within 6°), and the transit planet’s whole-sign house from Lagna (or natal Moon if birthplace is missing). The natal nakshatra distance and pada help choose phase phrasing. The reading includes the matching practical prompts in English, Hindi and Punjabi; expand “How today’s reflection was calculated” for the actual factors. These are original, editorial interpretations of simplified chart relationships, not a comprehensive Jyotish consultation, and no content is fetched from a server. This is traditional astrology-inspired reflective entertainment, not demonstrated scientific prediction. The speaker uses the device/browser speech-synthesis voices; availability of Hindi and Punjabi voices varies.

Run locally with `python3 -m http.server 8000 --directory docs`; visit http://localhost:8000. The profile security and service worker require localhost or HTTPS. Verify using `node tests/verify-pwa.cjs && node tests/verify-horoscope.cjs && node tests/verify-places.cjs`.

Cross-platform work: the calculation module has a portable, no-UI API. The horoscope is currently available in the PWA. Native Android wallpaper and iOS Scriptable widget intentionally show Panchang only; personalized horoscope, birth profile and TTS are exclusive to the PWA. iOS widgets cannot run continuous TTS or update at exact intervals.

### Photographic Moon
The wheel offers a locally saved Moon photo toggle (on by default), applying the computed phase to a NASA Lunar Reconnaissance Orbiter near-side image. The original drawn disc remains selectable. The white marker shows the current Moon sign (Chandra Rashi); the orange/red marker shows the current Sun sign (Surya Rashi), not the location-dependent Ascendant (Lagna). The real image is a fixed texture with calculated phase, not a live camera feed or exact local sky orientation. See [image credits](docs/MOON-PHOTO-CREDITS.txt).
