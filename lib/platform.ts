import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Browser } from '@capacitor/browser';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { SITE_URL, BUILD_ID } from './config';

export const isNative = Capacitor.isNativePlatform();

/* ---------------- External links ---------------- */

export async function openExternal(url: string) {
  if (isNative) {
    await Browser.open({ url });
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

/* ---------------- Sharing ---------------- */

export interface SharePayload {
  title: string;
  text: string;
  url: string;
  /** Same-origin image path (e.g. /pages/page_3.jpg) to attach, optional */
  imagePath?: string;
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/**
 * Opens the system share sheet (WhatsApp, Outlook, Gmail, …).
 * Returns false when no native/system share is available so the caller
 * can show its own WhatsApp / Outlook buttons instead.
 */
export async function systemShare(p: SharePayload): Promise<boolean> {
  const message = `${p.text}\n${p.url}`;

  if (isNative) {
    let files: string[] | undefined;
    if (p.imagePath) {
      try {
        const blob = await (await fetch(p.imagePath)).blob();
        const name = p.imagePath.split('/').pop() || 'page.jpg';
        const written = await Filesystem.writeFile({
          path: `share/${name}`,
          data: await blobToBase64(blob),
          directory: Directory.Cache,
          recursive: true,
        });
        files = [written.uri];
      } catch {
        files = undefined; // fall back to text-only share
      }
    }
    try {
      await Share.share({ title: p.title, text: message, files, dialogTitle: 'Share via' });
    } catch {
      /* user cancelled */
    }
    return true;
  }

  if (navigator.share) {
    try {
      const data: ShareData = { title: p.title, text: p.text, url: p.url };
      if (p.imagePath && navigator.canShare) {
        const blob = await (await fetch(p.imagePath)).blob();
        const file = new File([blob], p.imagePath.split('/').pop() || 'page.jpg', { type: blob.type || 'image/jpeg' });
        if (navigator.canShare({ files: [file] })) data.files = [file];
      }
      await navigator.share(data);
      return true;
    } catch (e: any) {
      if (e?.name === 'AbortError') return true; // user cancelled
    }
  }
  return false;
}

export function whatsappLink(p: SharePayload) {
  return `https://wa.me/?text=${encodeURIComponent(`${p.text}\n${p.url}`)}`;
}

export function outlookLink(p: SharePayload) {
  const q = `subject=${encodeURIComponent(p.title)}&body=${encodeURIComponent(`${p.text}\n\n${p.url}`)}`;
  return `https://outlook.office.com/mail/deeplink/compose?${q}`;
}

export function mailtoLink(p: SharePayload) {
  return `mailto:?subject=${encodeURIComponent(p.title)}&body=${encodeURIComponent(`${p.text}\n\n${p.url}`)}`;
}

/* ---------------- Updates ---------------- */

interface RemoteVersion { id: string; zip: string; checksum: string }

/**
 * Android app: the app ships with a full copy of the site, so it works
 * offline. When online, it checks the Vercel deployment for a newer build,
 * downloads it in the background and calls onReady so the UI can offer a
 * reload (the update is also applied automatically on the next launch).
 */
export async function initNativeUpdates(onReady: (apply: () => void) => void) {
  if (!isNative) return;
  try {
    await CapacitorUpdater.notifyAppReady();
  } catch { /* ignore */ }

  const check = async () => {
    if (!navigator.onLine) return;
    try {
      const res = await fetch(`${SITE_URL}/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const remote: RemoteVersion = await res.json();
      if (!remote?.id || remote.id === BUILD_ID) return;

      // Already downloaded earlier?
      const { bundles } = await CapacitorUpdater.list();
      let bundle = bundles.find(b => b.version === remote.id && b.status !== 'error');
      if (!bundle) {
        bundle = await CapacitorUpdater.download({ url: new URL(remote.zip, SITE_URL).href, version: remote.id, checksum: remote.checksum });
      }
      await CapacitorUpdater.next({ id: bundle.id }); // applied on next launch/background
      const id = bundle.id;
      onReady(() => { CapacitorUpdater.set({ id }); });
    } catch (e) {
      console.warn('Update check failed', e);
    }
  };

  check();
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check();
  });
}

/** Website: register the offline service worker. */
export function initWebOffline(onReady: (apply: () => void) => void) {
  if (isNative || !('serviceWorker' in navigator) || import.meta.env.DEV) return;
  const start = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      const notify = (w: ServiceWorker | null) => {
        if (w && navigator.serviceWorker.controller) {
          onReady(() => { w.postMessage('skipWaiting'); });
        }
      };
      if (reg.waiting) notify(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => { if (w.state === 'installed') notify(w); });
      });
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
      });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    } catch (e) {
      console.warn('SW registration failed', e);
    }
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
