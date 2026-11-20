// Builds a signed release APK:  npm run apk
// Output: public/download/MSAdmissionKit.apk  (deploy to Vercel so people can download it)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';

const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts });
const isWin = process.platform === 'win32';

// Java: use JAVA_HOME, else the JDK bundled with Android Studio
const env = { ...process.env };
if (!env.JAVA_HOME) {
  const candidates = isWin
    ? ['C:/Program Files/Android/Android Studio/jbr']
    : ['/Applications/Android Studio.app/Contents/jbr/Contents/Home', '/opt/android-studio/jbr'];
  env.JAVA_HOME = candidates.find((p) => fs.existsSync(p));
  if (!env.JAVA_HOME) throw new Error('Set JAVA_HOME (or install Android Studio)');
}
if (!env.ANDROID_HOME) {
  env.ANDROID_HOME = isWin ? path.join(os.homedir(), 'AppData/Local/Android/Sdk') : path.join(os.homedir(), 'Android/Sdk');
}
const javaBin = path.join(env.JAVA_HOME, 'bin');
// Windows: Java fails with "Unable to establish loopback connection" when the
// user's temp path contains spaces/short names - give it a simple folder.
if (isWin && !env.JAVA_TOOL_OPTIONS) {
  const jtmp = 'C:/Users/Public/gradle-jtmp';
  fs.mkdirSync(jtmp, { recursive: true });
  env.JAVA_TOOL_OPTIONS = `-Djdk.net.unixdomain.tmpdir=${jtmp}`;
}
env.PATH = javaBin + path.delimiter + env.PATH;

// 1. Build the web app
run('npm run build', { env });

// 2. Don't ship the update zips / APK inside the APK itself
fs.rmSync('dist/update', { recursive: true, force: true });
fs.rmSync('dist/download', { recursive: true, force: true });

// 3. Copy web app into the Android project + icons
run('npx cap sync android', { env });
run('node scripts/make-icons.mjs', { env });

// 4. Signing key (created once - BACK IT UP, you need the same key for future APK versions)
fs.writeFileSync('android/local.properties', `sdk.dir=${env.ANDROID_HOME.split(path.sep).join('/')}\n`);
const props = 'android/keystore.properties';
if (!fs.existsSync(props)) {
  fs.mkdirSync('android/keystore', { recursive: true });
  const pass = crypto.randomBytes(18).toString('base64url');
  run(`"${path.join(javaBin, 'keytool')}" -genkeypair -v -keystore android/keystore/release.jks -alias admissionkit ` +
      `-keyalg RSA -keysize 2048 -validity 10000 -storepass ${pass} -keypass ${pass} ` +
      `-dname "CN=MS Education Academy, O=MS Education Academy, C=IN"`, { env, stdio: 'ignore' });
  fs.writeFileSync(props, `storeFile=../keystore/release.jks\nstorePassword=${pass}\nkeyAlias=admissionkit\nkeyPassword=${pass}\n`);
  console.log('\nCreated signing key android/keystore/release.jks (+ android/keystore.properties). BACK BOTH UP!\n');
}

// 5. Build
const gradlew = path.resolve('android', isWin ? 'gradlew.bat' : 'gradlew');
run(`"${gradlew}" assembleRelease`, { cwd: 'android', env });

const out = 'android/app/build/outputs/apk/release/app-release.apk';
fs.mkdirSync('public/download', { recursive: true });
fs.copyFileSync(out, 'public/download/MSAdmissionKit.apk');
console.log(`\nAPK ready: public/download/MSAdmissionKit.apk (${(fs.statSync(out).size / 1048576).toFixed(1)} MB)`);
