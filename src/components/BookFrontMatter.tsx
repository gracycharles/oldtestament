import React from 'react';
import { BookOpen, X, Church } from 'lucide-react';

interface BookFrontMatterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookFrontMatter: React.FC<BookFrontMatterProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF6EE] text-stone-900 w-full max-w-3xl rounded-2xl border-2 border-[#C59B27] shadow-2xl overflow-hidden relative my-auto">
        
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 p-2 rounded-full bg-[#5C1D2A]/10 hover:bg-[#5C1D2A]/20 text-[#3B111A] transition-colors"
          title="மூடு"
        >
          <X size={20} />
        </button>

        <div className="p-6 sm:p-10 space-y-8 max-h-[85vh] overflow-y-auto font-noto-serif">
          
          {/* Page 1: Published Book Cover Reconstruction */}
          <div className="text-center space-y-6 border-4 border-double border-[#7A2838] p-6 sm:p-10 rounded-xl bg-[#F3EDE0] shadow-inner">
            <div className="space-y-2">
              <p className="text-sm sm:text-base font-semibold text-[#5C1D2A] tracking-wider">
                வேதாகமத்தின் 66 புத்தகங்களின் வரிசையில்
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#3B111A] font-noto-serif my-2 tracking-tight">
                வேதாகமத்தின்
              </h1>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#5C1D2A] font-noto-serif">
                கேள்விகளும் பதில்களும் — பழைய ஏற்பாடு
              </h2>
            </div>

            {/* Book Graphic / Emblem Decorative Frame */}
            <div className="my-6 flex justify-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#5C1D2A]/10 border-2 border-[#C59B27] flex items-center justify-center text-[#5C1D2A] shadow-md">
                <BookOpen size={48} />
              </div>
            </div>

            {/* Author Information */}
            <div className="space-y-1">
              <p className="text-xs uppercase font-semibold text-[#7A2838] tracking-widest">
                ஆசிரியர்
              </p>
              <p className="text-lg sm:text-xl font-bold text-[#3B111A] font-noto-serif">
                சகோதரி. கிரேஸி சார்லஸ் முல்லர்
              </p>
            </div>

            {/* Publisher Information */}
            <div className="pt-4 border-t border-[#C59B27]/40 space-y-1 text-xs sm:text-sm text-[#5C1D2A]">
              <div className="flex items-center justify-center gap-1.5 font-bold text-[#3B111A]">
                <Church size={16} />
                <span>அப்போஸ்தல விசுவாச சபை</span>
              </div>
              <p>1, சர்ச் ரோடு, முகப்பேர், சென்னை - 37</p>
            </div>
          </div>

          {/* Page 2: வாழ்த்துரை (Greetings from Pastor) */}
          <div className="space-y-4 pt-4 border-t border-[#DDD1BE]">
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold text-[#3B111A] border-b-2 border-[#C59B27]/60 inline-block pb-1">
                வாழ்த்துரை
              </h3>
            </div>

            <div className="text-sm sm:text-base leading-relaxed text-stone-800 space-y-3 italic font-noto-serif max-w-xl mx-auto text-center">
              <p>
                ஆர்வலமுடன் ஆற்றலுடன்<br />
                அயராது அல்லும் பகலும்<br />
                தேவனின் வேதத்தை<br />
                பிரியமாய் தியானித்து<br />
                நிதானித்து பகுத்தறிந்து<br />
                எளிதாய் நாமெல்லாம்<br />
                புரிந்து வாழ்ந்திட
              </p>

              <p>
                கேள்வி பதில் வடிவில்<br />
                சிரத்தையுடன் தயாரித்து<br />
                வழங்கும் தேவ ஊழியர்<br />
                சகோதரி. கிரேஸி சார்லஸ்<br />
                அவர்களை மனதார<br />
                வாழ்த்தி பாராட்டுகிறேன்<br />
                இப்புத்தகம் பல்லாயிரம் பேர்களுக்கும்<br />
                ஆசீர்வாதமாய் இருக்க பிரார்த்திக்கிறேன்
              </p>

              <p className="font-bold text-[#3B111A] not-italic pt-2">
                தேவனுடைய கிருபை உங்களோடிருப்பதாக!
              </p>
            </div>

            <div className="text-right text-xs sm:text-sm pt-4 border-t border-[#E0D3BE] space-y-1">
              <p className="font-semibold text-stone-700">தேவனின் பணியில் உங்கள் ஊழியன்</p>
              <p className="font-bold text-[#3B111A] text-base">பாஸ்டர். G. தாமஸ் தேவானந்தன்</p>
              <p className="text-stone-600">ஸ்தாபகர், அப்போஸ்தல விசுவாச சபை</p>
            </div>
          </div>

        </div>

        {/* Footer Close Bar */}
        <div className="p-4 bg-[#EADCC9] border-t border-[#DDD1BE] text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#5C1D2A] hover:bg-[#4A1521] text-[#FFF8E7] font-bold rounded-xl text-sm transition-colors shadow-sm"
          >
            வாசிப்பைத் தொடங்கு
          </button>
        </div>

      </div>
    </div>
  );
};
