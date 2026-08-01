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
  Settings2,
  ChevronDown,
  Repeat,
  Sparkles,
  X,
  Radio
} from 'lucide-react';

interface AudioPlayerBarProps {
  currentQA: QAItem | null;
  allQAs: QAItem[];
  isPlaying: boolean;
  onPlayStateChange: (isPlaying: boolean) => void;
  onSelectQA: (qa: QAItem) => void;
  currentlyPlayingQAId: number | null;
  setCurrentlyPlayingQAId: (id: number | null) => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentQA,
  allQAs,
  isPlaying,
  onPlayStateChange,
  onSelectQA,
  currentlyPlayingQAId,
  setCurrentlyPlayingQAId
}) => {
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [audioSourceMode, setAudioSourceMode] = useState<'google' | 'web-speech'>('google');

  // Ref for the HTML5 Audio element
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioChunksRef = useRef<string[]>([]);
  const currentChunkIndexRef = useRef<number>(0);
  const activeQAIdRef = useRef<number | null>(null);

  // Initialize HTML5 Audio element on mount
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    audio.onended = () => {
      handleChunkEnded();
    };

    audio.onerror = () => {
      console.warn("Server TTS audio error, attempting fallback URL...");
      // Try fallback direct Google Translate TTS URL
      if (currentQA && audioChunksRef.current.length > 0) {
        const fallbackUrls = getFallbackTamilAudioUrls(formatQAForTamilSpeech(currentQA));
        const idx = currentChunkIndexRef.current;
        if (fallbackUrls[idx] && audio.src !== fallbackUrls[idx]) {
          audio.src = fallbackUrls[idx];
          audio.playbackRate = playbackRate;
          audio.play().catch(err => {
            console.warn("Fallback HTML5 play failed:", err);
            // Switch to Web Speech API fallback if audio autoplay fails
            playWithWebSpeech(currentQA);
          });
          return;
        }
      }
      onPlayStateChange(false);
      setCurrentlyPlayingQAId(null);
    };

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update playback rate on active audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle when one audio chunk ends
  const handleChunkEnded = () => {
    const nextIdx = currentChunkIndexRef.current + 1;
    if (nextIdx < audioChunksRef.current.length) {
      currentChunkIndexRef.current = nextIdx;
      if (audioRef.current) {
        audioRef.current.src = audioChunksRef.current[nextIdx];
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play().catch(console.warn);
      }
    } else {
      // Question audio completed!
      onPlayStateChange(false);

      if (autoPlayNext && currentQA) {
        const currentIndex = allQAs.findIndex(q => q.id === currentQA.id);
        if (currentIndex !== -1 && currentIndex < allQAs.length - 1) {
          const nextQA = allQAs[currentIndex + 1];
          onSelectQA(nextQA);
          setTimeout(() => {
            playQA(nextQA);
          }, 350);
        } else {
          setCurrentlyPlayingQAId(null);
        }
      } else {
        setCurrentlyPlayingQAId(null);
      }
    }
  };

  // Play given Q&A using Google Audio TTS
  const playQA = (qa: QAItem) => {
    // Cancel Web Speech API if active
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const spokenText = formatQAForTamilSpeech(qa);
    const primaryUrls = getTamilAudioUrls(spokenText);

    audioChunksRef.current = primaryUrls;
    currentChunkIndexRef.current = 0;
    activeQAIdRef.current = qa.id;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = primaryUrls[0];
      audioRef.current.playbackRate = playbackRate;

      audioRef.current.play()
        .then(() => {
          onPlayStateChange(true);
          setCurrentlyPlayingQAId(qa.id);
        })
        .catch((err) => {
          console.warn("Primary audio play rejected, trying fallback:", err);
          const fallbackUrls = getFallbackTamilAudioUrls(spokenText);
          audioChunksRef.current = fallbackUrls;
          if (audioRef.current) {
            audioRef.current.src = fallbackUrls[0];
            audioRef.current.playbackRate = playbackRate;
            audioRef.current.play()
              .then(() => {
                onPlayStateChange(true);
                setCurrentlyPlayingQAId(qa.id);
              })
              .catch(() => {
                // Final fallback to Web Speech
                playWithWebSpeech(qa);
              });
          }
        });
    }
  };

  // Web Speech API fallback
  const playWithWebSpeech = (qa: QAItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const spokenText = formatQAForTamilSpeech(qa);

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'ta-IN';
    utterance.rate = playbackRate;

    const taVoice = window.speechSynthesis.getVoices().find(
      v => v.lang.startsWith('ta') || v.name.toLowerCase().includes('tamil')
    );
    if (taVoice) utterance.voice = taVoice;

    utterance.onstart = () => {
      onPlayStateChange(true);
      setCurrentlyPlayingQAId(qa.id);
    };

    utterance.onend = () => {
      onPlayStateChange(false);
      if (autoPlayNext) {
        const currentIndex = allQAs.findIndex(q => q.id === qa.id);
        if (currentIndex !== -1 && currentIndex < allQAs.length - 1) {
          const nextQA = allQAs[currentIndex + 1];
          onSelectQA(nextQA);
          setTimeout(() => playWithWebSpeech(nextQA), 300);
        } else {
          setCurrentlyPlayingQAId(null);
        }
      } else {
        setCurrentlyPlayingQAId(null);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // Toggle play / pause
  const handleTogglePlay = () => {
    if (!currentQA) return;

    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause();
      onPlayStateChange(false);
    } else {
      if (audioRef.current && audioRef.current.src && activeQAIdRef.current === currentQA.id) {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play()
          .then(() => onPlayStateChange(true))
          .catch(() => playQA(currentQA));
      } else {
        playQA(currentQA);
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
    onPlayStateChange(false);
    setCurrentlyPlayingQAId(null);
  };

  // Play Next Q&A
  const handleNext = () => {
    if (!currentQA) return;
    const currentIndex = allQAs.findIndex(q => q.id === currentQA.id);
    if (currentIndex !== -1 && currentIndex < allQAs.length - 1) {
      const nextQA = allQAs[currentIndex + 1];
      onSelectQA(nextQA);
      playQA(nextQA);
    }
  };

  // Play Previous Q&A
  const handlePrevious = () => {
    if (!currentQA) return;
    const currentIndex = allQAs.findIndex(q => q.id === currentQA.id);
    if (currentIndex > 0) {
      const prevQA = allQAs[currentIndex - 1];
      onSelectQA(prevQA);
      playQA(prevQA);
    }
  };

  // React when currentQA changes while playing
  useEffect(() => {
    if (isPlaying && currentQA && currentlyPlayingQAId !== currentQA.id) {
      playQA(currentQA);
    }
  }, [currentQA]);

  if (isMinimized) {
    return (
      <div className="no-print fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="p-3 bg-amber-900 hover:bg-amber-950 text-amber-50 rounded-full shadow-2xl border-2 border-amber-600 flex items-center gap-2 font-bold text-xs"
        >
          <Volume2 size={18} className={isPlaying ? 'animate-pulse text-amber-400' : ''} />
          <span>கூகுள் தமிழ் ஆடியோ</span>
        </button>
      </div>
    );
  }

  return (
    <div className="no-print fixed bottom-0 left-0 right-0 z-50 bg-amber-950/95 backdrop-blur-md text-amber-50 border-t border-amber-800/80 shadow-2xl transition-all">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-1.5 sm:py-2">

        {/* Main Mini Player Controls */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-4">

          {/* Active Q&A Info */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className={`p-1.5 sm:p-2 rounded-xl flex items-center justify-center transition-all ${
              isPlaying
                ? 'bg-amber-600 text-amber-50 animate-pulse shadow-md'
                : 'bg-amber-900/80 text-amber-300 border border-amber-800'
            }`}>
              <Radio size={16} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-amber-300/90 font-semibold uppercase tracking-wider font-mono">
                <span>கூகுள் தமிழ் குரல்</span>
                {currentlyPlayingQAId && (
                  <span className="px-1 py-0.2 rounded bg-amber-800 text-amber-100 font-bold">
                    Q#{currentlyPlayingQAId}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm font-semibold truncate text-amber-100 font-noto-sans leading-tight">
                {currentQA ? currentQA.question : 'வாசிக்கத் தயாராக உள்ளது'}
              </p>
            </div>
          </div>

          {/* Transport Buttons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={handlePrevious}
              disabled={!currentQA || allQAs.findIndex(q => q.id === currentQA.id) <= 0}
              className="p-1 sm:p-2 rounded-xl text-amber-200 hover:bg-amber-900/80 disabled:opacity-30 transition-colors"
              title="முந்தைய கேள்வி"
            >
              <SkipBack size={16} />
            </button>

            <button
              onClick={handleTogglePlay}
              disabled={!currentQA}
              className="p-2 sm:p-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold shadow-md transition-transform active:scale-95 disabled:opacity-50"
              title={isPlaying ? "நிறுத்து" : "கூகுள் தமிழ் குரலில் கேள்"}
            >
              {isPlaying ? <Pause size={18} className="fill-amber-950" /> : <Play size={18} className="fill-amber-950 ml-0.5" />}
            </button>

            <button
              onClick={handleStop}
              disabled={!isPlaying && !currentlyPlayingQAId}
              className="p-1 sm:p-2 rounded-xl text-amber-200 hover:bg-amber-900/80 disabled:opacity-30 transition-colors"
              title="நிறுத்து"
            >
              <Square size={16} />
            </button>

            <button
              onClick={handleNext}
              disabled={!currentQA || allQAs.findIndex(q => q.id === currentQA.id) >= allQAs.length - 1}
              className="p-1 sm:p-2 rounded-xl text-amber-200 hover:bg-amber-900/80 disabled:opacity-30 transition-colors"
              title="அடுத்த கேள்வி"
            >
              <SkipForward size={16} />
            </button>
          </div>

          {/* Speed & Settings */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Playback Rate */}
            <select
              value={playbackRate}
              onChange={(e) => {
                const newRate = parseFloat(e.target.value);
                setPlaybackRate(newRate);
              }}
              className="bg-amber-900/90 text-amber-100 font-mono text-[11px] font-bold px-1.5 py-1 rounded-lg border border-amber-700 focus:outline-none cursor-pointer"
              title="வேகம்"
            >
              <option value="0.75">0.75x</option>
              <option value="1.0">1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
            </select>

            {/* Continuous Play */}
            <button
              onClick={() => setAutoPlayNext(!autoPlayNext)}
              className={`p-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1 ${
                autoPlayNext
                  ? 'bg-amber-800 text-amber-100 border-amber-600'
                  : 'bg-amber-950/60 text-amber-400/60 border-amber-900'
              }`}
              title="அடுத்த கேள்வியை தானாக வாசி"
            >
              <Repeat size={14} />
              <span className="hidden lg:inline">தொடர் வாசிப்பு</span>
            </button>

            {/* Expand Settings */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 sm:p-2 rounded-lg text-amber-300 hover:bg-amber-900/80 transition-colors"
              title="அமைப்புகள்"
            >
              {isExpanded ? <ChevronDown size={16} /> : <Settings2 size={16} />}
            </button>

            {/* Minimize Bar */}
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 rounded-lg text-amber-400/70 hover:text-amber-100 transition-colors"
              title="மறை"
            >
              <X size={15} />
            </button>
          </div>

        </div>

        {/* Expanded Info Drawer */}
        {isExpanded && (
          <div className="mt-2 pt-2 border-t border-amber-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-amber-300 font-medium">ஆடியோ எஞ்சின்:</span>
              <button
                onClick={() => setAudioSourceMode('google')}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  audioSourceMode === 'google'
                    ? 'bg-amber-800 text-amber-100 border-amber-600'
                    : 'bg-amber-950/50 text-amber-300/70 border-amber-900'
                }`}
              >
                கூகுள் தமிழ் HD (Google Tamil Voice Stream)
              </button>
              <button
                onClick={() => setAudioSourceMode('web-speech')}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  audioSourceMode === 'web-speech'
                    ? 'bg-amber-800 text-amber-100 border-amber-600'
                    : 'bg-amber-950/50 text-amber-300/70 border-amber-900'
                }`}
              >
                Web Speech API
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-amber-300/80">
              <Sparkles size={14} className="text-amber-400" />
              <span>தமிழில் தெளிவான வார்த்தைகள் மற்றும் அதிகார வசன எண்களுடன் வாசிக்கப்படுகிறது.</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
