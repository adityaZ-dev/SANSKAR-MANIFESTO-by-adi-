import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Disc3, Pause, Play, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { CAMPAIGN_AUDIO } from '../data/campaignData';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function EqualizerBars({ active }) {
  const heights = [
    ['35%', '95%', '45%', '80%'],
    ['70%', '30%', '100%', '40%'],
    ['45%', '85%', '35%', '90%'],
    ['90%', '40%', '75%', '35%'],
  ];

  return (
    <div className="flex items-end gap-[2.5px] h-3.5 w-4" aria-hidden="true">
      {heights.map((seq, idx) => (
        <motion.span
          key={idx}
          animate={
            active
              ? { height: seq }
              : { height: '25%' }
          }
          transition={
            active
              ? {
                  duration: 0.75 + idx * 0.12,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
          className="w-[2.5px] rounded-full bg-gradient-to-t from-[#3B82F6] to-[#F59E0B]"
        />
      ))}
    </div>
  );
}

export default function MusicPlayer({ deckOpen = false }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;

    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onPlay = () => {
      setIsPlaying(true);
      setErrorMsg('');
    };
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsPlaying(false);
      setErrorMsg('Audio unavailable');
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        setErrorMsg('Tap again to play');
      }
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const progressPct = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <aside
      aria-label="Campaign Audio Player"
      className={`fixed right-4 z-[60] transition-all duration-300 ${
        deckOpen ? 'bottom-20' : 'bottom-4'
      }`}
    >
      <audio
        ref={audioRef}
        src={CAMPAIGN_AUDIO.src}
        loop
        preload="metadata"
      />

      <AnimatePresence mode="wait">
        {isMinimized ? (
          <motion.div
            key="minimized"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1.5 glass-card-strong rounded-full p-1.5 border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
          >
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause campaign music' : 'Play campaign music'}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#2563EB] flex items-center justify-center text-white shadow-[0_0_18px_rgba(59,130,246,0.45)] cursor-pointer active:scale-95 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              aria-label="Expand music player"
              className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer mr-0.5"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="w-[264px] sm:w-[290px] glass-card-strong rounded-2xl border border-white/15 p-3 shadow-[0_16px_44px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-2.5">
              {/* Play / Pause Button */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause campaign music' : 'Play campaign music'}
                className="w-10 h-10 rounded-xl shrink-0 bg-gradient-to-br from-[#3B82F6] to-[#2563EB] hover:brightness-110 flex items-center justify-center text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] active:scale-95 transition-all cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              {/* Track Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {isPlaying && !isMuted ? (
                    <EqualizerBars active />
                  ) : (
                    <Disc3
                      className={`w-3.5 h-3.5 text-[#F59E0B] shrink-0 ${
                        isPlaying ? 'animate-spin' : ''
                      }`}
                    />
                  )}
                  <span className="font-display font-bold text-xs text-white truncate">
                    {CAMPAIGN_AUDIO.title}
                  </span>
                </div>
                <p className="text-[11px] text-white/55 truncate mt-0.5">
                  {errorMsg || CAMPAIGN_AUDIO.subtitle}
                </p>
              </div>

              {/* Mute & Minimize Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute music' : 'Mute music'}
                  className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMinimized(true)}
                  aria-label="Minimize music player"
                  className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scrubbable Progress Bar */}
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[10px] font-medium text-white/45 tabular-nums w-7">
                {formatTime(currentTime)}
              </span>
              <div
                role="slider"
                tabIndex={0}
                aria-label="Seek campaign audio"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={handleSeek}
                className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden cursor-pointer group"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#F59E0B] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-white/45 tabular-nums w-7 text-right">
                {formatTime(duration)}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
