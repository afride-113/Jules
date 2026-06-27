import React, { useState, useEffect } from 'react';
import { DownloadManager } from './components/DownloadManager';
import { QuranReader } from './components/QuranReader';

function App() {
  const [isReady, setIsReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    const downloaded = localStorage.getItem('quran_downloaded');
    const savedPage = localStorage.getItem('last_read_page');

    if (downloaded === 'true') {
      setIsReady(true);
    }
    if (savedPage) {
      setLastPage(parseInt(savedPage));
    }
    setLoading(false);
  }, []);

  if (loading) return null;

  if (!isReady) {
    return <DownloadManager onComplete={() => setIsReady(true)} />;
  }

  return <QuranReader initialPage={lastPage} />;
}

export default App;
