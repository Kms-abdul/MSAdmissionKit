
import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import Viewer from './components/Viewer';
import Sidebar from './components/Sidebar';
import { BROCHURE_PAGES } from './constants';
import { initNativeUpdates, initWebOffline, isNative } from './lib/platform';
import { App as CapApp } from '@capacitor/app';

// Supports shared links like https://msadmissionkit.vercel.app/?page=35
const initialPage = (() => {
  const n = parseInt(new URLSearchParams(window.location.search).get('page') || '', 10);
  return n >= 1 && n <= BROCHURE_PAGES.length ? n - 1 : 0;
})();

const App: React.FC = () => {
  const [currentPageIndex, setCurrentPageIndex] = useState(initialPage);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [applyUpdate, setApplyUpdate] = useState<null | (() => void)>(null);

  // Offline support + automatic updates from Vercel
  useEffect(() => {
    const onReady = (apply: () => void) => setApplyUpdate(() => apply);
    initNativeUpdates(onReady);
    initWebOffline(onReady);
  }, []);

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, []);

  const handleEnterFullscreen = () => {
    document.documentElement.requestFullscreen?.().catch(() => { });
    setShowOverlay(false);
  };

  const handleNext = useCallback(() => {
    if (currentPageIndex < BROCHURE_PAGES.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
    }
  }, [currentPageIndex]);

  const handlePrev = useCallback(() => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    }
  }, [currentPageIndex]);

  // Android back button: close menu -> previous page -> exit app
  const backState = React.useRef({ sidebar: isSidebarOpen, page: currentPageIndex });
  backState.current = { sidebar: isSidebarOpen, page: currentPageIndex };
  useEffect(() => {
    if (!isNative) return;
    const sub = CapApp.addListener('backButton', () => {
      const { sidebar, page } = backState.current;
      if (sidebar && window.innerWidth < 1024) setIsSidebarOpen(false);
      else if (page > 0) setCurrentPageIndex(page - 1);
      else CapApp.exitApp();
    });
    return () => { sub.then(s => s.remove()); };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') handleNext();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden">
      {/* Fullscreen Entry Overlay */}
      {showOverlay && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/95 flex flex-col items-center justify-center cursor-pointer"
          onClick={handleEnterFullscreen}
        >
          <h1 className="text-3xl font-bold text-white mb-2">Admission Kit 2027</h1>
          <p className="text-slate-400 text-sm mb-8">MS Education Academy</p>
          <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center shadow-2xl hover:bg-blue-500 hover:scale-110 transition-all duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          </div>
          <p className="text-white text-sm mt-6 animate-pulse">Tap to View</p>
        </div>
      )}

      {applyUpdate && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] w-[calc(100%-2rem)] max-w-md bg-slate-900 text-white text-sm rounded-xl shadow-2xl px-4 py-3 flex items-center gap-3">
          <span className="flex-1">A new version of the Admission Kit is ready.</span>
          <button onClick={() => applyUpdate()} className="bg-emerald-500 hover:bg-emerald-400 px-3 py-1 rounded-lg font-semibold">Update</button>
          <button onClick={() => setApplyUpdate(null)} className="text-white/60 px-1">Later</button>
        </div>
      )}

      <Sidebar
        currentIndex={currentPageIndex}
        onPageSelect={setCurrentPageIndex}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">

        <Viewer
          currentPage={BROCHURE_PAGES[currentPageIndex]}
          onNext={handleNext}
          onPrev={handlePrev}
          canNext={currentPageIndex < BROCHURE_PAGES.length - 1}
          canPrev={currentPageIndex > 0}
          total={BROCHURE_PAGES.length}
          currentNumber={currentPageIndex + 1}
          onPageSelect={setCurrentPageIndex}
          onMenu={!isSidebarOpen ? () => setIsSidebarOpen(true) : undefined}
        />
      </div>
    </div>
  );
};

export default App;