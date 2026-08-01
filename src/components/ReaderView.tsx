import React, { useState, useEffect } from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { ENRICHED_QA_ITEMS, getQAByBookId } from '../data/qaData';
import { QAItem, ReaderSettings } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Star,
  Type,
  Sun,
  Moon,
  Feather,
  Search,
  Volume2,
  XCircle,
  Globe,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

interface ReaderViewProps {
  selectedBookId: number;
  selectedPage: number;
  onBookChange: (bookId: number) => void;
  onPageChange: (pageNumber: number) => void;
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: Partial<ReaderSettings>) => void;
  onPlayQA?: (qa: QAItem) => void;
  currentlyPlayingQAId?: number | null;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  selectedBookId,
  selectedPage,
  onBookChange,
  onPageChange,
  settings,
  onUpdateSettings,
  onPlayQA,
  currentlyPlayingQAId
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
  const [searchScope, setSearchScope] = useState<'book' | 'all'>('all');
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('tamil_bible_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Auto-scroll to currently playing QA card if audio is playing
  useEffect(() => {
    if (currentlyPlayingQAId) {
      const element = document.getElementById(`qa-item-${currentlyPlayingQAId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentlyPlayingQAId]);

  const toggleBookmark = (qaId: number) => {
    setBookmarks(prev =>
      prev.includes(qaId) ? prev.filter(id => id !== qaId) : [...prev, qaId]
    );
  };

  const currentBook = BIBLE_39_BOOKS.find(b => b.id === selectedBookId) || BIBLE_39_BOOKS[0];
  const currentBookQAs = getQAByBookId(selectedBookId);

  // Source pool based on search scope
  const targetQAItems = searchScope === 'all' ? ENRICHED_QA_ITEMS : currentBookQAs;

  // Filter QAs if search query or starred filter is active
  const filteredQAs = targetQAItems.filter(qa => {
    const matchesBookmark = filterStarredOnly ? bookmarks.includes(qa.id) : true;
    const cleanQuery = qaSearchQuery.trim();
    const matchesSearch = cleanQuery
      ? qa.question.includes(cleanQuery) || qa.answer.includes(cleanQuery) || qa.id.toString() === cleanQuery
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
    if (!isNaN(id) && id >= 1 && id <= 1142) {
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
      case 'small': return 'text-xs sm:text-sm leading-normal';
      case 'large': return 'text-base sm:text-lg leading-relaxed';
      case 'xlarge': return 'text-lg sm:text-xl leading-loose';
      case 'medium':
      default: return 'text-sm sm:text-base leading-relaxed';
    }
  };

  // Theme container styles
  const getThemeBgClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-white text-slate-900 border-slate-200';
      case 'night': return 'bg-[#18181C] text-slate-100 border-slate-800';
      case 'warm':
      default: return 'bg-[#FBF9F5] text-slate-900 border-amber-200/80';
    }
  };

  const getThemeCardClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-slate-50 border-slate-200 text-slate-900 shadow-xs';
      case 'night': return 'bg-slate-800/80 border-slate-700/80 text-slate-100 shadow-none';
      case 'warm':
      default: return 'bg-[#FAF6EE] border-amber-200/90 text-slate-900 shadow-xs';
    }
  };

  return (
    <div className={`min-h-screen py-2 sm:py-4 px-2 sm:px-4 transition-colors duration-200 ${getThemeBgClass()}`}>
      <div className="max-w-5xl mx-auto space-y-2.5 sm:space-y-4">
        
        {/* Ultra-Sleek Mobile Compact Control Bar */}
        <div className={`p-2.5 sm:p-3 rounded-2xl border shadow-xs space-y-2 ${getThemeCardClass()}`}>
          
          <div className="flex flex-wrap items-center justify-between gap-2">
            
            {/* Book & Page Navigation Jumper (Single Compact Row) */}
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-1 bg-amber-100/70 dark:bg-slate-700/70 px-2 py-1 rounded-xl border border-amber-300/50 dark:border-slate-600 shrink-0">
                <BookOpen size={14} className="text-amber-800 dark:text-amber-300 shrink-0" />
                <select
                  value={selectedBookId}
                  onChange={(e) => {
                    const bId = Number(e.target.value);
                    onBookChange(bId);
                    const b = BIBLE_39_BOOKS.find(item => item.id === bId);
                    if (b) onPageChange(b.startPage);
                  }}
                  className="bg-transparent font-semibold font-noto-serif text-xs text-amber-950 dark:text-amber-100 focus:outline-none cursor-pointer max-w-[130px] sm:max-w-[200px] truncate"
                >
                  {BIBLE_39_BOOKS.map((b) => (
                    <option key={b.id} value={b.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                      {b.id}. {b.tamilName} ({b.englishName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Page Selection */}
              <div className="flex items-center gap-1 bg-amber-100/70 dark:bg-slate-700/70 px-2 py-1 rounded-xl border border-amber-300/50 dark:border-slate-600 text-xs shrink-0">
                <select
                  value={selectedPage}
                  onChange={(e) => onPageChange(Number(e.target.value))}
                  className="bg-transparent font-mono font-bold text-amber-950 dark:text-amber-100 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 68 }, (_, i) => i + 1).map((pNum) => (
                    <option key={pNum} value={pNum} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                      பக் {pNum}/68
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Actions & Settings Toggle Button */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setFilterStarredOnly(!filterStarredOnly)}
                className={`p-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1 ${
                  filterStarredOnly
                    ? 'bg-amber-500 text-amber-950 border-amber-600 shadow-xs'
                    : 'bg-amber-100/50 dark:bg-slate-700/50 border-amber-300/50 text-amber-900 dark:text-amber-200'
                }`}
                title="நட்சத்திரமிட்ட கேள்விகள்"
              >
                <Star size={14} className={filterStarredOnly ? 'fill-amber-950' : 'fill-none'} />
                <span className="text-[11px] font-bold">{bookmarks.length}</span>
              </button>

              <button
                onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
                className={`p-1.5 rounded-xl text-xs font-medium border flex items-center gap-1 transition-colors ${
                  showSettingsDrawer
                    ? 'bg-amber-800 text-amber-50 border-amber-900'
                    : 'bg-amber-100/50 dark:bg-slate-700/50 border-amber-300/50 text-amber-900 dark:text-amber-200'
                }`}
                title="எழுத்து மற்றும் தீம் அமைப்புகள்"
              >
                <SlidersHorizontal size={14} />
                <ChevronDown size={12} className={`transition-transform ${showSettingsDrawer ? 'rotate-180' : ''}`} />
              </button>
            </div>

          </div>

          {/* Collapsible Display Settings Drawer */}
          {showSettingsDrawer && (
            <div className="pt-2.5 border-t border-amber-200/50 dark:border-slate-700 space-y-2 text-xs">
              
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Font Selector */}
                <div className="flex items-center gap-1 overflow-x-auto">
                  <Type size={14} className="text-amber-800 dark:text-amber-300 shrink-0 mr-1" />
                  {[
                    { id: 'noto-sans', label: 'சான்ஸ்' },
                    { id: 'noto-serif', label: 'செரிஃப்' },
                    { id: 'mukta', label: 'முக்தா' },
                    { id: 'arima', label: 'அரிமா' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => onUpdateSettings({ fontFamily: f.id as any })}
                      className={`px-2 py-0.5 rounded-lg border text-[11px] font-medium whitespace-nowrap transition-colors ${
                        settings.fontFamily === f.id
                          ? 'bg-amber-800 text-amber-50 border-amber-900 font-semibold'
                          : 'bg-white/60 dark:bg-slate-800/60 border-amber-200/60 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Font Size & Theme Controls */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 bg-white/80 dark:bg-slate-800/80 p-0.5 rounded-lg border border-amber-200/60 dark:border-slate-700">
                    {(['small', 'medium', 'large', 'xlarge'] as const).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => onUpdateSettings({ fontSize: sz })}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          settings.fontSize === sz
                            ? 'bg-amber-800 text-amber-50'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sz === 'small' ? 'S' : sz === 'medium' ? 'M' : sz === 'large' ? 'L' : 'XL'}
                      </button>
                    ))}
                  </div>

                  {/* Theme Selector */}
                  <div className="flex items-center gap-0.5 bg-white/80 dark:bg-slate-800/80 p-0.5 rounded-lg border border-amber-200/60 dark:border-slate-700">
                    <button
                      onClick={() => onUpdateSettings({ theme: 'warm' })}
                      className={`p-1 rounded ${settings.theme === 'warm' ? 'bg-amber-200 text-amber-950' : 'text-slate-600 dark:text-slate-300'}`}
                      title="Warm Paper"
                    >
                      <Feather size={13} />
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ theme: 'clean' })}
                      className={`p-1 rounded ${settings.theme === 'clean' ? 'bg-slate-200 text-slate-900' : 'text-slate-600 dark:text-slate-300'}`}
                      title="Clean White"
                    >
                      <Sun size={13} />
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ theme: 'night' })}
                      className={`p-1 rounded ${settings.theme === 'night' ? 'bg-slate-700 text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}
                      title="Night Reader"
                    >
                      <Moon size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Question ID Jumper */}
              <form onSubmit={handleJumpToQA} className="flex items-center gap-1.5 pt-1 border-t border-amber-100 dark:border-slate-700/60">
                <span className="text-slate-500 font-medium text-[11px]">கேள்வி எண்ணிற்குச் செல்:</span>
                <input
                  type="number"
                  min="1"
                  max="1142"
                  placeholder="எண் (1-1142)"
                  value={jumpQAId}
                  onChange={(e) => setJumpQAId(e.target.value)}
                  className="w-24 px-2 py-0.5 text-xs rounded-lg border border-amber-300/60 dark:border-slate-600 bg-white/80 dark:bg-slate-800 font-mono focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-0.5 bg-amber-800 hover:bg-amber-900 text-amber-50 text-xs font-semibold rounded-lg transition-colors"
                >
                  செல்
                </button>
              </form>

            </div>
          )}

        </div>

        {/* Global Search Bar */}
        <div className="bg-white/90 dark:bg-slate-800/90 p-2 sm:p-2.5 rounded-2xl border border-amber-200/70 dark:border-slate-700 shadow-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-amber-800 dark:text-amber-300 ml-1 shrink-0" />
            <input
              type="text"
              placeholder={
                searchScope === 'all'
                  ? '39 புத்தகங்களிலும் தேடுக (1000+ Q&A)...'
                  : `${currentBook.tamilName} புத்தகத்தில் தேடுக...`
              }
              value={qaSearchQuery}
              onChange={(e) => setQaSearchQuery(e.target.value)}
              className="w-full bg-transparent px-1 py-0.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none font-medium"
            />
            {qaSearchQuery && (
              <button
                onClick={() => setQaSearchQuery('')}
                className="text-amber-800 dark:text-amber-300 hover:text-amber-950 p-0.5"
                title="தேடலைத் தெளிவாக்கு"
              >
                <XCircle size={16} />
              </button>
            )}
          </div>

          {/* Search Scope Buttons */}
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-amber-100 dark:border-slate-700/60 px-0.5">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSearchScope('book')}
                className={`px-2 py-0.5 rounded-lg font-medium transition-colors ${
                  searchScope === 'book'
                    ? 'bg-amber-800 text-amber-50 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-amber-100/50'
                }`}
              >
                {currentBook.tamilName}
              </button>
              <button
                onClick={() => setSearchScope('all')}
                className={`px-2 py-0.5 rounded-lg font-medium transition-colors flex items-center gap-1 ${
                  searchScope === 'all'
                    ? 'bg-amber-800 text-amber-50 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-amber-100/50'
                }`}
              >
                <Globe size={11} />
                <span>39 புத்தகங்கள் (1000+ Q&A)</span>
              </button>
            </div>

            {qaSearchQuery.trim() && (
              <span className="text-amber-900 dark:text-amber-300 font-semibold font-mono">
                {filteredQAs.length} முடிவுகள்
              </span>
            )}
          </div>
        </div>

        {/* Page Reader Main Body */}
        <div
          className={`rounded-2xl border p-3.5 sm:p-6 shadow-sm transition-all ${getThemeBgClass()} ${getFontFamilyClass()}`}
        >
          {/* Header Tag */}
          <div className="flex items-center justify-between border-b border-amber-300/40 dark:border-slate-700 pb-2 mb-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900/90 dark:text-amber-200/90 font-noto-serif">
              <span>பழைய ஏற்பாடு</span>
              <span>—</span>
              <span className="text-amber-950 dark:text-amber-100 font-bold text-xs sm:text-sm">
                {currentBook.id}. {currentBook.tamilName}
              </span>
            </div>

            <span className="text-[11px] font-mono font-bold bg-amber-100/80 dark:bg-slate-700 px-2.5 py-0.5 rounded-full text-amber-900 dark:text-amber-200">
              பக்கம் {selectedPage} / 68
            </span>
          </div>

          {/* Book Title Banner */}
          {currentPageIndex === 0 && !qaSearchQuery.trim() && !filterStarredOnly && (
            <div className="text-center my-3 py-3 border-y border-amber-800/20 dark:border-amber-400/20">
              <h2 className="text-xl sm:text-2xl font-bold font-noto-serif text-amber-950 dark:text-amber-100 tracking-tight">
                {currentBook.id}. {currentBook.tamilName}
              </h2>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5 font-sans font-medium">
                ({currentBook.englishName} • {currentBook.chapters} அதிகாரங்கள் • {currentBook.questionCount} கேள்விகள்)
              </p>
            </div>
          )}

          {/* Q&A List */}
          {activePageQAs.length === 0 ? (
            <div className="py-10 px-4 text-center max-w-md mx-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-slate-800 text-amber-800 dark:text-amber-300 flex items-center justify-center mx-auto">
                <Search size={22} />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 font-noto-serif">
                  தேடலுக்குப் பொருத்தமான முடிவுகள் கிடைக்கவில்லை
                </h3>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {searchScope === 'book' && (
                  <button
                    onClick={() => setSearchScope('all')}
                    className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-amber-50 text-xs font-semibold rounded-xl transition-colors"
                  >
                    39 புத்தகங்களிலும் தேடு
                  </button>
                )}

                <button
                  onClick={() => {
                    setQaSearchQuery('');
                    setFilterStarredOnly(false);
                  }}
                  className="px-3 py-1.5 bg-amber-100 dark:bg-slate-700 text-amber-900 dark:text-amber-100 text-xs font-semibold rounded-xl hover:bg-amber-200 transition-colors border border-amber-300/60"
                >
                  தேடலைத் தெளிவாக்கு
                </button>
              </div>
            </div>
          ) : (
            <div className={`space-y-3 ${getFontSizeClass()}`}>
              {activePageQAs.map((item: QAItem) => {
                const isStarred = bookmarks.includes(item.id);
                const isCurrentlyPlaying = currentlyPlayingQAId === item.id;

                return (
                  <div
                    key={item.id}
                    id={`qa-item-${item.id}`}
                    className={`p-3 sm:p-4 rounded-xl border transition-all relative ${
                      isCurrentlyPlaying
                        ? 'bg-amber-100/90 dark:bg-slate-800 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/40'
                        : isStarred
                        ? 'bg-amber-100/40 dark:bg-slate-800/90 border-amber-400/80'
                        : 'bg-white/50 dark:bg-slate-800/40 border-amber-200/50 dark:border-slate-700/60 hover:border-amber-400/60'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start">
                      
                      {/* Left Side: Question ID & Text */}
                      <div className="md:col-span-7 flex items-start gap-2">
                        <span className="inline-flex items-center justify-center min-w-[2rem] px-1.5 py-0.5 rounded-md bg-amber-900 text-amber-50 font-bold text-xs font-mono shrink-0">
                          {item.id}
                        </span>

                        <div className="flex-1 space-y-1">
                          {searchScope === 'all' && item.bookName && (
                            <div className="inline-block px-1.5 py-0.2 rounded bg-amber-200/80 dark:bg-slate-700 text-amber-950 dark:text-amber-200 text-[10px] font-bold font-noto-serif mr-1.5">
                              {item.bookName}
                            </div>
                          )}

                          <div className="font-medium text-slate-900 dark:text-slate-100 leading-snug">
                            {item.question}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Verse Reference/Answer + Controls */}
                      <div className="md:col-span-5 flex items-start justify-between gap-2 pt-1.5 md:pt-0 border-t md:border-t-0 border-amber-200/40 dark:border-slate-700/50">
                        <div className="font-semibold text-amber-900 dark:text-amber-300 bg-amber-50/90 dark:bg-slate-900/60 px-2.5 py-1 rounded-lg border border-amber-200/60 dark:border-slate-700 text-xs sm:text-sm w-full leading-snug">
                          {item.answer}
                        </div>

                        {/* Control Icons */}
                        <div className="flex items-center gap-0.5 shrink-0">
                          {/* Play Audio Button */}
                          <button
                            onClick={() => onPlayQA && onPlayQA(item)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isCurrentlyPlaying
                                ? 'bg-amber-600 text-amber-50 animate-pulse'
                                : 'hover:bg-amber-200/60 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-300'
                            }`}
                            title="தமிழ் ஆடியோ"
                          >
                            <Volume2 size={15} />
                          </button>

                          {/* Star Toggle Button */}
                          <button
                            onClick={() => toggleBookmark(item.id)}
                            className="p-1.5 rounded-lg hover:bg-amber-200/60 dark:hover:bg-slate-700 transition-colors text-amber-700 dark:text-amber-300"
                            title={isStarred ? "நட்சத்திரத்தை அகற்று" : "நட்சத்திரமிடு"}
                          >
                            <Star size={15} className={isStarred ? "fill-amber-500 text-amber-600" : "fill-none"} />
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Book Bottom Navigation Controls */}
          <div className="flex items-center justify-between border-t border-amber-300/40 dark:border-slate-700 pt-4 mt-5">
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
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-900 text-amber-50 disabled:opacity-40 hover:bg-amber-950 font-semibold text-xs transition-colors shadow-xs"
            >
              <ChevronLeft size={15} />
              <span>முந்தைய</span>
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
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-900 text-amber-50 disabled:opacity-40 hover:bg-amber-950 font-semibold text-xs transition-colors shadow-xs"
            >
              <span>அடுத்த</span>
              <ChevronRight size={15} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
