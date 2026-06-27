import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, Menu, Search, X, ZoomIn, ZoomOut, BookOpen } from 'lucide-react';
import { useGesture } from '@use-gesture/react';
import { getPageUrl, surahs, juzs } from '../data/quranData';

export const QuranReader = ({ initialPage = 1 }) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [bookmarks, setBookmarks] = useState(JSON.parse(localStorage.getItem('quran_bookmarks') || '[]'));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [direction, setDirection] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [textSearchQuery, setTextSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [quranText, setQuranText] = useState(null);
  const [jumpPage, setJumpPage] = useState('');
  const [isSearchingText, setIsSearchingText] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const containerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('last_read_page', currentPage);
  }, [currentPage]);

  useEffect(() => {
    const loadText = async () => {
      try {
        const res = await fetch('/quran-text.json');
        const data = await res.json();
        setQuranText(data);
      } catch (e) {
        console.warn("Failed to load Quran text for searching");
      }
    };
    loadText();
  }, []);

  const handleTextSearch = (query) => {
    setTextSearchQuery(query);
    if (!query || query.length < 3 || !quranText) {
      setSearchResults([]);
      return;
    }

    const results = [];
    quranText.forEach(surah => {
      surah.verses.forEach(verse => {
        if (verse.text.includes(query)) {
          results.push({
            surahId: surah.id,
            surahName: surah.transliteration,
            verseId: verse.id,
            text: verse.text,
            // Estimation for 15-line Hafizi if exact mapping not present
            // We jump to the Surah start page as a fallback
            page: surahs.find(s => s.id === surah.id)?.startPage || 1
          });
        }
      });
    });
    setSearchResults(results.slice(0, 20));
  };

  const toggleBookmark = () => {
    const newBookmarks = bookmarks.includes(currentPage)
      ? bookmarks.filter(p => p !== currentPage)
      : [...bookmarks, currentPage].sort((a, b) => a - b);
    setBookmarks(newBookmarks);
    localStorage.setItem('quran_bookmarks', JSON.stringify(newBookmarks));
  };

  const nextPage = () => {
    if (currentPage < 604) {
      setDirection(1);
      setCurrentPage(prev => prev + 1);
      resetZoom();
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setDirection(-1);
      setCurrentPage(prev => prev - 1);
      resetZoom();
    }
  };

  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleJump = (e) => {
    e.preventDefault();
    const p = parseInt(jumpPage);
    if (p >= 1 && p <= 604) {
      setDirection(p > currentPage ? 1 : -1);
      setCurrentPage(p);
      setIsMenuOpen(false);
      setJumpPage('');
      resetZoom();
    }
  };

  const bind = useGesture(
    {
      onPinch: ({ offset: [d] }) => {
        setZoom(Math.max(1, Math.min(d / 100, 3)));
      },
      onDrag: ({ offset: [x, y] }) => {
        if (zoom > 1) {
          setOffset({ x, y });
        }
      }
    },
    {
      target: containerRef,
      eventOptions: { passive: false }
    }
  );

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  const filteredSurahs = surahs.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.id.toString() === searchQuery
  );

  return (
    <div className="relative h-[100dvh] bg-premium-paper flex flex-col overflow-hidden select-none">
      <header className="fixed top-0 left-0 right-0 h-14 bg-premium-dark text-premium-gold flex items-center justify-between px-4 z-50 shadow-md">
        <button onClick={() => setIsMenuOpen(true)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <Menu size={24} />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-[0.2em] opacity-70 font-bold">Mushaf</span>
          <span className="text-lg font-bold leading-tight">Page {currentPage}</span>
        </div>
        <button onClick={toggleBookmark} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          {bookmarks.includes(currentPage) ? <BookmarkCheck size={24} className="fill-premium-gold" /> : <Bookmark size={24} />}
        </button>
      </header>

      <main className="flex-1 mt-14 mb-16 flex items-center justify-center overflow-hidden touch-none relative" ref={containerRef}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentPage}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 35 },
              opacity: { duration: 0.2 }
            }}
            className="w-full h-full flex items-center justify-center absolute p-2 md:p-4"
            drag={zoom === 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(e, { offset }) => {
              if (zoom === 1) {
                if (offset.x < -100) nextPage();
                else if (offset.x > 100) prevPage();
              }
            }}
          >
            <div className="relative w-full h-full flex items-center justify-center">
              <motion.div
                animate={{
                  scale: zoom,
                  x: zoom > 1 ? offset.x : 0,
                  y: zoom > 1 ? offset.y : 0
                }}
                transition={zoom === 1 ? { type: "spring", stiffness: 300, damping: 30 } : { duration: 0 }}
                className="relative w-full max-w-[min(90vh,600px)] aspect-[1/1.5] bg-white shadow-2xl rounded-sm overflow-hidden"
              >
                <img
                  src={getPageUrl(currentPage)}
                  alt={`Quran Page ${currentPage}`}
                  className="w-full h-full object-contain quran-page"
                  draggable="false"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                />
                <div className="absolute inset-0 flex-col items-center justify-center bg-[#fdf6e3] text-premium-dark/20 p-8 text-center hidden">
                  <BookOpen size={64} className="mb-4 opacity-10" />
                  <p className="text-4xl font-black mb-2">PAGE {currentPage}</p>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-50">15-Line Hafizi Mushaf</p>
                  <p className="text-[10px] mt-8 max-w-[200px] leading-relaxed">
                    Connecting to secure image server... <br/>
                    Please ensure you have an active internet connection for the first load.
                  </p>
                </div>
              </motion.div>
              {zoom === 1 && <div className="absolute inset-0 bg-gradient-to-r from-black/5 via-transparent to-black/5 pointer-events-none" />}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-40">
           <button onClick={() => setZoom(prev => Math.min(prev + 0.5, 3))} className="w-10 h-10 bg-premium-dark/80 backdrop-blur text-premium-gold rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform">
             <ZoomIn size={20} />
           </button>
           <button onClick={resetZoom} className="w-10 h-10 bg-premium-dark/80 backdrop-blur text-premium-gold rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform">
             <ZoomOut size={20} />
           </button>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 h-16 bg-premium-dark text-premium-gold flex items-center justify-around px-6 z-50">
        <button onClick={prevPage} disabled={currentPage === 1} className="flex flex-col items-center group disabled:opacity-30 transition-all active:scale-90">
          <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] uppercase font-black tracking-widest">Prev</span>
        </button>

        <div className="flex-1 mx-8 flex flex-col items-center">
          <div className="w-full h-1 bg-white/10 rounded-full relative overflow-hidden mb-2">
            <div className="absolute left-0 top-0 h-full bg-premium-gold transition-all duration-500 ease-out" style={{ width: `${(currentPage / 604) * 100}%` }} />
          </div>
          <span className="text-[9px] uppercase tracking-tighter opacity-50 font-bold">Hafizi 15 Lines</span>
        </div>

        <button onClick={nextPage} disabled={currentPage === 604} className="flex flex-col items-center group disabled:opacity-30 transition-all active:scale-90">
          <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
          <span className="text-[10px] uppercase font-black tracking-widest">Next</span>
        </button>
      </footer>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-black/80 z-[60] backdrop-blur-md" />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed top-0 left-0 bottom-0 w-[85%] max-w-sm bg-premium-cream z-[70] shadow-2xl flex flex-col">
              <div className="p-6 bg-premium-dark text-premium-gold flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Index</h2>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
              </div>

              <div className="p-4 bg-premium-paper border-b border-premium-dark/10">
                <form onSubmit={handleJump} className="flex gap-2">
                  <input type="number" placeholder="Jump to page (1-604)" value={jumpPage} onChange={(e) => setJumpPage(e.target.value)} className="flex-1 bg-white border border-premium-dark/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-premium-gold/50" />
                  <button type="submit" className="bg-premium-dark text-premium-gold px-4 py-2 rounded-lg font-bold text-sm">Go</button>
                </form>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4 space-y-8">
                  <section>
                    <h3 className="text-xs font-black text-premium-gold uppercase tracking-[0.2em] mb-4 flex items-center gap-2"><Bookmark size={14} /> Bookmarks</h3>
                    {bookmarks.length === 0 ? <p className="text-sm text-premium-dark/40 italic pl-2">No bookmarks saved yet.</p> : (
                      <div className="grid grid-cols-4 gap-2">
                        {bookmarks.map(p => (
                          <button key={p} onClick={() => { setCurrentPage(p); setIsMenuOpen(false); resetZoom(); }} className="bg-white border border-premium-dark/10 p-2 rounded-lg text-sm font-bold text-premium-dark hover:bg-premium-dark hover:text-premium-gold transition-colors shadow-sm">{p}</button>
                        ))}
                      </div>
                    )}
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-4 border-b border-premium-dark/5 pb-2">
                      <div className="flex gap-4">
                         <button onClick={() => setIsSearchingText(false)} className={`text-xs font-black uppercase tracking-[0.2em] ${!isSearchingText ? 'text-premium-gold' : 'text-premium-dark/30'}`}>Index</button>
                         <button onClick={() => setIsSearchingText(true)} className={`text-xs font-black uppercase tracking-[0.2em] ${isSearchingText ? 'text-premium-gold' : 'text-premium-dark/30'}`}>Text Search</button>
                      </div>
                    </div>

                    {!isSearchingText ? (
                      <>
                        <div className="relative mb-4">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-dark/30" />
                          <input type="text" placeholder="Search Surah..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white border border-premium-dark/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-premium-gold" />
                        </div>
                        <div className="space-y-1">
                          {filteredSurahs.map(s => (
                            <button key={s.id} onClick={() => { setCurrentPage(s.startPage); setIsMenuOpen(false); resetZoom(); }} className="w-full text-left p-3 hover:bg-premium-dark/5 rounded-xl text-sm flex justify-between items-center group transition-colors border border-transparent hover:border-premium-dark/10">
                              <div className="flex items-center gap-3">
                                <span className="w-8 h-8 flex items-center justify-center bg-premium-dark/5 rounded-lg text-[10px] font-bold text-premium-dark group-hover:bg-premium-dark group-hover:text-premium-gold transition-colors">{s.id}</span>
                                <span className="font-bold text-premium-dark">{s.name}</span>
                              </div>
                              <span className="text-[10px] font-bold text-premium-dark/30 bg-premium-dark/5 px-2 py-1 rounded">PAGE {s.startPage}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-4">
                        <div className="relative">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-dark/30" />
                          <input type="text" placeholder="Search Arabic text..." value={textSearchQuery} onChange={(e) => handleTextSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white border border-premium-dark/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-premium-gold" dir="rtl" />
                        </div>

                        <div className="space-y-2">
                          {searchResults.map((r, i) => (
                            <button key={i} onClick={() => { setCurrentPage(r.page); setIsMenuOpen(false); resetZoom(); }} className="w-full text-right p-4 bg-white border border-premium-dark/5 rounded-xl hover:border-premium-gold transition-all shadow-sm">
                              <p className="text-lg mb-1 arabic-font leading-loose" dir="rtl">{r.text}</p>
                              <div className="flex justify-between items-center mt-2 opacity-40">
                                <span className="text-[10px] font-bold uppercase tracking-widest">Page {r.page}</span>
                                <span className="text-[10px] font-bold">{r.surahName} {r.surahId}:{r.verseId}</span>
                              </div>
                            </button>
                          ))}
                          {textSearchQuery.length >= 3 && searchResults.length === 0 && (
                            <p className="text-center text-xs text-premium-dark/40 py-8">No matching verses found.</p>
                          )}
                          {textSearchQuery.length < 3 && (
                            <p className="text-center text-[10px] text-premium-dark/30 py-8 uppercase tracking-widest">Enter at least 3 characters</p>
                          )}
                        </div>
                      </div>
                    )}
                  </section>

                  <section>
                    <h3 className="text-xs font-black text-premium-gold uppercase tracking-[0.2em] mb-4 flex items-center gap-2">Parts</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {juzs.map(j => (
                        <button key={j.id} onClick={() => { setCurrentPage(j.startPage); setIsMenuOpen(false); resetZoom(); }} className="text-left p-3 bg-white border border-premium-dark/5 hover:border-premium-gold rounded-xl text-xs flex justify-between items-center group transition-all shadow-sm">
                          <span className="font-bold text-premium-dark">{j.name}</span>
                          <span className="text-[10px] text-premium-dark/30">P.{j.startPage}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </div>

              <div className="p-6 bg-premium-paper text-center border-t border-premium-dark/10">
                <p className="text-[10px] text-premium-dark/30 font-bold uppercase tracking-widest">Hifz Quran App v1.0</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
