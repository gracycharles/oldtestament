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

  const [settings, setSettings] = useState<ReaderSettings>({
    fontFamily: 'noto-sans',
    fontSize: 'medium',
    lineSpacing: 'normal',
    theme: 'warm',
    viewMode: 'single',
  });

  const handleUpdateSettings = (newSettings: Partial<ReaderSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleSelectBook = (bookId: number) => {
    setSelectedBookId(bookId);
    setActiveTab('reader');
  };

  const handleSelectPage = (pageNumber: number) => {
    setSelectedPage(pageNumber);
    setActiveTab('reader');
  };

  const handlePlayQA = (qa: QAItem) => {
    setCurrentPlayingQA(qa);
    setCurrentlyPlayingQAId(qa.id);
    setIsPlayingAudio(true);
    if (qa.bookId && qa.bookId !== selectedBookId) {
      setSelectedBookId(qa.bookId);
      const book = BIBLE_39_BOOKS.find(b => b.id === qa.bookId);
      if (book) {
        setSelectedPage(book.startPage);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#121214] text-slate-800 dark:text-slate-100 antialiased font-noto-sans selection:bg-amber-200 selection:text-amber-900 pb-20">
      
      {/* Ultra-Compact, Minimal Mobile Navigation Bar */}
      <header className="no-print bg-amber-950/95 backdrop-blur-md text-amber-50 shadow-sm border-b border-amber-900/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-1.5 flex items-center justify-between gap-2">
          
          {/* Minimal App Branding */}
          <div
            className="flex items-center gap-2 cursor-pointer group shrink-0"
            onClick={() => setActiveTab('index')}
          >
            <div className="p-1 sm:p-1.5 rounded-lg bg-gradient-to-br from-amber-600 to-amber-800 text-amber-50 shadow-sm group-hover:scale-105 transition-transform">
              <BookOpen size={16} />
            </div>

            <div className="min-w-0">
              <h1 className="font-bold text-xs sm:text-sm font-noto-serif leading-tight text-amber-100 truncate">
                வேதாகம Q&A
              </h1>
              <p className="text-[9px] sm:text-[10px] text-amber-300/80 font-medium truncate hidden sm:block">
                பழைய ஏற்பாடு • 39 புத்தகங்கள் • 1000+ Q&A
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Ultra Sleek & Space Saving */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('index')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium text-xs transition-all ${
                activeTab === 'index'
                  ? 'bg-amber-800 text-amber-50 font-semibold border border-amber-600 shadow-sm'
                  : 'text-amber-200/90 hover:bg-amber-900/60'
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
                  ? 'bg-amber-800 text-amber-50 font-semibold border border-amber-600 shadow-sm'
                  : 'text-amber-200/90 hover:bg-amber-900/60'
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
                    ? 'bg-amber-800 text-amber-50 font-semibold border border-amber-600 shadow-sm'
                    : 'text-amber-200/90 hover:bg-amber-900/60'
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
              className="p-1 sm:px-2 sm:py-1 rounded-lg text-xs font-medium text-amber-300/90 hover:bg-amber-900/60 border border-amber-800/60 flex items-center gap-1"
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
            onBookChange={setSelectedBookId}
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
      />

      {/* Floating Go To Top Button */}
      <ScrollToTop />

      {/* Book Front Matter Modal */}
      <BookFrontMatter
        isOpen={showFrontMatter}
        onClose={() => setShowFrontMatter(false)}
      />

      {/* App Footer */}
      <footer className="no-print bg-amber-950 text-amber-200/80 border-t border-amber-900 py-4 px-4 text-xs text-center font-noto-serif space-y-1 mt-6">
        <p className="font-semibold text-amber-100 text-xs sm:text-sm">
          வேதாகமத்தின் 2000 கேள்விகளும் பதில்களும் — பழைய ஏற்பாடு (1000+ Q&A)
        </p>
        <p className="text-amber-300/70 text-[11px]">
          ஆசிரியர்: சகோதரி. கிரேஸி சார்லஸ் முல்லர் • அப்போஸ்தல விசுவாச சபை, சென்னை - 37
        </p>
      </footer>

    </div>
  );
}
