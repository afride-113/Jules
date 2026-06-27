import React, { useState } from 'react';
import { getPageUrl } from '../data/quranData';
import { BookOpen, CloudDownload } from 'lucide-react';
import confetti from 'canvas-confetti';

const CACHE_NAME = 'quran-images-cache';

export const DownloadManager = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);

  const startDownload = async () => {
    setIsDownloading(true);
    setError(null);
    try {
      const cache = await caches.open(CACHE_NAME);
      const totalPages = 604;

      // Cache the text JSON as well
      try {
        await cache.add('/quran-text.json');
      } catch (e) {
        console.warn("Failed to cache quran-text.json");
      }

      const batchSize = 15;
      for (let i = 1; i <= totalPages; i += batchSize) {
        const batch = [];
        for (let j = i; j < i + batchSize && j <= totalPages; j++) {
          const url = getPageUrl(j);
          batch.push((async () => {
             const response = await cache.match(url);
             if (!response) {
               try {
                 await cache.add(url);
               } catch (e) {
                 console.warn(`Failed to cache page ${j}`);
               }
             }
          })());
        }
        await Promise.all(batch);
        setProgress(Math.round((Math.min(i + batchSize - 1, totalPages) / totalPages) * 100));
      }

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#064e3b', '#d4af37', '#fffbeb']
      });

      localStorage.setItem('quran_downloaded', 'true');
      setTimeout(onComplete, 1500);
    } catch (err) {
      console.error(err);
      setError("Failed to download. Please check your internet connection.");
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-premium-cream p-8 text-center">
      <div className="mb-12 relative">
        <div className="w-24 h-24 bg-premium-dark rounded-3xl rotate-12 flex items-center justify-center shadow-2xl">
          <BookOpen size={48} className="text-premium-gold -rotate-12" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-premium-gold rounded-full flex items-center justify-center border-4 border-premium-cream">
           <CloudDownload size={14} className="text-premium-dark" />
        </div>
      </div>

      <h1 className="text-5xl font-black text-premium-dark mb-4 tracking-tight">Hifz Quran</h1>
      <p className="text-premium-dark/60 mb-12 max-w-sm leading-relaxed font-medium">
        Your personal 15-line Hafizi Quran companion.
        Download once, read anywhere offline.
      </p>

      {!isDownloading ? (
        <div className="space-y-6 w-full max-w-xs">
          <button
            onClick={startDownload}
            className="w-full bg-premium-dark text-premium-gold px-8 py-5 rounded-2xl text-xl font-black shadow-[0_10px_30px_rgba(6,78,59,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            Open Quran
          </button>
          <div className="flex flex-col gap-1">
             <p className="text-[10px] text-premium-dark/30 font-bold uppercase tracking-[0.2em]">
               Size: ~105MB • 15-Line Indo-Pak
             </p>
             <p className="text-[10px] text-premium-gold font-bold uppercase tracking-[0.2em]">
               Premium Hafizi Mushaf
             </p>
          </div>
          {error && <p className="text-red-500 text-xs font-bold">{error}</p>}
        </div>
      ) : (
        <div className="w-full max-w-sm">
          <div className="flex justify-between items-end mb-3">
             <div className="text-left">
                <p className="text-[10px] font-black text-premium-gold uppercase tracking-widest mb-1">Downloading</p>
                <h3 className="text-xl font-black text-premium-dark">
                   {progress === 100 ? "Ready!" : "Please Wait..."}
                </h3>
             </div>
             <span className="text-3xl font-black text-premium-dark/20">{progress}%</span>
          </div>

          <div className="h-4 w-full bg-premium-dark/5 rounded-full overflow-hidden border border-premium-dark/5">
            <div
              style={{ width: `${progress}%` }}
              className="h-full bg-premium-dark transition-all duration-500 ease-out relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          </div>

          <p className="text-xs text-premium-dark/40 mt-6 font-medium italic">
            {progress === 100 ? "Finalizing..." : "Preparing 604 pages for offline access..."}
          </p>
        </div>
      )}
    </div>
  );
};
