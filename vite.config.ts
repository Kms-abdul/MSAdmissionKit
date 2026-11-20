import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import AdmZip from 'adm-zip';

// Unique id for every build. On Vercel the commit SHA is included.
const BUILD_ID = [
  (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7),
  Date.now().toString(36),
].filter(Boolean).join('-');

function listFiles(dir: string, base = dir): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  });
}

/**
 * After the build:
 *  - dist/sw.js            offline service worker for the website
 *  - dist/update/*.zip     the whole app, downloaded by the Android app to update itself
 *  - dist/version.json     tells the Android app which build is live
 */
function offlineAndUpdates(): Plugin {
  return {
    name: 'offline-and-updates',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const skip = (f: string) => f.startsWith('download/') || f.startsWith('update/') || f === 'version.json' || f === 'sw.js';

      const files = listFiles(dist).filter((f) => !skip(f));
      const precache = ['/', ...files.map((f) => '/' + f)];
      const sw = fs.readFileSync(path.resolve(__dirname, 'scripts/sw-template.js'), 'utf8')
        .replace('__BUILD_ID__', BUILD_ID)
        .replace('__PRECACHE__', JSON.stringify(precache));
      fs.writeFileSync(path.join(dist, 'sw.js'), sw);

      fs.rmSync(path.join(dist, 'update'), { recursive: true, force: true });
      fs.mkdirSync(path.join(dist, 'update'), { recursive: true });
      const zip = new AdmZip();
      for (const f of files) zip.addLocalFile(path.join(dist, f), path.posix.dirname(f) === '.' ? '' : path.posix.dirname(f));
      const zipName = `update/bundle-${BUILD_ID}.zip`;
      zip.writeZip(path.join(dist, zipName));
      const checksum = crypto.createHash('sha256').update(fs.readFileSync(path.join(dist, zipName))).digest('hex');

      fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({ id: BUILD_ID, zip: '/' + zipName, checksum }));
      console.log(`\n[offline-and-updates] build ${BUILD_ID}: ${files.length} files cached, update bundle ${zipName}`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), offlineAndUpdates()],
    define: {
      __BUILD_ID__: JSON.stringify(BUILD_ID),
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
