import React from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { BibleBook } from '../types';
import { BookOpen, Hash, Layers, FileText, ChevronRight } from 'lucide-react';

interface IndexViewProps {
  onSelectBook: (bookId: number) => void;
  onSelectPage: (pageNumber: number) => void;
}

export const IndexView: React.FC<IndexViewProps> = ({ onSelectBook, onSelectPage }) => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto px-2 sm:px-4 py-4">
      {/* Editorial Title Banner - Classic Printed Leather & Gold Foil */}
      <div className="bg-gradient-to-br from-[#4A1521] via-[#5C1D2A] to-[#3B111A] text-[#FFF8E7] rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden border-2 border-[#8C2C40]">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <BookOpen size={240} />
        </div>
        
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B111A]/80 border border-[#C59B27]/40 text-[#E8C88B] text-xs sm:text-sm font-medium">
            <span>பழைய ஏற்பாடு</span>
            <span>•</span>
            <span>39 புத்தகங்கள்</span>
            <span>•</span>
            <span>1000+ Q&A</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold font-noto-serif tracking-tight text-[#FFF8E7]">
            வேதாகமத்தின் கேள்விகளும் பதில்களும்
          </h1>
          <p className="text-[#F7E7CE]/90 text-sm sm:text-base max-w-2xl leading-relaxed font-noto-sans">
            ஆதியாகமம் முதல் மலாக்கி வரை உள்ள 39 பழைய ஏற்பாட்டுப் புத்தகங்களின் கேள்விகளும் அவற்றின் தெளிவான வேத வசனப் பதில்களும் அடங்கிய முழுமையான டிஜிட்டல் புத்தகம்.
          </p>
        </div>

        {/* Stats Grid - Gold Frame Leather Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#8C2C40]/60">
          <div className="bg-[#2D0A12]/60 backdrop-blur-md rounded-xl p-3 border border-[#C59B27]/30">
            <div className="flex items-center gap-2 text-[#E8C88B] text-xs font-medium">
              <BookOpen size={16} />
              <span>மொத்த புத்தகங்கள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-[#FFF8E7] mt-1">39</div>
          </div>

          <div className="bg-[#2D0A12]/60 backdrop-blur-md rounded-xl p-3 border border-[#C59B27]/30">
            <div className="flex items-center gap-2 text-[#E8C88B] text-xs font-medium">
              <Hash size={16} />
              <span>மொத்த கேள்விகள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-[#FFF8E7] mt-1">1000+</div>
          </div>

          <div className="bg-[#2D0A12]/60 backdrop-blur-md rounded-xl p-3 border border-[#C59B27]/30">
            <div className="flex items-center gap-2 text-[#E8C88B] text-xs font-medium">
              <FileText size={16} />
              <span>மொத்த பக்கங்கள்</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-noto-serif text-[#FFF8E7] mt-1">68</div>
          </div>

          <div className="bg-[#2D0A12]/60 backdrop-blur-md rounded-xl p-3 border border-[#C59B27]/30">
            <div className="flex items-center gap-2 text-[#E8C88B] text-xs font-medium">
              <Layers size={16} />
              <span>வேதாகம பாகம்</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-noto-serif text-[#FFF8E7] mt-1">பழைய ஏற்பாடு</div>
          </div>
        </div>
      </div>

      {/* Index Header */}
      <div className="flex items-center justify-between border-b border-[#E0D5C1] dark:border-stone-700 pb-3 pt-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-noto-serif">
            பொருளடக்கம் (Catalog of Books)
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            புத்தகத்தின் பெயர் அல்லது பக்கத்தை கிளிக் செய்து நேரடியாக வாசிக்கத் தொடங்கலாம்
          </p>
        </div>
      </div>

      {/* Books Table / Grid - Warm Parchment Paper Palette */}
      <div className="bg-[#FDFBF7] dark:bg-stone-800 rounded-2xl shadow-xs border border-[#E8DEC8] dark:border-stone-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3EDE0] dark:bg-stone-700/80 text-stone-800 dark:text-stone-100 text-xs sm:text-sm font-semibold border-b border-[#E0D5C1] dark:border-stone-600 font-noto-serif">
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
            <tbody className="divide-y divide-[#EFE7D8] dark:divide-stone-700 text-sm">
              {BIBLE_39_BOOKS.map((book: BibleBook) => (
                <tr
                  key={book.id}
                  onClick={() => onSelectBook(book.id)}
                  className="hover:bg-[#F5EFE3] dark:hover:bg-stone-700/50 transition-colors cursor-pointer group"
                >
                  <td className="py-3 px-4 text-center font-bold text-[#8C2C40] dark:text-[#E8C88B] text-xs font-mono">
                    {book.id}
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#6E2232] dark:group-hover:text-[#E8C88B] font-noto-serif text-base">
                      {book.tamilName}
                    </div>
                    <div className="text-xs text-stone-500 sm:hidden">
                      {book.englishName} • {book.chapters} அதிகாரங்கள்
                    </div>
                  </td>

                  <td className="py-3 px-4 text-stone-600 dark:text-stone-300 hidden sm:table-cell text-sm">
                    {book.englishName}
                  </td>

                  <td className="py-3 px-4 text-center text-stone-700 dark:text-stone-300 font-medium">
                    {book.chapters}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3EDE0] dark:bg-stone-900 text-[#5C1D2A] dark:text-[#E8C88B] text-xs font-semibold border border-[#E0D5C1] dark:border-stone-700">
                      {book.questionCount}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center text-xs font-mono text-stone-500 dark:text-stone-400">
                    Q{book.startQAId} – Q{book.endQAId}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPage(book.startPage);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#F5EFE6] hover:bg-[#EBDCCA] dark:bg-stone-700 dark:hover:bg-stone-600 text-[#4A1521] dark:text-[#F7E7CE] text-xs font-medium transition-colors border border-[#DDD1BE] dark:border-stone-600"
                      title="பக்கத்திற்குச் செல்"
                    >
                      பக்கம் {book.startPage} - {book.endPage}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C2C40] dark:text-[#E8C88B] group-hover:translate-x-0.5 transition-transform">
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
