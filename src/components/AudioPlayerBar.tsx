import React, { useState, useEffect, useRef } from 'react';
import { QAItem } from '../types';
import {
  formatQAForTamilSpeech,
  getTamilAudioUrls,
  getFallbackTamilAudioUrls
} from '../utils/tamilSpeech';
import {
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Volume2,
  Repeat,
  X,
  BookOpen
} from 'lucide-react';

interface AudioPlayerBarProps {
  currentQA: QAItem | null;
  allQAs: QAItem[];
  isPlaying: boolean;
  onPlayStateChange: (isPlaying: boolean) => void;
  onSelectQA: (qa: QAItem) => void;
  currentlyPlayingQAId: number | null;
  setCurrentlyPlayingQAId: (id: number | null) => void;
  selectedBookId?: number;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentQA,
  allQAs,
  isPlaying,
  onPlayStateChange,
  onSelectQA,
  currentlyPlayingQAId,
  setCurrentlyPlayingQAId,
  selectedBookId
}) => {
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true);
  const [readBookAlone, setReadBookAlone] = useState<boolean>(false); // Read a single book alone
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  // Refs for tracking mutable values across callbacks without stale closure bugs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioChunksRef = useRef<string[]>([]);
  const currentChunkIndexRef = useRef<number>(0);

  const currentQARef = useRef<QAItem | null>(currentQA);
  const allQAsRef = useRef<QAItem[]>(allQAs);
  const autoPlayNextRef = useRef<boolean>(autoPlayNext);
  const readBookAloneRef = useRef<boolean>(readBookAlone);
  const playbackRateRef = useRef<number>(playbackRate);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const lastPlayedIdRef = useRef<number | null>(null);

  // Synchronize state into refs
  useEffect(() => { currentQARef.current = currentQA; }, [currentQA]);
  useEffect(() => { allQAsRef.current = allQAs; }, [allQAs]);
  useEffect(() => { autoPlayNextRef.current = autoPlayNext; }, [autoPlayNext]);
  useEffect(() => { readBookAloneRef.current = readBookAlone; }, [readBookAlone]);
  useEffect(() => { playbackRateRef.current = playbackRate; }, [playbackRate]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // Helper to determine next QA based on Read a Book Alone mode
  const getNextQA = (activeQA: QAItem | null): QAItem | null => {
    if (!activeQA) return null;
    const allList = allQAsRef.current;
    if (readBookAloneRef.current && activeQA.bookId) {
      const bookList = allList.filter(q => q.bookId === activeQA.bookId);
      const idx = bookList.findIndex(q => q.id === activeQA.id);
      if (idx !== -1 && idx < bookList.length - 1) {
        return bookList[idx + 1];
      }
      return null; // Reached end of single book
    } else {
      const idx = allList.findIndex(q => q.id === activeQA.id);
      if (idx !== -1 && idx < allList.length - 1) {
        return allList[idx + 1];
      }
      return null;
    }
  };

  const getPrevQA = (activeQA: QAItem | null): QAItem | null => {
    if (!activeQA) return null;
    const allList = allQAsRef.current;
    if (readBookAloneRef.current && activeQA.bookId) {
      const bookList = allList.filter(q => q.bookId === activeQA.bookId);
      const idx = bookList.findIndex(q => q.id === activeQA.id);
      if (idx > 0) {
        return bookList[idx - 1];
      }
      return null;
    } else {
      const idx = allList.findIndex(q => q.id === activeQA.id);
      if (idx > 0) {
        return allList[idx - 1];
      }
      return null;
    }
  };

  // Helper to check if running on static deployment (e.g. GitHub Pages without /api/tts backend)
  const isStaticHost = typeof window !== 'undefined' && (
    window.location.hostname.includes('github.io') ||
    (!window.location.hostname.includes('localhost') && !window.location.hostname.includes('run.app'))
  );

  // Load voices for Web Speech API on mount and clear lingering speech queue
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Update playback rate on active HTML5 audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Initialize HTML5 Audio element on mount
  useEffect(() => {
    const audio = new Audio();
    audio.setAttribute('referrerpolicy', 'no-referrer');
    audioRef.current = audio;

    audio.onended = () => {
      handleChunkEnded();
    };

    audio.onerror = () => {
      if (!isPlayingRef.current) return;
      console.warn("Audio element playback error, checking fallbacks...");
      const activeQA = currentQARef.current;
      if (!activeQA) {
        onPlayStateChange(false);
        setCurrentlyPlayingQAId(null);
        lastPlayedIdRef.current = null;
        return;
      }
      if (!isStaticHost && audioChunksRef.current.length > 0 && audioChunksRef.current[0].startsWith('/api/')) {
        const spokenText = formatQAForTamilSpeech(activeQA);
        const fallbackUrls = getFallbackTamilAudioUrls(spokenText);
        audioChunksRef.current = fallbackUrls;
        currentChunkIndexRef.current = 0;
        audio.setAttribute('referrerpolicy', 'no-referrer');
        audio.src = fallbackUrls[0];
        audio.playbackRate = playbackRateRef.current;
        audio.play().catch(() => playWithWebSpeech(activeQA));
        return;
      }
      playWithWebSpeech(activeQA);
    };

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Handle when one audio chunk ends
  const handleChunkEnded = () => {
    const nextIdx = currentChunkIndexRef.current + 1;
    if (nextIdx < audioChunksRef.current.length) {
      currentChunkIndexRef.current = nextIdx;
      if (audioRef.current) {
        audioRef.current.setAttribute('referrerpolicy', 'no-referrer');
        audioRef.current.src = audioChunksRef.current[nextIdx];
        audioRef.current.playbackRate = playbackRateRef.current;
        audioRef.current.play().catch(() => {
          if (currentQARef.current) playWithWebSpeech(currentQARef.current);
        });
      }
    } else {
      // Question audio completed!
      const activeQA = currentQARef.current;

      if (autoPlayNextRef.current && activeQA) {
        const nextQA = getNextQA(activeQA);
        if (nextQA) {
          onSelectQA(nextQA); // triggers state change & auto-page jump
        } else {
          onPlayStateChange(false);
          setCurrentlyPlayingQAId(null);
          lastPlayedIdRef.current = null;
        }
      } else {
        onPlayStateChange(false);
        setCurrentlyPlayingQAId(null);
        lastPlayedIdRef.current = null;
      }
    }
  };

  // Play given Q&A using Google Audio TTS or Web Speech API
  const playQA = (qa: QAItem) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const spokenText = formatQAForTamilSpeech(qa);
    lastPlayedIdRef.current = qa.id;

    // Use Google Translate TTS fallback URLs directly for static hosts (GitHub Pages)
    const primaryUrls = isStaticHost
      ? getFallbackTamilAudioUrls(spokenText)
      : getTamilAudioUrls(spokenText);

    audioChunksRef.current = primaryUrls;
    currentChunkIndexRef.current = 0;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.setAttribute('referrerpolicy', 'no-referrer');
      audioRef.current.src = primaryUrls[0];
      audioRef.current.playbackRate = playbackRateRef.current;

      audioRef.current.play()
        .then(() => {
          onPlayStateChange(true);
          setCurrentlyPlayingQAId(qa.id);
        })
        .catch((err) => {
          console.warn("Primary audio play rejected, trying Web Speech API:", err);
          if (!isStaticHost) {
            const fallbackUrls = getFallbackTamilAudioUrls(spokenText);
            audioChunksRef.current = fallbackUrls;
            currentChunkIndexRef.current = 0;
            if (audioRef.current) {
              audioRef.current.setAttribute('referrerpolicy', 'no-referrer');
              audioRef.current.src = fallbackUrls[0];
              audioRef.current.playbackRate = playbackRateRef.current;
              audioRef.current.play()
                .then(() => {
                  onPlayStateChange(true);
                  setCurrentlyPlayingQAId(qa.id);
                })
                .catch(() => playWithWebSpeech(qa));
              return;
            }
          }
          playWithWebSpeech(qa);
        });
    } else {
      playWithWebSpeech(qa);
    }
  };

  // Web Speech API fallback for static environments
  const playWithWebSpeech = (qa: QAItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const spokenText = formatQAForTamilSpeech(qa);

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'ta-IN';
    utterance.rate = playbackRateRef.current;

    const voices = window.speechSynthesis.getVoices();
    const taVoice = voices.find(
      v => v.lang.startsWith('ta') || v.lang.includes('ta-IN') || v.name.toLowerCase().includes('tamil')
    );
    if (taVoice) utterance.voice = taVoice;

    lastPlayedIdRef.current = qa.id;

    utterance.onstart = () => {
      onPlayStateChange(true);
      setCurrentlyPlayingQAId(qa.id);
    };

    utterance.onerror = (e) => {
      console.warn("SpeechSynthesis error:", e);
      onPlayStateChange(false);
      setCurrentlyPlayingQAId(null);
      lastPlayedIdRef.current = null;
    };

    utterance.onend = () => {
      if (autoPlayNextRef.current && isPlayingRef.current) {
        const activeQA = currentQARef.current || qa;
        const nextQA = getNextQA(activeQA);
        if (nextQA) {
          onSelectQA(nextQA);
        } else {
          onPlayStateChange(false);
          setCurrentlyPlayingQAId(null);
          lastPlayedIdRef.current = null;
        }
      } else {
        onPlayStateChange(false);
        setCurrentlyPlayingQAId(null);
        lastPlayedIdRef.current = null;
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // React when isPlaying is true and currentQA changes OR when play button clicked
  useEffect(() => {
    if (isPlaying && currentQA) {
      if (lastPlayedIdRef.current !== currentQA.id) {
        playQA(currentQA);
      } else if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().catch(console.warn);
      }
    } else if (!isPlaying) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [isPlaying, currentQA?.id]);

  // Toggle play / pause
  const handleTogglePlay = () => {
    let targetQA = currentQA;

    // If no QA selected, or if readBookAlone is active and currentQA doesn't match selectedBookId
    if (!targetQA || (readBookAlone && selectedBookId && targetQA.bookId !== selectedBookId)) {
      if (selectedBookId) {
        targetQA = allQAs.find(q => q.bookId === selectedBookId) || allQAs[0];
      } else {
        targetQA = allQAs[0];
      }
      onSelectQA(targetQA);
    }

    if (isPlaying) {
      onPlayStateChange(false);
    } else {
      onPlayStateChange(true);
      if (targetQA) {
        playQA(targetQA);
      }
    }
  };

  // Stop playback completely
  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    lastPlayedIdRef.current = null;
    onPlayStateChange(false);
    setCurrentlyPlayingQAId(null);
  };

  // Play Next Q&A
  const handleNext = () => {
    if (!currentQA) return;
    const nextQA = getNextQA(currentQA);
    if (nextQA) onSelectQA(nextQA);
  };

  // Play Previous Q&A
  const handlePrevious = () => {
    if (!currentQA) return;
    const prevQA = getPrevQA(currentQA);
    if (prevQA) onSelectQA(prevQA);
  };

  // Cycle speed function
  const handleCycleSpeed = () => {
    const rates = [1.0, 1.25, 1.5, 0.75];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    setPlaybackRate(rates[nextIdx]);
  };

  if (isMinimized) {
    return (
      <div className="no-print fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="p-2.5 bg-[#4A1521] hover:bg-[#5C1D2A] text-[#FFF8E7] rounded-full shadow-2xl border border-[#7A2838] flex items-center gap-2 font-bold text-xs backdrop-blur-md transition-transform active:scale-95"
          title="ஆடியோ பிளேயரைத் திற"
        >
          <Volume2 size={18} className={isPlaying ? 'animate-pulse text-[#E8C88B]' : 'text-[#E8C88B]/80'} />
          {currentlyPlayingQAId && (
            <span className="bg-[#2D0A12] px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold text-[#E8C88B]">
              #{currentlyPlayingQAId}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[95vw]">
      {/* Icon-Based Classic Book Floating Pill Bar */}
      <div className="bg-[#3B111A]/95 backdrop-blur-md text-[#FFF8E7] rounded-full border border-[#8C2C40] shadow-2xl px-2.5 sm:px-3.5 py-1.5 flex items-center gap-1 sm:gap-2 select-none">

        {/* Audio Pulse Icon & QA Number Badge */}
        <div className="flex items-center gap-1 pr-1 border-r border-[#6E2232]">
          <Volume2
            size={16}
            className={`shrink-0 ${
              isPlaying ? 'animate-pulse text-[#E8C88B]' : 'text-[#E8C88B]/70'
            }`}
          />
          {currentlyPlayingQAId ? (
            <span className="px-1.5 py-0.5 rounded-full bg-[#2D0A12] text-[#E8C88B] border border-[#8C2C40] text-[11px] font-bold font-mono">
              #{currentlyPlayingQAId}
            </span>
          ) : (
            <span className="text-[11px] text-[#E8C88B]/80 font-mono font-medium hidden sm:inline">
              ஆடியோ
            </span>
          )}
        </div>

        {/* Transport Icon Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          {/* Previous Question */}
          <button
            onClick={handlePrevious}
            disabled={!currentQA || !getPrevQA(currentQA)}
            className="p-1.5 rounded-full text-[#F7E7CE] hover:bg-[#5C1D2A] disabled:opacity-30 transition-colors"
            title="முந்தைய கேள்வி"
          >
            <SkipBack size={16} />
          </button>

          {/* Play / Pause Main Button */}
          <button
            onClick={handleTogglePlay}
            disabled={!currentQA}
            className="p-2 rounded-full bg-[#E8C88B] hover:bg-[#F0D6A3] text-[#3B111A] font-bold shadow-md transition-transform active:scale-90 disabled:opacity-50"
            title={isPlaying ? "நிறுத்து" : "கூகுள் தமிழ் குரலில் கேள்"}
          >
            {isPlaying ? (
              <Pause size={17} className="fill-[#3B111A]" />
            ) : (
              <Play size={17} className="fill-[#3B111A] ml-0.5" />
            )}
          </button>

          {/* Stop Button */}
          <button
            onClick={handleStop}
            disabled={!isPlaying && !currentlyPlayingQAId}
            className="p-1.5 rounded-full text-[#F7E7CE] hover:bg-[#5C1D2A] disabled:opacity-30 transition-colors"
            title="நிறுத்து"
          >
            <Square size={14} />
          </button>

          {/* Next Question */}
          <button
            onClick={handleNext}
            disabled={!currentQA || !getNextQA(currentQA)}
            className="p-1.5 rounded-full text-[#F7E7CE] hover:bg-[#5C1D2A] disabled:opacity-30 transition-colors"
            title="அடுத்த கேள்வி"
          >
            <SkipForward size={16} />
          </button>
        </div>

        {/* Mode, Speed & Repeat Toggles */}
        <div className="flex items-center gap-1 pl-1 border-l border-[#6E2232]">
          {/* Read a Book Alone Mode Toggle Pill */}
          <button
            onClick={() => setReadBookAlone(!readBookAlone)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              readBookAlone
                ? 'bg-[#E8C88B] text-[#3B111A] shadow-xs ring-1 ring-[#E8C88B]'
                : 'bg-[#2D0A12] text-[#E8C88B]/80 hover:text-[#FFF8E7] border border-[#7A2838]'
            }`}
            title={
              readBookAlone
                ? 'ஒரு புத்தகத்தின் கேள்விகள் மட்டும் (Read Book Alone Mode)'
                : 'முழு வேதத்தின் கேள்விகள் (Continuous All Books Mode)'
            }
          >
            <BookOpen size={14} className="shrink-0" />
            <span className="text-[11px] whitespace-nowrap">
              {readBookAlone ? 'புத்தகம் மட்டும்' : 'முழு வேதாகமம்'}
            </span>
          </button>

          {/* Speed Toggle Pill */}
          <button
            onClick={handleCycleSpeed}
            className="px-1.5 py-0.5 rounded-md bg-[#2D0A12] hover:bg-[#5C1D2A] border border-[#7A2838] text-[11px] font-mono font-bold text-[#E8C88B] transition-colors"
            title="வாசிப்பு வேகம்"
          >
            {playbackRate}x
          </button>

          {/* Auto-Play Repeat Toggle */}
          <button
            onClick={() => setAutoPlayNext(!autoPlayNext)}
            className={`p-1.5 rounded-full transition-colors ${
              autoPlayNext
                ? 'bg-[#6E2232] text-[#FFF8E7] border border-[#963045]'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title={autoPlayNext ? "தொடர் வாசிப்பு ஆன்" : "தொடர் வாசிப்பு ஆஃப்"}
          >
            <Repeat size={15} />
          </button>

          {/* Minimize / Dismiss Button */}
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1 rounded-full text-[#E8C88B]/70 hover:text-[#FFF8E7] transition-colors ml-0.5"
            title="மறை"
          >
            <X size={15} />
          </button>
        </div>

      </div>
    </div>
  );
};
