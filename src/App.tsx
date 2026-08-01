import React, { useState } from 'react';
import { IndexView } from './components/IndexView';
import { ReaderView } from './components/ReaderView';
import { PrintView } from './components/PrintView';
import { BookFrontMatter } from './components/BookFrontMatter';
import { ReaderSettings } from './types';
import { BookOpen, BookCheck, Printer, Info, Heart, ChevronRight } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'index' | 'reader' | 'print'>('index');
  const [selectedBookId, setSelectedBookId] = useState<number>(1);
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [showFrontMatter, setShowFrontMatter] = useState<boolean>(false);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-slate-800 antialiased font-noto-sans selection:bg-amber-200 selection:text-amber-900">
      
      {/* Top Main Navigation Bar (Hidden during media print) */}
      <header className="no-print bg-amber-950 text-amber-50 shadow-lg border-b border-amber-800/60 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          
          {/* App Branding */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('index')}>
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-amber-50 shadow-md">
              <BookOpen size={22} />
            </div>

            <div>
              <h1 className="font-bold text-base sm:text-lg font-noto-serif leading-tight text-amber-100">
                வேதாகமத்தின் கேள்விகளும் பதில்களும்
              </h1>
              <p className="text-[11px] text-amber-300/80 font-medium">
                பழைய ஏற்பாடு • 39 புத்தகங்கள் • 1143 Q&A
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('index')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                activeTab === 'index'
                  ? 'bg-amber-800 text-amber-50 shadow-md border border-amber-600'
                  : 'text-amber-200/90 hover:bg-amber-900/60 hover:text-amber-100'
              }`}
            >
              <BookCheck size={16} />
              <span>பொருளடக்கம்</span>
            </button>

            <button
              onClick={() => setActiveTab('reader')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                activeTab === 'reader'
                  ? 'bg-amber-800 text-amber-50 shadow-md border border-amber-600'
                  : 'text-amber-200/90 hover:bg-amber-900/60 hover:text-amber-100'
              }`}
            >
              <BookOpen size={16} />
              <span>வாசிப்பு</span>
            </button>

            <button
              onClick={() => setActiveTab('print')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                activeTab === 'print'
                  ? 'bg-amber-800 text-amber-50 shadow-md border border-amber-600'
                  : 'text-amber-200/90 hover:bg-amber-900/60 hover:text-amber-100'
              }`}
            >
              <Printer size={16} />
              <span>அச்சிடு / PDF</span>
            </button>

            {/* Front Matter Button */}
            <button
              onClick={() => setShowFrontMatter(true)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium text-amber-300/90 hover:bg-amber-900/60 hover:text-amber-100 border border-amber-800/50 flex items-center gap-1 ml-1"
              title="பதிப்பு விவரங்கள் & வாழ்த்துரை"
            >
              <Info size={16} />
              <span className="hidden md:inline">வாழ்த்துரை</span>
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
          />
        )}

        {activeTab === 'print' && <PrintView />}
      </main>

      {/* Book Front Matter Modal */}
      <BookFrontMatter
        isOpen={showFrontMatter}
        onClose={() => setShowFrontMatter(false)}
      />

      {/* App Footer (Hidden during media print) */}
      <footer className="no-print bg-amber-950 text-amber-200/80 border-t border-amber-900 py-6 text-xs text-center font-noto-serif space-y-2 mt-8">
        <p className="font-semibold text-amber-100">
          வேதாகமத்தின் 2000 கேள்விகளும் பதில்களும் — பழைய ஏற்பாடு (1143 Q&A)
        </p>
        <p className="text-amber-300/70">
          ஆசிரியர்: சகோதரி. கிரேஸி சார்லஸ் முல்லர் • அப்போஸ்தல விசுவாச சபை, சென்னை - 37
        </p>
      </footer>

    </div>
  );
}
