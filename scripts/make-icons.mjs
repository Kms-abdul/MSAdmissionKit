// Generates PWA icons + Android launcher icons from assets/logo-ms.png
// (crops the purple "MS" square from the school logo).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const PURPLE = { r: 57, g: 49, b: 133, alpha: 1 };
const src = 'assets/logo-ms.png';

// "MS" mark occupies roughly x=0..190 of the 640x128 logo
const mark = await sharp(src).extract({ left: 0, top: 0, width: 190, height: 128 }).png().toBuffer();

async function square(size, padRatio) {
  const inner = Math.round(size * (1 - padRatio * 2));
  const resized = await sharp(mark).resize(inner, inner, { fit: 'contain', background: PURPLE }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: PURPLE } })
    .composite([{ input: resized, gravity: 'center' }]).png().toBuffer();
}

async function write(file, buf) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

// PWA / web
await write('public/icons/icon-192.png', await square(192, 0.06));
await write('public/icons/icon-512.png', await square(512, 0.06));
await write('public/icons/maskable-512.png', await square(512, 0.18));

// Android launcher icons (only if the native project exists)
const res = 'android/app/src/main/res';
if (fs.existsSync(res)) {
  const dens = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, s] of Object.entries(dens)) {
    const icon = await square(s, 0.06);
    await write(`${res}/mipmap-${d}/ic_launcher.png`, icon);
    const round = await sharp(icon).composite([{
      input: Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></svg>`),
      blend: 'dest-in',
    }]).png().toBuffer();
    await write(`${res}/mipmap-${d}/ic_launcher_round.png`, round);
    // Adaptive icon foreground is 108dp with a 72dp safe zone
    const fg = Math.round(s * 108 / 48);
    await write(`${res}/mipmap-${d}/ic_launcher_foreground.png`, await square(fg, 0.2));
  }
  const bg = `${res}/values/ic_launcher_background.xml`;
  await write(bg, Buffer.from(`<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#393185</color>\n</resources>\n`));
}
console.log('Icons generated');
