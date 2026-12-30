# Android changelog

Android releases use MAJOR.MINOR.PATCH. Each release increments the Android versionCode.

## 1.3.0 (build 4) - signed 2026-12-30

- NASA LRO photographic Moon with a toggle for the original illustrated Moon.
- Sun sign (orange/red) and Moon sign (pale/white) marker legend.
- Correct version metadata for both Gradle and direct Android SDK builds.
- Sources merged in PRs #2 and #3. Signed APK verified using Android SDK tools; device installation verification pending.
- New signing certificate: upgrading from 1.0.0–1.2.0 requires a one-time uninstall and clean installation. Future updates will use the new certificate.

## 1.2.0 (build 3)

- Persistent light/dark appearance for settings, preview and live wallpaper (PR #1).
- Signed review APK produced.

## 1.1.0 (build 2)

- 27 representative nakshatra star patterns with the current constellation highlighted.
- Full current nakshatra name and enlarged pattern below the wheel.
- Initial Android source committed to GitHub.

## 1.0.0 (build 1)

- Initial native Android release: offline lunar wheel, phase, masa, nakshatra,
  tithi, and Amanta/Purnimanta settings.
- Original signed APK and source archive created December 28, 2026, before
  the GitHub repository was created.

## Historical artifacts and source revisions

The following signed artifacts were verified with Android SDK tools. Historical
APKs were delivered directly. Versions 1.0.0–1.2.0 share the original
signing certificate; version 1.3.0 uses a replacement certificate.

| Version | Build | Source on GitHub | Original APK SHA-256 |
| --- | ---: | --- | --- |
| 1.0.0 | 1 | [Restored original source snapshot](https://github.com/vijsa/chandra-panchang/tree/8f729745c6ad7543afebb12b7cd336cfb046d14b/native/android) | `ee44b1945251bf7dbe3d4d0f8be8eb9b2150e8929c39a71518de60d554dedb8d` |
| 1.1.0 | 2 | [Initial repository commit](https://github.com/vijsa/chandra-panchang/tree/a574fef733293ce77c90b8fcd73c9da53df93c25/native/android) | `5a9ba462785110e74c61d36c49c32d6af70572c40b52302536ee6e36d42ab089` |
| 1.2.0 | 3 | [Dark mode merge](https://github.com/vijsa/chandra-panchang/tree/94652bb2d0f191b8ddd50e3b930445db474835de/native/android) | `6eab9db9e9388cd0572df8e746ca735935e30245b88b0ede366307152f0f31e8` |
| 1.3.0 | 4 | [Versioned source merge](https://github.com/vijsa/chandra-panchang/tree/c2be01bf7e88ac7d0d0ac60b4b09f4db91c74e7a/native/android) | `857f98f87f5831ae04c302e1b23f361da0eb5f54bdc7c42cc8cf2bab563f4505` |

Original signing certificate (1.0.0–1.2.0) SHA-256: `0a9ca5994d17fa425144992287f4a2c8f5ab0569f68157d1d4eb2001739a9080`.

New signing certificate (1.3.0 and later) SHA-256: `4abdc30d72ffbfa9d4b66496f74b1cd9c7081475c4e5a14d9a06a679e7d7ec34`.
