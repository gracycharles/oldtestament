import React, { useState, useEffect } from 'react';
import { IndexView } from './components/IndexView';
import { ReaderView } from './components/ReaderView';
import { PrintView } from './components/PrintView';
import { BookFrontMatter } from './components/BookFrontMatter';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { ScrollToTop } from './components/ScrollToTop';
import { ENRICHED_QA_ITEMS } from './data/qaData';
import { BIBLE_39_BOOKS } from './data/bibleBooks';
import { QAItem, ReaderSettings } from './types';
import { BookOpen, BookCheck, Printer, Info, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'index' | 'reader' | 'print'>('index');
  const [selectedBookId, setSelectedBookId] = useState<number>(1);
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [showFrontMatter, setShowFrontMatter] = useState<boolean>(false);

  // Detect GitHub deployment environment to hide print facility if deployed to GitHub
  const [isGitHubEnv, setIsGitHubEnv] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      const isGithub = hostname.endsWith('github.io') ||
                       hostname.includes('github') ||
                       Boolean((import.meta as any).env?.VITE_GITHUB_PAGES);
      setIsGitHubEnv(isGithub);
    }
  }, []);

  // Audio Player State
  const [currentPlayingQA, setCurrentPlayingQA] = useState<QAItem | null>(ENRICHED_QA_ITEMS[0] || null);
  const [currentlyPlayingQAId, setCurrentlyPlayingQAId] = useState<number | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const [settings, setSettings] = useState<ReaderSettings>(() => {
    try {
      const saved = localStorage.getItem('tamil_bible_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore fallback
    }
    return {
      fontFamily: 'noto-sans',
      fontSize: 'medium',
      fontSizePx: 16,
      lineSpacing: 'normal',
      theme: 'warm',
      viewMode: 'single',
    };
  });

  const handleUpdateSettings = (newSettings: Partial<ReaderSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('tamil_bible_bookmarks_settings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleSelectBook = (bookId: number) => {
    setSelectedBookId(bookId);
    const book = BIBLE_39_BOOKS.find(b => b.id === bookId);
    if (book) {
      setSelectedPage(book.startPage);
      if (!isPlayingAudio) {
        const firstQA = ENRICHED_QA_ITEMS.find(q => q.id === book.startQAId) || ENRICHED_QA_ITEMS.find(q => q.bookId === bookId);
        if (firstQA) {
          setCurrentPlayingQA(firstQA);
          setCurrentlyPlayingQAId(firstQA.id);
        }
      }
    }
    setActiveTab('reader');
  };

  const handleSelectPage = (pageNumber: number) => {
    const validPage = Math.max(1, Math.min(68, pageNumber));
    setSelectedPage(validPage);
    const itemsPerPage = 17;
    const firstQAIndex = (validPage - 1) * itemsPerPage;
    const firstQA = ENRICHED_QA_ITEMS[firstQAIndex];
    if (firstQA && firstQA.bookId) {
      setSelectedBookId(firstQA.bookId);
      if (!isPlayingAudio) {
        setCurrentPlayingQA(firstQA);
        setCurrentlyPlayingQAId(firstQA.id);
      }
    }
    setActiveTab('reader');
  };

  const handlePlayQA = (qa: QAItem) => {
    setCurrentPlayingQA(qa);
    setCurrentlyPlayingQAId(qa.id);
    setIsPlayingAudio(true);
    
    // Auto-Page Navigation: Calculate exact page (1..68) for this question
    const qaIndex = ENRICHED_QA_ITEMS.findIndex(q => q.id === qa.id);
    if (qaIndex !== -1) {
      const itemsPerPage = 17;
      const targetPage = Math.floor(qaIndex / itemsPerPage) + 1;
      setSelectedPage(Math.max(1, Math.min(68, targetPage)));
    }
    if (qa.bookId) {
      setSelectedBookId(qa.bookId);
    }
    setActiveTab('reader');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#1A1615] text-stone-800 dark:text-stone-100 antialiased font-noto-sans selection:bg-amber-200 selection:text-amber-950 pb-20">
      
      {/* Classic Printed Book Navigation Header */}
      <header className="no-print bg-[#4A1521] text-[#F7E7CE] shadow-md border-b border-[#7A2838] sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-1.5 flex items-center justify-between gap-2">
          
          {/* Minimal App Branding */}
          <div
            className="flex items-center gap-2 cursor-pointer group shrink-0"
            onClick={() => setActiveTab('index')}
          >
            <div className="p-1 sm:p-1.5 rounded-lg bg-[#6E2232] text-[#F7E7CE] border border-[#963045] shadow-sm group-hover:scale-105 transition-transform">
              <BookOpen size={16} />
            </div>

            <div className="min-w-0">
              <h1 className="font-bold text-xs sm:text-sm font-noto-serif leading-tight text-[#F7E7CE] truncate">
                வேதாகம Q&A
              </h1>
              <p className="text-[9px] sm:text-[10px] text-[#E8C88B]/90 font-medium truncate hidden sm:block">
                பழைய ஏற்பாடு • 39 புத்தகங்கள் • 1000+ Q&A
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Classic Book Style */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('index')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium text-xs transition-all ${
                activeTab === 'index'
                  ? 'bg-[#6E2232] text-[#FFF8E7] font-semibold border border-[#B33A52] shadow-xs'
                  : 'text-[#E8C88B]/90 hover:bg-[#5C1D2A]'
              }`}
              title="பொருளடக்கம்"
            >
              <BookCheck size={14} />
              <span>பொருளடக்கம்</span>
            </button>

            <button
              onClick={() => setActiveTab('reader')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium text-xs transition-all ${
                activeTab === 'reader'
                  ? 'bg-[#6E2232] text-[#FFF8E7] font-semibold border border-[#B33A52] shadow-xs'
                  : 'text-[#E8C88B]/90 hover:bg-[#5C1D2A]'
              }`}
              title="வாசிப்பு"
            >
              <BookOpen size={14} />
              <span>வாசிப்பு</span>
            </button>

            {/* Print Facility Hidden on GitHub Pages */}
            {!isGitHubEnv && (
              <button
                onClick={() => setActiveTab('print')}
                className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium text-xs transition-all ${
                  activeTab === 'print'
                    ? 'bg-[#6E2232] text-[#FFF8E7] font-semibold border border-[#B33A52] shadow-xs'
                    : 'text-[#E8C88B]/90 hover:bg-[#5C1D2A]'
                }`}
                title="அச்சிடு / PDF"
              >
                <Printer size={14} />
                <span>அச்சிடு</span>
              </button>
            )}

            {/* Front Matter Button */}
            <button
              onClick={() => setShowFrontMatter(true)}
              className="p-1 sm:px-2 sm:py-1 rounded-lg text-xs font-medium text-[#E8C88B] hover:bg-[#5C1D2A] border border-[#7A2838] flex items-center gap-1"
              title="வாழ்த்துரை & விவரங்கள்"
            >
              <Info size={14} />
              <span className="hidden sm:inline">வாழ்த்துரை</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'index' && (
          <IndexView
            onSelectBook={handleSelectBook}
            onSelectPage={handleSelectPage}
          />
        )}

        {activeTab === 'reader' && (
          <ReaderView
            selectedBookId={selectedBookId}
            selectedPage={selectedPage}
            onBookChange={handleSelectBook}
            onPageChange={setSelectedPage}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onPlayQA={handlePlayQA}
            currentlyPlayingQAId={currentlyPlayingQAId}
          />
        )}

        {!isGitHubEnv && activeTab === 'print' && <PrintView />}
      </main>

      {/* Floating Audio Book Player Bar */}
      <AudioPlayerBar
        currentQA={currentPlayingQA}
        allQAs={ENRICHED_QA_ITEMS}
        isPlaying={isPlayingAudio}
        onPlayStateChange={setIsPlayingAudio}
        onSelectQA={(qa) => {
          setCurrentPlayingQA(qa);
          setCurrentlyPlayingQAId(qa.id);
        }}
        currentlyPlayingQAId={currentlyPlayingQAId}
        setCurrentlyPlayingQAId={setCurrentlyPlayingQAId}
        selectedBookId={selectedBookId}
      />

      {/* Floating Go To Top Button */}
      <ScrollToTop />

      {/* Book Front Matter Modal */}
      <BookFrontMatter
        isOpen={showFrontMatter}
        onClose={() => setShowFrontMatter(false)}
      />

      {/* App Footer */}
      <footer className="no-print bg-[#2A0A10] text-[#E8C88B]/90 border-t border-[#5C1D2A] py-4 px-4 text-xs text-center font-noto-serif space-y-1 mt-6">
        <p className="font-semibold text-[#FFF8E7] text-xs sm:text-sm">
          வேதாகமத்தின் கேள்விகளும் பதில்களும் — பழைய ஏற்பாடு (1000+ Q&A)
        </p>
        <p className="text-[#D4AF37]/80 text-[11px]">
          ஆசிரியர்: சகோதரி. கிரேஸி சார்லஸ் முல்லர் • அப்போஸ்தல விசுவாச சபை, சென்னை - 37
        </p>
      </footer>

    </div>
  );
}
