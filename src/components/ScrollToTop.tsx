import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 250) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="மேலே செல்லவும்"
      title="மேலே செல்லவும் (Go to Top)"
      className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 p-3 sm:p-3.5 bg-amber-900 hover:bg-amber-950 text-amber-50 rounded-full shadow-2xl border-2 border-amber-600/80 transition-all transform hover:scale-110 active:scale-95 group focus:outline-none focus:ring-2 focus:ring-amber-500"
    >
      <ArrowUp size={20} className="group-hover:-translate-y-0.5 transition-transform" />
    </button>
  );
};
