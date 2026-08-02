import React, { useState, useEffect } from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { ENRICHED_QA_ITEMS } from '../data/qaData';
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
  Volume2,
  SlidersHorizontal,
  ChevronDown,
  Plus,
  Minus,
  Check,
  Sparkles,
  ArrowRight,
  BookmarkCheck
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
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);

  // Swipe gesture support for mobile learners
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('tamil_bible_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Auto-scroll to currently playing QA card if audio is playing or page changes
  useEffect(() => {
    if (currentlyPlayingQAId) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`qa-item-${currentlyPlayingQAId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [currentlyPlayingQAId, selectedPage]);

  // Auto-sync page & book with currently playing QA as audio auto-advances
  useEffect(() => {
    if (currentlyPlayingQAId) {
      const playingIndex = ENRICHED_QA_ITEMS.findIndex(q => q.id === currentlyPlayingQAId);
      if (playingIndex !== -1) {
        const requiredPage = Math.floor(playingIndex / itemsPerPage) + 1;
        if (requiredPage !== selectedPage) {
          onPageChange(requiredPage);
        }
        const playingQA = ENRICHED_QA_ITEMS[playingIndex];
        if (playingQA.bookId && playingQA.bookId !== selectedBookId) {
          onBookChange(playingQA.bookId);
        }
      }
    }
  }, [currentlyPlayingQAId]);

  const toggleBookmark = (qaId: number) => {
    setBookmarks(prev =>
      prev.includes(qaId) ? prev.filter(id => id !== qaId) : [...prev, qaId]
    );
  };

  // Global 1..68 Page calculations (17 QAs per page across all 1142 QAs)
  const totalPages = 68;
  const itemsPerPage = 17;
  const validPage = Math.max(1, Math.min(totalPages, selectedPage));
  const pageStartIdx = (validPage - 1) * itemsPerPage;
  const pageEndIdx = Math.min(ENRICHED_QA_ITEMS.length, validPage * itemsPerPage);

  const globalPageQAs = ENRICHED_QA_ITEMS.slice(pageStartIdx, pageEndIdx);

  // Active book is derived from selectedBookId if present on this page, or first book on this page
  const pageBookIds = globalPageQAs.map(q => q.bookId).filter(Boolean) as number[];
  let activeBookId = selectedBookId;
  if (pageBookIds.length > 0 && !pageBookIds.includes(selectedBookId)) {
    activeBookId = pageBookIds[0];
  }
  const currentBook = BIBLE_39_BOOKS.find(b => b.id === activeBookId) || BIBLE_39_BOOKS[0];

  const allBookmarkedQAs = ENRICHED_QA_ITEMS.filter(qa => bookmarks.includes(qa.id));

  const activePageQAs = filterStarredOnly
    ? allBookmarkedQAs
    : globalPageQAs;

  // Jump to specific Question ID
  const handleJumpToQA = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(jumpQAId, 10);
    if (!isNaN(id) && id >= 1 && id <= 1142) {
      jumpToQuestionId(id);
      setJumpQAId('');
    }
  };

  const jumpToQuestionId = (id: number) => {
    const qaIndex = ENRICHED_QA_ITEMS.findIndex(q => q.id === id);
    if (qaIndex !== -1) {
      const targetP = Math.floor(qaIndex / itemsPerPage) + 1;
      const targetQA = ENRICHED_QA_ITEMS[qaIndex];
      onPageChange(targetP);
      if (targetQA.bookId) {
        onBookChange(targetQA.bookId);
      }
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

  // Theme container styles (Synced Premium Palettes)
  const getThemeBgClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-[#F8FAFC] text-slate-900 border-slate-200';
      case 'night': return 'bg-[#141211] text-stone-100 border-stone-800';
      case 'warm':
      default: return 'bg-[#FAF6EE] text-stone-900 border-[#E8DEC8]';
    }
  };

  const getThemeCardClass = () => {
    switch (settings.theme) {
      case 'clean': return 'bg-white border-slate-200/80 text-slate-900 shadow-xs';
      case 'night': return 'bg-[#1D1A18] border-stone-800 text-stone-100 shadow-none';
      case 'warm':
      default: return 'bg-[#F3EDE0] border-[#E2D5BE] text-stone-900 shadow-xs';
    }
  };

  const getThemeItemCardClass = (isCurrentlyPlaying: boolean, isStarred: boolean) => {
    switch (settings.theme) {
      case 'clean':
        if (isCurrentlyPlaying) return 'bg-blue-50/95 border-2 border-indigo-600 shadow-xl ring-4 ring-indigo-400/50 scale-[1.01]';
        if (isStarred) return 'bg-amber-50/80 border-amber-300';
        return 'bg-white border-slate-200 hover:border-indigo-300';
      case 'night':
        if (isCurrentlyPlaying) return 'bg-[#2E2721] border-2 border-[#E8C88B] shadow-2xl ring-4 ring-[#E8C88B]/40 scale-[1.01]';
        if (isStarred) return 'bg-[#231F1C] border-stone-700';
        return 'bg-[#191614] border-stone-800 hover:border-stone-700';
      case 'warm':
      default:
        if (isCurrentlyPlaying) return 'bg-[#FFF9EE] border-2 border-[#5C1D2A] shadow-xl ring-4 ring-[#C59B27]/70 scale-[1.01]';
        if (isStarred) return 'bg-[#F6EFE2] border-[#D8C6A8]';
        return 'bg-white/90 border-[#E8DEC8] hover:border-[#C59B27]/60';
    }
  };

  // Touch Swipe navigation handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEndX(null);
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const minDistance = 50;
    if (distance > minDistance && selectedPage < totalPages) {
      onPageChange(selectedPage + 1);
    } else if (distance < -minDistance && selectedPage > 1) {
      onPageChange(selectedPage - 1);
    }
  };

  const readingProgress = Math.round((selectedPage / totalPages) * 100);
  const currentQAStart = (validPage - 1) * itemsPerPage + 1;
  const currentQAEnd = Math.min(1142, validPage * itemsPerPage);

  return (
    <div className={`min-h-screen py-2 sm:py-5 px-2 sm:px-4 transition-colors duration-200 ${getThemeBgClass()}`}>
      <div className="max-w-5xl mx-auto space-y-3 sm:space-y-4">
        
        {/* Reading Progress Indicator Bar */}
        <div className="w-full bg-[#EADCC9]/50 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden shadow-inner">
          <div
            className="bg-gradient-to-r from-[#5C1D2A] via-[#8C2C40] to-[#C59B27] h-full transition-all duration-300 rounded-full"
            style={{ width: `${readingProgress}%` }}
          />
        </div>

        {/* Sleek Mobile Classic Book Control Header Bar */}
        <div className={`p-3 sm:p-4 rounded-2xl border shadow-sm space-y-3 ${getThemeCardClass()}`}>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            
            {/* Book & Page Selection Controls */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {/* Book Select Dropdown */}
              <div className="flex items-center gap-1.5 bg-[#EADCC9] dark:bg-stone-800 px-2.5 py-1.5 rounded-xl border border-[#D1C1AA] dark:border-stone-700 min-w-0 flex-1 sm:flex-initial shadow-xs">
                <BookOpen size={15} className="text-[#5C1D2A] dark:text-[#E8C88B] shrink-0" />
                <select
                  value={currentBook.id}
                  onChange={(e) => {
                    const bId = Number(e.target.value);
                    const b = BIBLE_39_BOOKS.find(item => item.id === bId);
                    if (b) {
                      onBookChange(bId);
                      onPageChange(b.startPage);
                    }
                  }}
                  className="bg-transparent font-semibold text-xs sm:text-sm text-[#3B111A] dark:text-stone-100 focus:outline-none cursor-pointer w-full sm:max-w-[210px] truncate"
                >
                  {BIBLE_39_BOOKS.map((b) => (
                    <option key={b.id} value={b.id} className="bg-[#FAF6EE] dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                      {b.id}. {b.tamilName} ({b.englishName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Page Selector Dropdown */}
              <div className="flex items-center gap-1 bg-[#EADCC9] dark:bg-stone-800 px-2.5 py-1.5 rounded-xl border border-[#D1C1AA] dark:border-stone-700 text-xs shrink-0 shadow-xs">
                <select
                  value={selectedPage}
                  onChange={(e) => onPageChange(Number(e.target.value))}
                  className="bg-transparent font-mono font-bold text-xs sm:text-sm text-[#3B111A] dark:text-stone-100 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 68 }, (_, i) => i + 1).map((pNum) => (
                    <option key={pNum} value={pNum} className="bg-[#FAF6EE] dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                      பக்கம் {pNum} / 68
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Star Filter & Settings Toggle */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[#E0D3BE]/60 dark:border-stone-700/60">
              {/* Starred Bookmark Filter Button */}
              <button
                onClick={() => setFilterStarredOnly(!filterStarredOnly)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 shadow-xs ${
                  filterStarredOnly
                    ? 'bg-[#5C1D2A] text-white border-[#7A2838]'
                    : 'bg-[#EADCC9]/80 dark:bg-stone-800 border-[#D1C1AA] dark:border-stone-700 text-[#5C1D2A] dark:text-[#E8C88B] hover:bg-[#EADCC9]'
                }`}
                title="நட்சத்திரமிட்ட கேள்விகள்"
              >
                <Star size={14} className={filterStarredOnly ? 'fill-white' : 'fill-none'} />
                <span>நட்சத்திரம் ({bookmarks.length})</span>
              </button>

              {/* Settings Sheet Toggle Button */}
              <button
                onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all shadow-xs ${
                  showSettingsDrawer
                    ? 'bg-[#5C1D2A] text-[#FFF8E7] border-[#7A2838]'
                    : 'bg-[#EADCC9]/80 dark:bg-stone-800 border-[#D1C1AA] dark:border-stone-700 text-[#5C1D2A] dark:text-[#E8C88B] hover:bg-[#EADCC9]'
                }`}
              >
                <SlidersHorizontal size={14} />
                <span>அமைப்புகள்</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${showSettingsDrawer ? 'rotate-180' : ''}`} />
              </button>
            </div>

          </div>

          {/* Premium Mobile Settings Control Sheet */}
          {showSettingsDrawer && (
            <div className="pt-3 border-t border-[#E0D3BE] dark:border-stone-700/80 space-y-4 text-xs animate-in fade-in duration-200">
              
              {/* 1. Interactive Font Size Slider */}
              <div className="p-3 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-[#E0D3BE] dark:border-stone-700 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-1.5 text-stone-800 dark:text-stone-100">
                    <Type size={15} className="text-[#5C1D2A] dark:text-[#E8C88B]" />
                    <span>எழுத்து அளவு (Font Size Slider)</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#5C1D2A] text-[#FFF8E7] text-xs font-mono font-bold">
                    {settings.fontSizePx || 16} px
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ fontSizePx: Math.max(13, (settings.fontSizePx || 16) - 1) })}
                    className="p-2 rounded-lg bg-stone-200/80 dark:bg-stone-700 hover:bg-stone-300 dark:hover:bg-stone-600 font-bold text-stone-800 dark:text-stone-100 transition-colors"
                    title="சிறிதாக்கு"
                  >
                    <Minus size={14} />
                  </button>

                  <input
                    type="range"
                    min="13"
                    max="24"
                    step="1"
                    value={settings.fontSizePx || 16}
                    onChange={(e) => onUpdateSettings({ fontSizePx: Number(e.target.value) })}
                    className="flex-1 accent-[#5C1D2A] dark:accent-[#E8C88B] h-2 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                  />

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ fontSizePx: Math.min(24, (settings.fontSizePx || 16) + 1) })}
                    className="p-2 rounded-lg bg-stone-200/80 dark:bg-stone-700 hover:bg-stone-300 dark:hover:bg-stone-600 font-bold text-stone-800 dark:text-stone-100 transition-colors"
                    title="பெரிதாக்கு"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Sample Live Text Preview */}
                <div
                  className={`p-2 rounded-lg bg-[#FAF6EE] dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-[#E8DEC8] dark:border-stone-700 text-center truncate ${getFontFamilyClass()}`}
                  style={{ fontSize: `${settings.fontSizePx || 16}px` }}
                >
                  அஆஇஈ • &ldquo;தேவன் அருளிய வேதம்&rdquo; (மாதிரி அளவு)
                </div>
              </div>

              {/* 2. Tamil Font Selection Segment */}
              <div className="space-y-1.5">
                <span className="font-bold text-stone-800 dark:text-stone-200 block">
                  எழுத்து பாணி (Tamil Font Style):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'noto-sans', label: 'நவீன சான்ஸ்', fontClass: 'font-noto-sans' },
                    { id: 'noto-serif', label: 'பாரம்பரிய செரிஃப்', fontClass: 'font-noto-serif' },
                    { id: 'mukta', label: 'முக்தா மலர்', fontClass: 'font-mukta' },
                    { id: 'arima', label: 'அரிமா', fontClass: 'font-arima' },
                  ].map((f) => {
                    const isActive = settings.fontFamily === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateSettings({ fontFamily: f.id as any })}
                        className={`p-2 rounded-xl border text-xs font-semibold transition-all text-center flex items-center justify-center gap-1 ${f.fontClass} ${
                          isActive
                            ? 'bg-[#5C1D2A] text-[#FFF8E7] border-[#7A2838] shadow-xs'
                            : 'bg-white/90 dark:bg-stone-800/90 border-[#DDD1BE] dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-[#5C1D2A]'
                        }`}
                      >
                        {isActive && <Check size={13} className="shrink-0" />}
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Modern Theme Selector */}
              <div className="space-y-1.5">
                <span className="font-bold text-stone-800 dark:text-stone-200 block">
                  வாசிப்புத் தீம் (Reading Palette Theme):
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'warm', label: 'ஏட்டுச்சுவடி', bg: 'bg-[#FAF6EE]', text: 'text-[#3B111A]', border: 'border-[#D1C1AA]', icon: Feather },
                    { id: 'clean', label: 'வெண்மை', bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-300', icon: Sun },
                    { id: 'night', label: 'இரவு', bg: 'bg-[#181514]', text: 'text-[#E8C88B]', border: 'border-stone-700', icon: Moon },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = settings.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onUpdateSettings({ theme: t.id as any })}
                        className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-bold transition-all ${t.bg} ${t.text} ${t.border} ${
                          isActive ? 'ring-2 ring-[#5C1D2A] dark:ring-[#E8C88B] shadow-xs font-extrabold' : 'opacity-85 hover:opacity-100'
                        }`}
                      >
                        <Icon size={14} />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Question ID Jumper with Mobile Shortcuts */}
              <div className="space-y-2 pt-2 border-t border-[#E0D3BE] dark:border-stone-700">
                <div className="flex items-center justify-between text-xs font-bold text-stone-800 dark:text-stone-200">
                  <span>கேள்வி எண்ணிற்குச் செல் (Jump to Question):</span>
                  <span className="text-[11px] text-stone-500 font-mono">1 - 1142</span>
                </div>

                <form onSubmit={handleJumpToQA} className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="1142"
                    placeholder="கேள்வி எண் (எ.கா. 500)"
                    value={jumpQAId}
                    onChange={(e) => setJumpQAId(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-[#C9BBA8] dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-mono focus:outline-none focus:ring-2 focus:ring-[#5C1D2A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#5C1D2A] hover:bg-[#4A1521] text-[#FFF8E7] text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1"
                  >
                    <span>செல்</span>
                    <ArrowRight size={13} />
                  </button>
                </form>

                {/* Quick Jump Shortcuts */}
                <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none">
                  <span className="text-[10px] text-stone-500 font-bold shrink-0">வேகமாகச் செல்ல:</span>
                  {[1, 100, 250, 500, 750, 1000, 1142].map((qNum) => (
                    <button
                      key={qNum}
                      type="button"
                      onClick={() => jumpToQuestionId(qNum)}
                      className="px-2.5 py-1 rounded-lg bg-[#EADCC9]/90 dark:bg-stone-700 text-[#5C1D2A] dark:text-[#E8C88B] text-[11px] font-bold font-mono hover:bg-[#5C1D2A] hover:text-white transition-colors shrink-0"
                    >
                      Q{qNum}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Reader Container with Touch Swipe Support */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`rounded-2xl border p-3.5 sm:p-6 shadow-sm transition-all ${getThemeBgClass()} ${getFontFamilyClass()}`}
        >
          {/* Header Metadata Tag */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#E0D3BE] dark:border-stone-700 pb-2 mb-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5C1D2A] dark:text-[#E8C88B] min-w-0">
              <span className="font-bold shrink-0">பழைய ஏற்பாடு</span>
              <span className="text-stone-400 dark:text-stone-500 font-normal">|</span>
              <span className="text-stone-900 dark:text-stone-100 font-bold truncate">
                {currentBook.id}. {currentBook.tamilName} ({currentBook.englishName})
              </span>
            </div>

            <span className="text-[11px] font-mono font-bold bg-[#EADCC9] dark:bg-stone-800 px-2.5 py-0.5 rounded-full text-[#3B111A] dark:text-[#E8C88B] shadow-xs shrink-0">
              பக்கம் {selectedPage} / 68 ({readingProgress}%)
            </span>
          </div>

          {/* Book Title Header Banner */}
          {selectedPage === currentBook.startPage && !filterStarredOnly && (
            <div className="text-center my-4 py-4 border-y border-[#C59B27]/40 dark:border-[#C59B27]/30 bg-[#F5EFE3]/50 dark:bg-stone-800/30 rounded-xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#4A1521] dark:text-[#E8C88B] tracking-tight">
                {currentBook.id}. {currentBook.tamilName}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1 font-medium">
                {currentBook.englishName} • {currentBook.chapters} அதிகாரங்கள் • {currentBook.questionCount} கேள்விகள் (Q{currentBook.startQAId} – Q{currentBook.endQAId})
              </p>
            </div>
          )}

          {/* Q&A List */}
          {activePageQAs.length === 0 ? (
            <div className="py-12 px-4 text-center max-w-md mx-auto space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EADCC9] dark:bg-stone-800 text-[#5C1D2A] dark:text-[#E8C88B] flex items-center justify-center mx-auto shadow-xs">
                <Star size={24} />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-stone-800 dark:text-stone-100">
                  நட்சத்திரமிட்ட கேள்விகள் எதுவும் இல்லை
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  கேள்விகளின் அருகில் உள்ள நட்சத்திரக் குறியைக் கிளிக் செய்து இங்கே சேமிக்கலாம்.
                </p>
              </div>

              <button
                onClick={() => setFilterStarredOnly(false)}
                className="px-4 py-2 bg-[#5C1D2A] hover:bg-[#4A1521] text-[#FFF8E7] text-xs font-bold rounded-xl transition-colors shadow-xs"
              >
                எல்லாக் கேள்விகளையும் காட்டு
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {activePageQAs.map((item: QAItem) => {
                const isStarred = bookmarks.includes(item.id);
                const isCurrentlyPlaying = currentlyPlayingQAId === item.id;

                return (
                  <div
                    key={item.id}
                    id={`qa-item-${item.id}`}
                    style={{ fontSize: `${settings.fontSizePx || 16}px` }}
                    className={`p-3.5 sm:p-4 rounded-xl border transition-all relative ${getThemeItemCardClass(isCurrentlyPlaying, isStarred)}`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start">
                      
                      {/* Left Side: Question ID & Text */}
                      <div className="md:col-span-7 flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center min-w-[2.2rem] px-2 py-0.5 rounded-md bg-[#5C1D2A] text-[#FFF8E7] font-bold text-xs font-mono shrink-0 shadow-xs">
                          {item.id}
                        </span>

                        <div className="flex-1 space-y-1">
                          {filterStarredOnly && item.bookName && (
                            <div className="inline-block px-2 py-0.5 rounded bg-[#EADCC9] dark:bg-stone-700 text-[#3B111A] dark:text-[#E8C88B] text-[11px] font-bold mr-1.5">
                              {item.bookName}
                            </div>
                          )}

                          <div className="font-semibold text-stone-900 dark:text-stone-100 leading-relaxed">
                            {item.question}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Verse Reference/Answer + Controls */}
                      <div className="md:col-span-5 flex items-start justify-between gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[#E2D5BE] dark:border-stone-700/60">
                        <div className="font-bold text-[#4A1521] dark:text-[#E8C88B] bg-[#F3EDE0]/90 dark:bg-stone-900/80 px-3 py-1.5 rounded-xl border border-[#DDD1BE] dark:border-stone-700 w-full leading-relaxed">
                          {item.answer}
                        </div>

                        {/* Control Action Buttons */}
                        <div className="flex items-center gap-1 shrink-0">
                          {/* Play Tamil Audio Button */}
                          <button
                            onClick={() => onPlayQA && onPlayQA(item)}
                            className={`p-2 rounded-xl transition-all ${
                              isCurrentlyPlaying
                                ? 'bg-[#5C1D2A] text-white animate-pulse shadow-xs ring-2 ring-[#C59B27]'
                                : 'hover:bg-[#EADCC9] dark:hover:bg-stone-700 text-[#5C1D2A] dark:text-[#E8C88B]'
                            }`}
                            title="தமிழ் ஆடியோ வினா பதில்"
                          >
                            <Volume2 size={16} />
                          </button>

                          {/* Star Toggle Button */}
                          <button
                            onClick={() => toggleBookmark(item.id)}
                            className="p-2 rounded-xl hover:bg-[#EADCC9] dark:hover:bg-stone-700 transition-all text-amber-700 dark:text-amber-300"
                            title={isStarred ? "நட்சத்திரத்தை அகற்று" : "நட்சத்திரமிடு"}
                          >
                            <Star size={16} className={isStarred ? "fill-amber-600 text-amber-600" : "fill-none"} />
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Touch-Friendly Page Navigation Bar */}
          <div className="flex items-center justify-between border-t border-[#E0D3BE] dark:border-stone-700 pt-3.5 mt-5">
            <button
              disabled={selectedPage <= 1}
              onClick={() => onPageChange(selectedPage - 1)}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#5C1D2A] text-[#FFF8E7] disabled:opacity-40 hover:bg-[#4A1521] font-bold text-xs sm:text-sm transition-all shadow-xs active:scale-95"
              title="முந்தைய பக்கம்"
            >
              <ChevronLeft size={18} />
              <span className="hidden sm:inline">முந்தைய பக்கம்</span>
              <span className="sm:hidden">முந்தைய</span>
            </button>

            <div className="text-center font-mono font-bold text-xs sm:text-sm text-[#5C1D2A] dark:text-[#E8C88B] bg-[#EADCC9]/60 dark:bg-stone-800 px-2.5 py-1 rounded-lg">
              <span className="sm:hidden">P. {selectedPage}/68</span>
              <span className="hidden sm:inline">பக்கம் {selectedPage} / 68 (Q{currentQAStart}-{currentQAEnd})</span>
            </div>

            <button
              disabled={selectedPage >= 68}
              onClick={() => onPageChange(selectedPage + 1)}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#5C1D2A] text-[#FFF8E7] disabled:opacity-40 hover:bg-[#4A1521] font-bold text-xs sm:text-sm transition-all shadow-xs active:scale-95"
              title="அடுத்த பக்கம்"
            >
              <span className="hidden sm:inline">அடுத்த பக்கம்</span>
              <span className="sm:hidden">அடுத்த</span>
              <ChevronRight size={18} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
