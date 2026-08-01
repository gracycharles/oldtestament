import React, { useState } from 'react';
import { BIBLE_39_BOOKS } from '../data/bibleBooks';
import { ALL_QA_ITEMS, getQAByBookId } from '../data/qaData';
import { QAItem, BibleBook } from '../types';
import { Printer, Download, BookOpen, Check, FileText } from 'lucide-react';

export const PrintView: React.FC = () => {
  const [selectedPrintScope, setSelectedPrintScope] = useState<'all' | number>('all');

  const handlePrint = () => {
    window.print();
  };

  const getBooksToPrint = (): BibleBook[] => {
    if (selectedPrintScope === 'all') {
      return BIBLE_39_BOOKS;
    }
    return BIBLE_39_BOOKS.filter(b => b.id === selectedPrintScope);
  };

  const booksToPrint = getBooksToPrint();

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Control Panel (Hidden during media print) */}
      <div className="no-print bg-white rounded-2xl p-6 border border-amber-200/80 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-100 pb-4">
          <div>
            <h2 className="text-xl font-bold font-noto-serif text-amber-950 flex items-center gap-2">
              <Printer className="text-amber-800" size={22} />
              <span>அச்சிடுதல் & PDF உருவாக்கம் (Print & Save as PDF)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              A4 புத்தக வடிவத்தில் அச்சிட அல்லது PDF ஆக சேமிக்க இதைப் பயன்படுத்தவும்.
            </p>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-2.5 bg-amber-900 hover:bg-amber-950 text-amber-50 font-bold rounded-xl shadow-md transition-all text-sm"
          >
            <Printer size={18} />
            <span>அச்சிடு / PDF சேமி (Print / Save as PDF)</span>
          </button>
        </div>

        {/* Scope Selector */}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold text-slate-700 font-noto-serif">அச்சிட வேண்டிய பகுதி:</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedPrintScope('all')}
              className={`px-3 py-1.5 rounded-xl font-semibold border text-xs sm:text-sm transition-colors ${
                selectedPrintScope === 'all'
                  ? 'bg-amber-900 text-amber-50 border-amber-950 shadow-sm'
                  : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
              }`}
            >
              முழு பழைய ஏற்பாடு (39 புத்தகங்கள் - 1143 Q&A)
            </button>

            <select
              value={selectedPrintScope === 'all' ? '' : selectedPrintScope}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'all' || val === '') {
                  setSelectedPrintScope('all');
                } else {
                  setSelectedPrintScope(Number(val));
                }
              }}
              className="px-3 py-1.5 rounded-xl font-medium border border-amber-300 bg-white text-slate-900 text-xs sm:text-sm focus:outline-none"
            >
              <option value="all">குறிப்பிட்ட புத்தகத்தைத் தேர்ந்தெடு...</option>
              {BIBLE_39_BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id}. {b.tamilName} ({b.questionCount} கேள்விகள்)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Printable Preview Document Sheet */}
      <div className="print-container bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-lg text-slate-900 font-noto-serif">
        
        {/* Cover Document Title for Print Header */}
        <div className="text-center py-6 border-b-2 border-stone-900 mb-8 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#3B111A] font-noto-serif">
            வேதாகமத்தின் கேள்விகளும் பதில்களும்
          </h1>
          <h2 className="text-lg font-bold text-[#5C1D2A] font-noto-serif">
            பழைய ஏற்பாடு — 39 புத்தகங்கள் (1000+ Q&A)
          </h2>
          <p className="text-xs text-stone-600 font-sans">
            அப்போஸ்தல விசுவாச சபை • சென்னை - 37
          </p>
        </div>

        {/* Books Content Stream */}
        <div className="space-y-10">
          {booksToPrint.map((book: BibleBook) => {
            const bookQAs = getQAByBookId(book.id);
            return (
              <div key={book.id} className="print-page-break space-y-4 pt-2">
                
                {/* Book Title Header */}
                <div className="border-b-2 border-slate-800 pb-2 flex items-center justify-between">
                  <h3 className="text-xl font-bold font-noto-serif text-slate-900">
                    {book.id}. {book.tamilName}
                  </h3>
                  <span className="text-xs font-semibold font-sans text-slate-600">
                    {book.englishName} ({book.chapters} அதிகாரங்கள் • {book.questionCount} கேள்விகள்)
                  </span>
                </div>

                {/* Printable QA Table */}
                <table className="w-full text-left border-collapse border border-slate-300 text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300 font-bold font-noto-serif">
                      <th className="py-2 px-3 border-r border-slate-300 w-12 text-center">#</th>
                      <th className="py-2 px-3 border-r border-slate-300 w-7/12">கேள்விகள்</th>
                      <th className="py-2 px-3 w-5/12">வேத வசனம் & பதில்</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {bookQAs.map((qa: QAItem) => (
                      <tr key={qa.id} className="print-avoid-break hover:bg-slate-50">
                        <td className="py-2 px-3 border-r border-slate-300 text-center font-bold font-mono">
                          {qa.id}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-300 font-medium">
                          {qa.question}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-900">
                          {qa.answer}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            );
          })}
        </div>

        {/* Footer for Print Page */}
        <div className="mt-12 pt-4 border-t border-stone-300 text-center text-xs text-stone-600 font-sans">
          வேதாகமத்தின் கேள்விகளும் பதில்களும் • பழைய ஏற்பாடு (1000+ Q&A) • அச்சிடப்பட்ட டிஜிட்டல் வடிவம்
        </div>

      </div>
    </div>
  );
};
