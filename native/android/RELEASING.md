# Android release procedure

The native Android live wallpaper is versioned independently of the PWA and iOS widget.
Only Panchang features belong in the wallpaper.

1. Start a feature or release branch from main. Before releasing an Android change,
   bump versionName using MAJOR.MINOR.PATCH: major for breaking changes, minor for
   features, patch for fixes. Always increase versionCode by at least one.
2. Update both app/build.gradle and app/src/main/AndroidManifest.xml. Gradle uses
   the first; direct Android SDK builds use the second. Update the current source
   version in README.md and add the version, build and changes to CHANGELOG.md.
3. Run `node tests/verify-release.cjs` from this directory. For a new release
   prepared on a branch, run `node tests/verify-release.cjs --previous <previous-version> <previous-build>`
   against the last shipped/reviewed version. Also run the Panchang and theme
   regression tests, compile with SDK 35 and test the settings/live wallpaper.
4. Raise a PR against main for review; merge only after approval. Vercel deploys the
   PWA independently. A merged source version does not mean an APK has shipped.
5. Build the release APK, sign using the existing authorized Android signing key
   (never commit credentials or regenerate a replacement key for updates), verify
   the signer and the APK's package/version with apksigner and aapt, and confirm
   installation/update on a test device. Name the artifact
   `Chandra-Live-Wallpaper-v<versionName>.apk`.
6. Once the signed build is verified, update CHANGELOG.md's release status, tag
   the exact approved source commit `android-v<versionName>`, and publish a
   GitHub Release with release notes, the signed APK and SHA-256 checksum.
   Do not publish an unsigned or differently signed APK as an upgrade.

If signing or testing is blocked, keep the release marked pending; never claim
an APK is available simply because the source is merged.
