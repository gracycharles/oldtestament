import React from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { BibleBook } from '../types';
import { BookOpen, Hash, Layers, FileText, ChevronRight, Bookmark } from 'lucide-react';

interface IndexViewProps {
  onSelectBook: (bookId: number) => void;
  onSelectPage: (pageNumber: number) => void;
}

export const IndexView: React.FC<IndexViewProps> = ({ onSelectBook, onSelectPage }) => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto px-2 sm:px-4 py-4">
      {/* Editorial Title Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 text-amber-50 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-amber-700/50">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <BookOpen size={240} />
        </div>
        
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-700/50 border border-amber-500/30 text-amber-200 text-xs sm:text-sm font-medium">
            <span>பழைய ஏற்பாடு</span>
            <span>•</span>
            <span>39 புத்தகங்கள்</span>
            <span>•</span>
            <span>1143 கேள்விகள்</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold font-noto-serif tracking-tight text-amber-100">
            வேதாகமத்தின் கேள்விகளும் பதில்களும்
          </h1>
          <p className="text-amber-200/90 text-sm sm:text-base max-w-2xl leading-relaxed font-noto-sans">
            ஆதியாகமம் முதல் மலாக்கி வரை உள்ள 39 பழைய ஏற்பாட்டுப் புத்தகங்களின் கேள்விகளும் அவற்றின் தெளிவான வேத வசனப் பதில்களும் அடங்கிய முழுமையான டிஜிட்டல் புத்தகம்.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-amber-700/40">
          <div className="bg-amber-950/40 backdrop-blur rounded-xl p-3 border border-amber-800/40">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
              <BookOpen size={16} />
              <span>மொத்த புத்தகங்கள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-amber-100 mt-1">39</div>
          </div>

          <div className="bg-amber-950/40 backdrop-blur rounded-xl p-3 border border-amber-800/40">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
              <Hash size={16} />
              <span>மொத்த கேள்விகள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-amber-100 mt-1">1143</div>
          </div>

          <div className="bg-amber-950/40 backdrop-blur rounded-xl p-3 border border-amber-800/40">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
              <FileText size={16} />
              <span>மொத்த பக்கங்கள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-amber-100 mt-1">68</div>
          </div>

          <div className="bg-amber-950/40 backdrop-blur rounded-xl p-3 border border-amber-800/40">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
              <Layers size={16} />
              <span>வேதாகம பாகம்</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-noto-serif text-amber-100 mt-1">பழைய ஏற்பாடு</div>
          </div>
        </div>
      </div>

      {/* Index Header */}
      <div className="flex items-center justify-between border-b border-amber-200/80 pb-3 pt-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-amber-950 font-noto-serif">
            பொருளடக்கம் (Catalog of Books)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            புத்தகத்தின் பெயர் அல்லது பக்கத்தை கிளிக் செய்து நேரடியாக வாசிக்கத் தொடங்கலாம்
          </p>
        </div>
      </div>

      {/* Books Table / Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-200/70 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-amber-100/60 text-amber-950 text-xs sm:text-sm font-semibold border-b border-amber-200 font-noto-serif">
                <th className="py-3.5 px-4 w-12 text-center">#</th>
                <th className="py-3.5 px-4">புத்தகத்தின் பெயர் (Tamil Name)</th>
                <th className="py-3.5 px-4 hidden sm:table-cell">ஆங்கிலப் பெயர் (English)</th>
                <th className="py-3.5 px-4 text-center">அதிகாரங்கள்</th>
                <th className="py-3.5 px-4 text-center">கேள்விகள்</th>
                <th className="py-3.5 px-4 text-center">QA ID எல்லை</th>
                <th className="py-3.5 px-4 text-center">பக்கம்</th>
                <th className="py-3.5 px-4 text-right">வாசி</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100/80 text-sm">
              {BIBLE_39_BOOKS.map((book: BibleBook) => (
                <tr
                  key={book.id}
                  onClick={() => onSelectBook(book.id)}
                  className="hover:bg-amber-50/80 transition-colors cursor-pointer group"
                >
                  <td className="py-3 px-4 text-center font-medium text-amber-800 text-xs">
                    {book.id}
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 group-hover:text-amber-900 font-noto-sans text-base">
                      {book.tamilName}
                    </div>
                    <div className="text-xs text-slate-500 sm:hidden">
                      {book.englishName} • {book.chapters} அதிகாரங்கள்
                    </div>
                  </td>

                  <td className="py-3 px-4 text-slate-600 hidden sm:table-cell text-sm">
                    {book.englishName}
                  </td>

                  <td className="py-3 px-4 text-center text-slate-700 font-medium">
                    {book.chapters}
                  </td>

                  <td className="py-3 px-4 text-center font-semibold text-amber-900">
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                      {book.questionCount}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center text-xs font-mono text-slate-600">
                    Q{book.startQAId} – Q{book.endQAId}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPage(book.startPage);
                      }}
                      className="px-2.5 py-1 rounded bg-amber-100/80 hover:bg-amber-200 text-amber-900 text-xs font-medium transition-colors border border-amber-300/60"
                      title="பக்கத்திற்குச் செல்"
                    >
                      பக்கம் {book.startPage} - {book.endPage}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 group-hover:text-amber-950 group-hover:translate-x-0.5 transition-transform">
                      <span>திற</span>
                      <ChevronRight size={14} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
