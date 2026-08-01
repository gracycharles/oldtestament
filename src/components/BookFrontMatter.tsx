import React from 'react';
import { BookOpen, X, HeartHandshake, Church, Award } from 'lucide-react';

interface BookFrontMatterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookFrontMatter: React.FC<BookFrontMatterProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FBF9F5] text-slate-900 w-full max-w-3xl rounded-2xl border border-amber-300/80 shadow-2xl overflow-hidden relative my-auto">
        
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 p-2 rounded-full bg-amber-900/10 hover:bg-amber-900/20 text-amber-950 transition-colors"
          title="மூடு"
        >
          <X size={20} />
        </button>

        <div className="p-6 sm:p-10 space-y-8 max-h-[85vh] overflow-y-auto font-noto-serif">
          
          {/* Page 1: Published Book Cover Reconstruction */}
          <div className="text-center space-y-6 border-4 border-double border-amber-900/80 p-6 sm:p-10 rounded-xl bg-[#FAF6EE] shadow-inner">
            <div className="space-y-2">
              <p className="text-sm sm:text-base font-semibold text-amber-900 tracking-wider">
                வேதாகமத்தின் 66 புத்தகங்களின் வரிசையில்
              </p>
              <h1 className="text-4xl sm:text-6xl font-extrabold text-amber-950 font-noto-serif my-2 tracking-tight">
                2000
              </h1>
              <h2 className="text-2xl sm:text-3xl font-bold text-amber-900 font-noto-serif">
                கேள்விகளும் பதில்களும்
              </h2>
            </div>

            {/* Book Graphic / Emblem Decorative Frame */}
            <div className="my-6 flex justify-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-amber-900/10 border-2 border-amber-900/40 flex items-center justify-center text-amber-900 shadow-md">
                <BookOpen size={48} />
              </div>
            </div>

            {/* Author Information */}
            <div className="space-y-1">
              <p className="text-xs uppercase font-semibold text-amber-800 tracking-widest">
                ஆசிரியர்
              </p>
              <p className="text-lg sm:text-xl font-bold text-amber-950 font-noto-serif">
                சகோதரி. கிரேஸி சார்லஸ் முல்லர்
              </p>
            </div>

            {/* Publisher Information */}
            <div className="pt-4 border-t border-amber-900/30 space-y-1 text-xs sm:text-sm text-amber-900">
              <div className="flex items-center justify-center gap-1.5 font-bold text-amber-950">
                <Church size={16} />
                <span>அப்போஸ்தல விசுவாச சபை</span>
              </div>
              <p>1, சர்ச் ரோடு, முகப்பேர், சென்னை - 37</p>
              <p className="text-xs font-semibold text-amber-800 pt-1">Rs. 150/-</p>
            </div>
          </div>

          {/* Page 2: வாழ்த்துரை (Greetings from Pastor) */}
          <div className="space-y-4 pt-4 border-t border-amber-300">
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold text-amber-950 border-b-2 border-amber-900/40 inline-block pb-1">
                வாழ்த்துரை
              </h3>
            </div>

            <div className="text-sm sm:text-base leading-relaxed text-slate-800 space-y-3 italic font-noto-serif max-w-xl mx-auto text-center">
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

              <p className="font-bold text-amber-950 not-italic pt-2">
                தேவனுடைய கிருபை உங்களோடிருப்பதாக!
              </p>
            </div>

            <div className="text-right text-xs sm:text-sm pt-4 border-t border-amber-200 space-y-1">
              <p className="font-semibold text-slate-700">தேவனின் பணியில் உங்கள் ஊழியன்</p>
              <p className="font-bold text-amber-950 text-base">பாஸ்டர். G. தாமஸ் தேவானந்தன்</p>
              <p className="text-slate-600">ஸ்தாபகர், அப்போஸ்தல விசுவாச சபை</p>
            </div>
          </div>

        </div>

        {/* Footer Close Bar */}
        <div className="p-4 bg-amber-100/80 border-t border-amber-300 text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-amber-900 hover:bg-amber-950 text-amber-50 font-bold rounded-xl text-sm transition-colors"
          >
            வாசிப்பைத் தொடங்கு
          </button>
        </div>

      </div>
    </div>
  );
};
