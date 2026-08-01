import React, { useState, useEffect } from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { ALL_QA_ITEMS, ENRICHED_QA_ITEMS, getQAByBookId } from '../data/qaData';
import { QAItem, ReaderSettings } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Bookmark,
  Star,
  Columns,
  Square,
  Sparkles,
  Type,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon,
  Feather,
  Filter,
  Check
} from 'lucide-react';

interface ReaderViewProps {
  selectedBookId: number;
  selectedPage: number;
  onBookChange: (bookId: number) => void;
  onPageChange: (pageNumber: number) => void;
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: Partial<ReaderSettings>) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  selectedBookId,
  selectedPage,
  onBookChange,
  onPageChange,
  settings,
  onUpdateSettings,
}) => {
  // Bookmarked QA IDs state (saved to localStorage)
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('tamil_bible_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [filterStarredOnly, setFilterStarredOnly] = useState<boolean>(false);
  const [jumpQAId, setJumpQAId] = useState<string>('');
  const [qaSearchQuery, setQaSearchQuery] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('tamil_bible_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleBookmark = (qaId: number) => {
    setBookmarks(prev =>
      prev.includes(qaId) ? prev.filter(id => id !== qaId) : [...prev, qaId]
    );
  };

  const currentBook = BIBLE_39_BOOKS.find(b => b.id === selectedBookId) || BIBLE_39_BOOKS[0];

  // Get QAs for active view mode
  const currentBookQAs = getQAByBookId(selectedBookId);

  // Filter QAs if search query or starred filter is active
  const filteredQAs = currentBookQAs.filter(qa => {
    const matchesBookmark = filterStarredOnly ? bookmarks.includes(qa.id) : true;
    const matchesSearch = qaSearchQuery.trim()
      ? qa.question.includes(qaSearchQuery) || qa.answer.includes(qaSearchQuery) || qa.id.toString() === qaSearchQuery
      : true;
    return matchesBookmark && matchesSearch;
  });

  // Calculate pages for the book
  const totalBookPages = currentBook.endPage - currentBook.startPage + 1;
  const currentPageIndex = Math.max(0, Math.min(selectedPage - currentBook.startPage, totalBookPages - 1));

  // Determine items per page slice
  const itemsPerPage = Math.ceil(currentBookQAs.length / Math.max(1, totalBookPages));
  const pageStartIdx = currentPageIndex * itemsPerPage;
  const pageEndIdx = Math.min(currentBookQAs.length, (currentPageIndex + 1) * itemsPerPage);

  const activePageQAs = (qaSearchQuery.trim() || filterStarredOnly)
    ? filteredQAs
    : currentBookQAs.slice(pageStartIdx, pageEndIdx);

  // Jump to specific Question ID
  const handleJumpToQA = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(jumpQAId, 10);
    if (!isNaN(id) && id >= 1 && id <= 1143) {
      const targetQA = ENRICHED_QA_ITEMS.find(q => q.id === id);
      if (targetQA && targetQA.bookId) {
        onBookChange(targetQA.bookId);
        const book = BIBLE_39_BOOKS.find(b => b.id === targetQA.bookId);
        if (book) {
          const bookQAs = getQAByBookId(book.id);
          const indexInBook = bookQAs.findIndex(q => q.id === id);
          if (indexInBook !== -1) {
            const pageSpan = Math.max(1, book.endPage - book.startPage + 1);
            const itemsPerP = Math.ceil(bookQAs.length / pageSpan);
            const targetP = book.startPage + Math.floor(indexInBook / itemsPerP);
            onPageChange(Math.min(targetP, book.endPage));
          }
        }
      }
      setJumpQAId('');
    }
  };

  // Font family CSS class map
  const getFontFamilyClass = () => {
    switch (settings.fontFamily) {
      case 'noto-serif': return 'font-noto-serif';
      case 'mukta': return 'font-mukta';
      case 'arima': return 'font-arima';
      case 'anek': return 'font-anek';
      case 'system': return 'font-system';
      case 'noto-sans':
      default: return 'font-noto-sans';
    }
  };

  // Font size CSS class map
  const getFontSizeClass = () => {
    switch (settings.fontSize) {
      case 'small': return 'text-sm leading-snug';
      case 'large': return 'text-lg leading-relaxed';
      case 'xlarge': return 'text-xl leading-loose';
      case 'medium':
      default: return 'text-base leading-normal';
    }
  };

  // Line spacing class map
  const getLineSpacingClass = () => {
    switch (settings.lineSpacing) {
      case 'tight': return 'leading-tight';
      case 'relaxed': return 'leading-loose';
      case 'normal':
      default: return 'leading-relaxed';
    }
  };

  // Theme container styles
  const getThemeBgClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-white text-slate-900 border-slate-200';
      case 'night': return 'bg-[#1E1E24] text-slate-100 border-slate-800';
      case 'warm':
      default: return 'bg-[#FBF9F5] text-slate-900 border-amber-200/80';
    }
  };

  const getThemeCardClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm';
      case 'night': return 'bg-slate-800/80 border-slate-700/80 text-slate-100 shadow-none';
      case 'warm':
      default: return 'bg-[#FAF6EE] border-amber-200/90 text-slate-900 shadow-sm';
    }
  };

  return (
    <div className={`min-h-screen py-4 px-2 sm:px-4 transition-colors duration-200 ${getThemeBgClass()}`}>
      <div className="max-w-6xl mx-auto space-y-4">
        
        {/* Customization & Control Bar */}
        <div className={`p-3 sm:p-4 rounded-2xl border shadow-sm space-y-3 ${getThemeCardClass()}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/40 pb-3">
            
            {/* Book & Page Navigation Jumpers */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-amber-100/50 dark:bg-slate-700/50 px-2.5 py-1.5 rounded-xl border border-amber-300/40 dark:border-slate-600">
                <BookOpen size={16} className="text-amber-800 dark:text-amber-300" />
                <select
                  value={selectedBookId}
                  onChange={(e) => {
                    const bId = Number(e.target.value);
                    onBookChange(bId);
                    const b = BIBLE_39_BOOKS.find(item => item.id === bId);
                    if (b) onPageChange(b.startPage);
                  }}
                  className="bg-transparent font-semibold font-noto-serif text-xs sm:text-sm text-amber-950 dark:text-amber-100 focus:outline-none cursor-pointer"
                >
                  {BIBLE_39_BOOKS.map((b) => (
                    <option key={b.id} value={b.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                      {b.id}. {b.tamilName} ({b.englishName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Jump to Page */}
              <div className="flex items-center gap-1 bg-amber-100/50 dark:bg-slate-700/50 px-2.5 py-1.5 rounded-xl border border-amber-300/40 dark:border-slate-600 text-xs sm:text-sm font-medium">
                <span className="text-amber-900 dark:text-amber-200 font-semibold">பக்கம்</span>
                <select
                  value={selectedPage}
                  onChange={(e) => onPageChange(Number(e.target.value))}
                  className="bg-transparent font-mono font-bold text-amber-950 dark:text-amber-100 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 68 }, (_, i) => i + 1).map((pNum) => (
                    <option key={pNum} value={pNum} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                      {pNum} / 68
                    </option>
                  ))}
                </select>
              </div>

              {/* QA ID Direct Jump Form */}
              <form onSubmit={handleJumpToQA} className="flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="1143"
                  placeholder="QA #"
                  value={jumpQAId}
                  onChange={(e) => setJumpQAId(e.target.value)}
                  className="w-16 sm:w-20 px-2 py-1 text-xs rounded-xl border border-amber-300/60 dark:border-slate-600 bg-white/80 dark:bg-slate-800 font-mono text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-amber-800 hover:bg-amber-900 text-amber-50 text-xs font-semibold rounded-xl transition-colors"
                >
                  செல்
                </button>
              </form>
            </div>

            {/* View Mode & Starred Filters */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterStarredOnly(!filterStarredOnly)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  filterStarredOnly
                    ? 'bg-amber-500 text-amber-950 border-amber-600 shadow-sm'
                    : 'bg-amber-100/50 dark:bg-slate-700/50 border-amber-300/50 text-amber-900 dark:text-amber-200'
                }`}
              >
                <Star size={14} className={filterStarredOnly ? 'fill-amber-950' : 'fill-none'} />
                <span>நட்சத்திரமிடப்பட்டவை ({bookmarks.length})</span>
              </button>

              {/* Two-page spread toggle for large screens */}
              <button
                onClick={() =>
                  onUpdateSettings({
                    viewMode: settings.viewMode === 'spread' ? 'single' : 'spread'
                  })
                }
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-100/50 dark:bg-slate-700/50 border border-amber-300/50 dark:border-slate-600 text-amber-900 dark:text-amber-200"
                title="இரு பக்க பார்வை"
              >
                {settings.viewMode === 'spread' ? <Columns size={15} /> : <Square size={15} />}
                <span>{settings.viewMode === 'spread' ? 'இரு பக்கம்' : 'ஒற்றைப் பக்கம்'}</span>
              </button>
            </div>
          </div>

          {/* Typography Customization Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Font Family Selector */}
            <div className="flex items-center gap-1.5">
              <Type size={15} className="text-amber-800 dark:text-amber-300" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">எழுத்துரு:</span>
              <div className="flex flex-wrap items-center gap-1">
                {[
                  { id: 'noto-sans', label: 'நோட்டோ சான்ஸ்' },
                  { id: 'noto-serif', label: 'நோட்டோ செரிஃப்' },
                  { id: 'mukta', label: 'முக்தா' },
                  { id: 'arima', label: 'அரிமா' },
                  { id: 'anek', label: 'அனேக்' },
                  { id: 'system', label: 'சிஸ்டம்' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onUpdateSettings({ fontFamily: f.id as any })}
                    className={`px-2 py-1 rounded-lg border text-xs font-medium transition-colors ${
                      settings.fontFamily === f.id
                        ? 'bg-amber-800 text-amber-50 border-amber-900 font-semibold'
                        : 'bg-white/60 dark:bg-slate-800/60 border-amber-200/60 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-amber-100/50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size & Line Spacing */}
            <div className="flex items-center gap-3">
              {/* Font Size */}
              <div className="flex items-center gap-1 bg-white/70 dark:bg-slate-800/70 p-1 rounded-xl border border-amber-200/60 dark:border-slate-700">
                <ZoomOut size={14} className="text-amber-800 dark:text-amber-300 ml-1" />
                {(['small', 'medium', 'large', 'xlarge'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => onUpdateSettings({ fontSize: sz })}
                    className={`px-2 py-0.5 rounded-lg text-xs font-semibold capitalize ${
                      settings.fontSize === sz
                        ? 'bg-amber-800 text-amber-50'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-amber-100/50'
                    }`}
                  >
                    {sz === 'small' ? 'S' : sz === 'medium' ? 'M' : sz === 'large' ? 'L' : 'XL'}
                  </button>
                ))}
                <ZoomIn size={14} className="text-amber-800 dark:text-amber-300 mr-1" />
              </div>

              {/* Theme Switcher */}
              <div className="flex items-center gap-1 bg-white/70 dark:bg-slate-800/70 p-1 rounded-xl border border-amber-200/60 dark:border-slate-700">
                <button
                  onClick={() => onUpdateSettings({ theme: 'warm' })}
                  className={`p-1.5 rounded-lg flex items-center gap-1 ${
                    settings.theme === 'warm' ? 'bg-amber-200 text-amber-950 font-semibold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title="Warm Paper"
                >
                  <Feather size={14} />
                  <span className="text-[11px] font-medium hidden sm:inline">தாள்</span>
                </button>
                <button
                  onClick={() => onUpdateSettings({ theme: 'clean' })}
                  className={`p-1.5 rounded-lg flex items-center gap-1 ${
                    settings.theme === 'clean' ? 'bg-slate-200 text-slate-900 font-semibold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title="Clean White"
                >
                  <Sun size={14} />
                  <span className="text-[11px] font-medium hidden sm:inline">வெள்ளை</span>
                </button>
                <button
                  onClick={() => onUpdateSettings({ theme: 'night' })}
                  className={`p-1.5 rounded-lg flex items-center gap-1 ${
                    settings.theme === 'night' ? 'bg-slate-700 text-slate-100 font-semibold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title="Night Reader"
                >
                  <Moon size={14} />
                  <span className="text-[11px] font-medium hidden sm:inline">இரவு</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search bar inside active book */}
        <div className="flex items-center justify-between gap-2 bg-white/60 dark:bg-slate-800/60 p-2.5 rounded-xl border border-amber-200/50 dark:border-slate-700">
          <input
            type="text"
            placeholder={`${currentBook.tamilName} புத்தகத்தில் கேள்விகள் அல்லது வசனங்களை தேடுக...`}
            value={qaSearchQuery}
            onChange={(e) => setQaSearchQuery(e.target.value)}
            className="w-full bg-transparent px-3 py-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none"
          />
          {qaSearchQuery && (
            <button
              onClick={() => setQaSearchQuery('')}
              className="text-xs text-slate-500 hover:text-slate-800 px-2"
            >
              தெளிவாக்கு
            </button>
          )}
        </div>

        {/* Page Reader Container */}
        <div
          className={`rounded-2xl border p-4 sm:p-8 shadow-md transition-all ${getThemeBgClass()} ${getFontFamilyClass()}`}
        >
          {/* Published Book Header Decoration */}
          <div className="flex items-center justify-between border-b border-amber-300/40 dark:border-slate-700 pb-4 mb-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900/80 dark:text-amber-200/80 uppercase tracking-wider font-noto-serif">
              <span>பழைய ஏற்பாடு</span>
              <span>—</span>
              <span className="text-amber-950 dark:text-amber-100 font-bold text-sm">{currentBook.tamilName}</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold bg-amber-100 dark:bg-slate-700 px-3 py-1 rounded-full text-amber-900 dark:text-amber-200">
                பக்கம் {selectedPage} / 68
              </span>
            </div>
          </div>

          {/* Book Title Banner on start of book */}
          {currentPageIndex === 0 && (
            <div className="text-center my-6 py-4 border-y-2 border-amber-800/30 dark:border-amber-400/30">
              <h2 className="text-2xl sm:text-3xl font-bold font-noto-serif text-amber-950 dark:text-amber-100 tracking-tight">
                {currentBook.id}. {currentBook.tamilName}
              </h2>
              <p className="text-xs sm:text-sm text-amber-800/80 dark:text-amber-300/80 mt-1 font-sans font-medium">
                ({currentBook.englishName} • {currentBook.chapters} அதிகாரங்கள் • {currentBook.questionCount} கேள்விகள்)
              </p>
            </div>
          )}

          {/* Questions & Answers Columns / List */}
          {activePageQAs.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm font-medium">
              தேடலுக்குப் பொருத்தமான கேள்விகள் எதுவும் கிடைக்கவில்லை.
            </div>
          ) : (
            <div className={`space-y-4 ${getFontSizeClass()} ${getLineSpacingClass()}`}>
              {activePageQAs.map((item: QAItem, idx: number) => {
                const isStarred = bookmarks.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                      isStarred
                        ? 'bg-amber-100/40 dark:bg-slate-800/90 border-amber-400/80'
                        : 'bg-white/40 dark:bg-slate-800/40 border-amber-200/40 dark:border-slate-700/60'
                    } hover:border-amber-400/60`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                      
                      {/* Left side: Question Number + Question text */}
                      <div className="md:col-span-7 flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-lg bg-amber-900 text-amber-50 font-bold text-xs font-mono shadow-sm">
                          {item.id}
                        </span>

                        <div className="flex-1 font-medium text-slate-900 dark:text-slate-100">
                          {item.question}
                        </div>
                      </div>

                      {/* Right side: Verse Reference + Answer Text */}
                      <div className="md:col-span-5 flex items-start justify-between gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-amber-200/40 dark:border-slate-700/50">
                        <div className="font-semibold text-amber-900 dark:text-amber-300 bg-amber-50/80 dark:bg-slate-900/50 px-3 py-1.5 rounded-lg border border-amber-200/60 dark:border-slate-700 text-sm w-full">
                          {item.answer}
                        </div>

                        {/* Star / Bookmark Toggle */}
                        <button
                          onClick={() => toggleBookmark(item.id)}
                          className="p-1.5 rounded-lg hover:bg-amber-200/60 dark:hover:bg-slate-700 transition-colors text-amber-700 dark:text-amber-300"
                          title={isStarred ? "நட்சத்திரத்தை அகற்று" : "நட்சத்திரமிடு"}
                        >
                          <Star size={16} className={isStarred ? "fill-amber-500 text-amber-600" : "fill-none"} />
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Book Footer & Navigation controls */}
          <div className="flex items-center justify-between border-t border-amber-300/40 dark:border-slate-700 pt-6 mt-8">
            <button
              disabled={selectedPage <= 1}
              onClick={() => {
                const prevP = selectedPage - 1;
                onPageChange(prevP);
                const prevBook = BIBLE_39_BOOKS.find(b => prevP >= b.startPage && prevP <= b.endPage);
                if (prevBook && prevBook.id !== selectedBookId) {
                  onBookChange(prevBook.id);
                }
              }}
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-amber-900 text-amber-50 disabled:opacity-40 hover:bg-amber-950 font-semibold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <ChevronLeft size={16} />
              <span>முந்தைய பக்கம்</span>
            </button>

            <span className="text-xs font-semibold text-amber-900/80 dark:text-amber-200/80 font-mono">
              பக்கம் {selectedPage} / 68
            </span>

            <button
              disabled={selectedPage >= 68}
              onClick={() => {
                const nextP = selectedPage + 1;
                onPageChange(nextP);
                const nextBook = BIBLE_39_BOOKS.find(b => nextP >= b.startPage && nextP <= b.endPage);
                if (nextBook && nextBook.id !== selectedBookId) {
                  onBookChange(nextBook.id);
                }
              }}
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-amber-900 text-amber-50 disabled:opacity-40 hover:bg-amber-950 font-semibold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <span>அடுத்த பக்கம்</span>
              <ChevronRight size={16} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
