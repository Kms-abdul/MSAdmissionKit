// Live site on Vercel. The Android app checks this URL for updates,
// and shared links point here.
export const SITE_URL = 'https://msadmissionkit.vercel.app';

// Page where people can download the Android app (served from /public/download).
export const APK_URL = `${SITE_URL}/download/MSAdmissionKit.apk`;

// Injected at build time by vite.config.ts (unique per build/deploy).
declare const __BUILD_ID__: string;
export const BUILD_ID: string = __BUILD_ID__;
