const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const gradle = read('app/build.gradle');
const manifest = read('app/src/main/AndroidManifest.xml');
const version = gradle.match(/\bversionName\s+['"]([^'"]+)['"]/ )?.[1];
const code = Number(gradle.match(/\bversionCode\s+(\d+)/)?.[1]);
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
assert.match(version || '', semver, 'versionName must be MAJOR.MINOR.PATCH');
assert.ok(Number.isSafeInteger(code) && code > 0 && code <= 2100000000, 'Invalid versionCode');
assert.equal(manifest.match(/android:versionName="([^"]+)"/)?.[1], version, 'Manifest versionName differs');
assert.equal(Number(manifest.match(/android:versionCode="(\d+)"/)?.[1]), code, 'Manifest versionCode differs');
const newest = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+) \(build (\d+)\)/m);
assert.ok(newest, 'Missing changelog version');
assert.equal(newest[1], version, 'Latest changelog version differs');
assert.equal(Number(newest[2]), code, 'Latest changelog build differs');
assert.ok(read('README.md').includes(`**${version} (build ${code})**`), 'README version differs');
if (process.argv.length > 2) {
  const [flag, previous, previousCode] = process.argv.slice(2);
  assert.ok(process.argv.length === 5 && flag === '--previous' && semver.test(previous) &&
    /^\d+$/.test(previousCode) && Number(previousCode) > 0, 'Usage: --previous <version> <build>');
  const a = version.split('.').map(Number), b = previous.split('.').map(Number);
  const difference = a.findIndex((n, i) => n !== b[i]);
  assert.ok(difference >= 0 && a[difference] > b[difference], 'Version must increase');
  assert.ok(code > Number(previousCode), 'Build must increase');
}
console.log(`Android release metadata verified: ${version} (build ${code})`);
