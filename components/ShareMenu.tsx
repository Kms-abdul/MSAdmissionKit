import * as React from 'react';
import { useState } from 'react';
import { Share2, MessageCircle, Mail, Link2, Download, X } from 'lucide-react';
import { systemShare, whatsappLink, outlookLink, mailtoLink, openExternal, isNative, type SharePayload } from '../lib/platform';
import { SITE_URL, APK_URL } from '../lib/config';
import { PageInfo } from '../types';

interface Props {
  page: PageInfo;
  pageNumber: number;
}

const ShareMenu: React.FC<Props> = ({ page, pageNumber }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const pagePayload: SharePayload = {
    title: `${page.title} - MS Education Academy Admission Kit`,
    text: `MS Education Academy - Admission Kit 2027\n${page.title} (page ${pageNumber})`,
    url: `${SITE_URL}/?page=${pageNumber}`,
    imagePath: page.contentUrl ? undefined : page.imageUrl,
  };

  const appPayload: SharePayload = {
    title: 'MS Education Academy - Admission Kit 2027',
    text: 'MS Education Academy - Admission Kit 2027\nView online, or install the Android app (works offline):',
    url: `${SITE_URL}\n\nAndroid app: ${APK_URL}`,
  };

  // Main button: opens the phone's share sheet (WhatsApp, Outlook, Gmail...).
  // On desktop browsers without a share sheet, shows our own menu instead.
  const shareNow = async () => {
    const handled = await systemShare(pagePayload);
    if (!handled) setOpen(true);
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  };

  const item = 'w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 text-left';

  return (
    <>
      <button
        onClick={shareNow}
        className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors ml-1 flex items-center gap-1"
        title="Share (WhatsApp, Outlook...)"
      >
        <Share2 size={16} />
        <span className="hidden sm:inline text-xs font-semibold pr-1">Share</span>
      </button>
      <button
        onClick={() => setOpen(true)}
        className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors ml-1 text-xs font-bold"
        title="More share options"
      >
        &middot;&middot;&middot;
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setOpen(false)}>
          <div className="bg-white w-full sm:w-96 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-800">Share</p>
                <p className="text-[11px] text-gray-500 truncate">{page.title}</p>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 text-gray-500" title="Close"><X size={18} /></button>
            </div>

            <p className="px-4 pt-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">This page</p>
            <button className={item} onClick={() => openExternal(whatsappLink(pagePayload))}>
              <MessageCircle size={18} className="text-green-600" /> WhatsApp
            </button>
            <button className={item} onClick={() => openExternal(outlookLink(pagePayload))}>
              <Mail size={18} className="text-blue-600" /> Outlook
            </button>
            <a className={item} href={mailtoLink(pagePayload)}>
              <Mail size={18} className="text-gray-500" /> Other email app
            </a>
            <button className={item} onClick={() => copy(`${pagePayload.text}\n${pagePayload.url}`)}>
              <Link2 size={18} className="text-gray-500" /> {copied ? 'Copied!' : 'Copy link'}
            </button>

            <p className="px-4 pt-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">The whole kit / Android app</p>
            <button className={item} onClick={async () => { if (!(await systemShare(appPayload))) openExternal(whatsappLink(appPayload)); }}>
              <Share2 size={18} className="text-emerald-600" /> Share app link
            </button>
            {!isNative && (
              <a className={item} href={APK_URL}>
                <Download size={18} className="text-emerald-600" /> Download Android app (APK)
              </a>
            )}
            <div className="h-3" />
          </div>
        </div>
      )}
    </>
  );
};

export default ShareMenu;
