
import * as React from 'react';
import { useState, useEffect } from 'react';
import { PageInfo } from '../types';
import { BROCHURE_PAGES } from '../constants';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ShareMenu from './ShareMenu';
import { openExternal } from '../lib/platform';

interface ViewerProps {
  currentPage: PageInfo;
  onNext: () => void;
  onPrev: () => void;
  canNext: boolean;
  canPrev: boolean;
  total: number;
  currentNumber: number;
  onPageSelect?: (index: number) => void;
  /** Shown on small screens when the sidebar is closed */
  onMenu?: () => void;
}

const Viewer: React.FC<ViewerProps> = ({
  currentPage,
  onNext,
  onPrev,
  canNext,
  canPrev,
  total,
  currentNumber,
  onPageSelect,
  onMenu
}) => {
  const [loading, setLoading] = useState(true);
  const touchStartX = React.useRef<number>(0);
  const touchEndX = React.useRef<number>(0);

  // Reset loading state when page changes
  useEffect(() => {
    setLoading(true);
  }, [currentPage.id]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && canNext) onNext();   // swipe left → next
      if (diff < 0 && canPrev) onPrev();   // swipe right → prev
    }
  };

  return (
    <main
      className="flex-1 flex flex-col relative bg-slate-100 overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header Bar */}
      <header className="h-10 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10 shadow-sm relative">
        <div className="flex items-center gap-3 min-w-0">
          {onMenu && (
            <button
              onClick={onMenu}
              className="p-1.5 -ml-2 rounded-md bg-slate-900 text-white shadow lg:hidden shrink-0"
              title="Open menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <div className="hidden sm:block min-w-0">
            <h2 className="text-sm font-bold text-gray-800 truncate">{currentPage.title}</h2>
            <p className="text-[10px] text-gray-400 font-medium truncate">{currentPage.category}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={onPrev}
            disabled={!canPrev}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Previous Page"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center bg-gray-100 rounded-lg px-3 py-1 text-xs font-bold text-gray-600">
            {currentNumber} <span className="mx-1 text-gray-400">/</span> {total}
          </div>
          <button
            onClick={onNext}
            disabled={!canNext}
            className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Next Page"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.().catch(() => { });
              } else {
                document.exitFullscreen?.().catch(() => { });
              }
            }}
            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors ml-1"
            title="Toggle Fullscreen"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          </button>
          <ShareMenu page={currentPage} pageNumber={currentNumber} />
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-slate-200 flex items-center justify-center custom-scrollbar relative">
        {(currentPage.id === 1 || currentPage.title === "Admission Kit Cover") && onPageSelect && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              const feePageIndex = BROCHURE_PAGES.findIndex(p => p.id === 35 || p.title === "Fee Structure");
              onPageSelect(feePageIndex !== -1 ? feePageIndex : 34);
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              const feePageIndex = BROCHURE_PAGES.findIndex(p => p.id === 35 || p.title === "Fee Structure");
              onPageSelect(feePageIndex !== -1 ? feePageIndex : 34);
            }}
            className="absolute top-4 right-4 sm:top-6 sm:right-8 z-30 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 font-bold text-xs sm:text-sm flex items-center gap-2 group backdrop-blur-sm border border-emerald-300/40 cursor-pointer hover:scale-105 active:scale-95"
            title="Go to Fee Structure (Page 35)"
          >
            <span>Future Achievers Benefit Program</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </button>
        )}

        {currentPage.title === "Enquiry Form" && (
          <a
            href="https://msea.myclassboard.com/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); openExternal('https://msea.myclassboard.com/'); }}
            onTouchEnd={(e) => e.stopPropagation()}
            className="absolute bottom-8 right-6 sm:bottom-12 sm:right-12 z-50 bg-white/95 hover:bg-white text-emerald-700 px-5 py-3 sm:px-6 sm:py-3 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 font-bold flex items-center gap-2 group backdrop-blur-sm border border-emerald-100/50"
          >
            <span>Fill Online Form</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
        )}

        {currentPage.contentUrl || currentPage.id === 35 ? (
          <div className="h-full w-full flex items-center justify-center relative bg-white">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50 animate-pulse z-10 rounded-lg">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-blue-600 font-bold mt-4 tracking-widest uppercase">Loading Fee Structure...</p>
                </div>
              </div>
            )}
            <iframe
              src={currentPage.contentUrl || "/fee-structure.html"}
              title={currentPage.title}
              onLoad={() => setLoading(false)}
              className={`w-full h-full border-0 transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
            />
          </div>
        ) : (
          <div className="h-full w-full flex items-center justify-center" style={{ maxWidth: '100%', maxHeight: '100%' }}>
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50 animate-pulse z-0 rounded-lg">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-blue-600 font-bold mt-4 tracking-widest uppercase">Preparing Page...</p>
                </div>
              </div>
            )}

            <img
              src={currentPage.imageUrl}
              alt={currentPage.title}
              onLoad={() => setLoading(false)}
              className={`
                block transition-all duration-500 ease-in-out
                ${loading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}
                w-auto object-contain max-h-full max-w-full
              `}
            />
          </div>
        )}
      </div>

      {/* Floating Navigation Controls 
      <button
        onClick={onPrev}
        disabled={!canPrev}
        className={`
          absolute left-4 top-1/2 -translate-y-1/2 z-20
          p-3 rounded-full shadow-xl transition-all duration-200
          ${canPrev
            ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-110 active:scale-95'
            : 'bg-white/50 text-gray-300 cursor-not-allowed hidden'}
        `}
      >
        <ChevronLeft size={32} />
      </button>

      <button
        onClick={onNext}
        disabled={!canNext}
        className={`
          absolute right-4 top-1/2 -translate-y-1/2 z-20
          p-3 rounded-full shadow-xl transition-all duration-200
          ${canNext
            ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-110 active:scale-95'
            : 'bg-white/50 text-gray-300 cursor-not-allowed hidden'}
        `}
      >
        <ChevronRight size={32} />
      </button>*/}

      {/* Progress Bar */}
      <div className="h-1 w-full bg-gray-200 overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-300 ease-out"
          style={{ width: `${(currentNumber / total) * 100}%` }}
        ></div>
      </div>
    </main>
  );
};

export default Viewer;
