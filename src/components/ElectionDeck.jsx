import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Flame,
  Lightbulb,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Target,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CAMPAIGN_AUDIO,
  CANDIDATE_PHOTO_URL,
  KINETIC_PHRASES,
  MANIFESTO_PILLARS,
} from '../data/campaignData';

const TOTAL_SLIDES = 5;

const SLIDE_META = [
  { num: '01', label: 'Candidate' },
  { num: '02', label: 'Core Focus' },
  { num: '03', label: '5 Goals' },
  { num: '04', label: 'Events & Network' },
  { num: '05', label: 'Pre-Vote' },
];

const PILLAR_ICONS = {
  Lightbulb,
  Target,
  Flame,
  Compass,
  ShieldCheck,
};

/* ---------------- SLIDE 1: EDITORIAL COVER ---------------- */
function SlideCover({ onNext }) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIdx((p) => (p + 1) % KINETIC_PHRASES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
      {/* Left Copy */}
      <div className="md:col-span-7 text-center md:text-left order-2 md:order-1">
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8] mb-3"
        >
          PW IOI Noida • Business Club VP
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06 }}
          className="font-display font-extrabold text-3xl sm:text-5xl text-[#111827] tracking-tight leading-[1.08] mb-3"
        >
          Sanskar Mehrotra
        </motion.h1>

        <div className="h-7 flex items-center justify-center md:justify-start overflow-hidden mb-4">
          <AnimatePresence mode="wait">
            <motion.p
              key={KINETIC_PHRASES[phraseIdx]}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="font-display font-bold text-base sm:text-lg text-[#D97706]"
            >
              {KINETIC_PHRASES[phraseIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-md mx-auto md:mx-0 mb-7"
        >
          1st Year, School of Technology (SOT). Five simple goals to turn student ideas into real business opportunities.
        </motion.p>

        <motion.button
          type="button"
          onClick={onNext}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18 }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#111827] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Begin Pitch</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Right Framed Editorial Portrait */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="md:col-span-5 order-1 md:order-2 flex justify-center"
      >
        <div className="relative w-44 h-52 sm:w-56 sm:h-64 rounded-2xl bg-[#F6F5F0] border border-[#E5E7EB] p-2 shadow-sm">
          <div className="w-full h-full rounded-xl overflow-hidden bg-[#ECEAE4] flex items-center justify-center">
            {CANDIDATE_PHOTO_URL && !imgFailed ? (
              <img
                src={CANDIDATE_PHOTO_URL}
                alt="Sanskar Mehrotra"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-[50%_15%]"
              />
            ) : (
              <span className="font-display font-extrabold text-3xl text-[#111827]">
                SM
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px] font-mono text-[#6B7280]">
            <span>SOT YEAR 1</span>
            <span className="text-[#1D4ED8] font-semibold">NOIDA</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- SLIDE 2: CORE FOCUS ---------------- */
function SlideCoreFocus() {
  const [selected, setSelected] = useState(0);

  const cards = [
    {
      num: '01',
      title: 'Encourage Startup Ideas',
      body: 'Help students turn creative ideas into real business opportunities.',
      icon: Lightbulb,
      note: 'Great companies start with a simple idea discussed openly with peers.',
    },
    {
      num: '02',
      title: 'Teach Key Skills',
      body: 'Explain what investors look for, how to pitch ideas, attract customers, and sell products.',
      icon: Target,
      note: 'Practical, clear skills that every founder and team member can use.',
    },
    {
      num: '03',
      title: 'Support Young Entrepreneurs',
      body: 'Motivate students to develop their ideas, work in teams, and take their first steps towards building a startup.',
      icon: Users,
      note: 'No student has to figure out their first startup step alone.',
    },
  ];

  return (
    <div>
      <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8] mb-2">
        Why This Matters
      </span>
      <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#111827] tracking-tight mb-6">
        From Creative Ideas to Real Startups
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const isSelected = selected === idx;
          return (
            <button
              key={card.num}
              type="button"
              onClick={() => setSelected(idx)}
              className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#F8FAFC] border-[#1D4ED8] shadow-sm'
                  : 'bg-[#FAF9F6] border-[#E5E7EB] hover:border-[#9CA3AF]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                  {card.num}
                </span>
                <Icon
                  className={`w-4 h-4 ${
                    isSelected ? 'text-[#1D4ED8]' : 'text-[#6B7280]'
                  }`}
                />
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#111827] mb-2">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                {card.body}
              </p>
            </button>
          );
        })}
      </div>

      <motion.div
        key={selected}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-5 px-4 py-3 rounded-xl bg-[#F6F5F0] border border-[#E5E7EB] text-xs sm:text-sm font-medium text-[#111827]"
      >
        {cards[selected].note}
      </motion.div>
    </div>
  );
}

/* ---------------- SLIDE 3: 5 SIMPLE GOALS ---------------- */
function SlideFiveGoals() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const pillar = MANIFESTO_PILLARS[selectedIdx];
  const Icon = PILLAR_ICONS[pillar.iconName] || Lightbulb;

  return (
    <div>
      <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8] mb-2">
        The 5 Simple Goals
      </span>
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#111827] tracking-tight mb-6">
        What We Will Focus On
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Left List */}
        <div className="md:col-span-5 divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
          {MANIFESTO_PILLARS.map((item, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left py-3 px-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active ? 'bg-[#EFF6FF]' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      active ? 'text-[#1D4ED8]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`font-display text-xs sm:text-sm truncate ${
                      active ? 'font-bold text-[#111827]' : 'font-medium text-[#4B5563]'
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
                {active && <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Right Detail */}
        <div className="md:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={pillar.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="h-full rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8]">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Goal {pillar.number}
                    </span>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#111827]">
                      {pillar.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#111827] font-medium leading-relaxed mb-4">
                  {pillar.summary}
                </p>

                <div className="pt-3 border-t border-[#E5E7EB]">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#4B5563] mb-1">
                    How We Do It
                  </span>
                  <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                    {pillar.actionPlan}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E5E7EB] text-xs font-semibold text-[#1D4ED8]">
                Outcome: {pillar.outcome}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SLIDE 4: EVENTS & CONNECTIONS ---------------- */
function SlideEventsAndConnections() {
  const [tab, setTab] = useState('events');

  const data = {
    events: {
      eyebrow: 'Goal 03 • Organise Events',
      title: 'Conduct pitch competitions, business case studies, and sessions with startup founders and investors.',
      items: [
        'Pitch competitions for student teams',
        'Hands-on business case studies',
        'Interactive sessions with startup founders',
        'Direct Q&As with investors',
      ],
    },
    connections: {
      eyebrow: 'Goal 04 • Build Connections',
      title: 'Collaborate with college clubs, startup incubators, entrepreneurs, and investors.',
      items: [
        'Joint activities with other college clubs',
        'Connections to startup incubators',
        'Guidance from working entrepreneurs',
        'Exposure to active investors',
      ],
    },
  };

  const current = data[tab];

  return (
    <div>
      <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8] mb-2">
        Events &amp; Connections
      </span>
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#111827] tracking-tight mb-5">
        Real Exposure Beyond Classrooms
      </h2>

      {/* Clean Editorial Tab Switcher */}
      <div className="inline-flex p-1 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] mb-6">
        <button
          type="button"
          onClick={() => setTab('events')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            tab === 'events'
              ? 'bg-white text-[#111827] shadow-sm'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Organise Events
        </button>
        <button
          type="button"
          onClick={() => setTab('connections')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            tab === 'connections'
              ? 'bg-white text-[#111827] shadow-sm'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Build Connections
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] p-5 sm:p-6"
        >
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
            {current.eyebrow}
          </span>
          <h3 className="font-display font-bold text-lg sm:text-xl text-[#111827] mt-1 mb-5 leading-snug">
            {current.title}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.items.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-xl bg-white border border-[#E5E7EB] px-3.5 py-3 text-xs sm:text-sm font-medium text-[#111827]"
              >
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------------- SLIDE 5: CLOSING ---------------- */
function SlideClosing({
  onCopyDeckLink,
  copiedDeck,
  standalone,
  onExit,
  isFinalePlaying,
  isFinaleMuted,
  onToggleFinalePlay,
  onToggleFinaleMute,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center py-2">
      {/* Left Copy & CTA */}
      <div className="md:col-span-7 text-center md:text-left order-2 md:order-1">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-3">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8]">
            The Commitment
          </span>

          {/* Finale Audio Control Pill */}
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FAF9F6] border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-medium text-[#111827]">
            <button
              type="button"
              onClick={onToggleFinalePlay}
              className="inline-flex items-center gap-1 text-[#1D4ED8] hover:text-black cursor-pointer"
              aria-label={isFinalePlaying ? 'Pause finale audio' : 'Play finale audio'}
            >
              {isFinalePlaying ? (
                <Pause className="w-3 h-3 fill-current" />
              ) : (
                <Play className="w-3 h-3 fill-current" />
              )}
              <span>{isFinalePlaying ? 'Playing' : 'Play Audio'}</span>
            </button>
            <span className="text-[#D1D5DB]">|</span>
            <button
              type="button"
              onClick={onToggleFinaleMute}
              className="text-[#4B5563] hover:text-[#111827] cursor-pointer"
              aria-label={isFinaleMuted ? 'Unmute finale audio' : 'Mute finale audio'}
            >
              {isFinaleMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.7rem] text-[#111827] tracking-tight leading-[1.12] mb-4">
          Simple Goals. Honest Work.{' '}
          <span className="text-[#1D4ED8]">Real Action.</span>
        </h2>

        <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed mb-7">
          Let&apos;s encourage startup ideas, teach key skills, organise meaningful events, build strong connections, and support young entrepreneurs working in teams.
        </p>

        <div className="flex flex-col sm:flex-row items-center md:items-start justify-center md:justify-start gap-3">
          {standalone ? (
            <a
              href="/#prevote"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#111827] hover:bg-black text-white text-sm font-semibold transition-colors"
            >
              <span>Cast Your Pre-Vote</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (onExit) onExit();
                setTimeout(() => {
                  const el = document.getElementById('prevote');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#111827] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Cast Your Pre-Vote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onCopyDeckLink}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-[#FAF9F6] border border-[#E5E7EB] text-sm font-semibold text-[#111827] transition-colors cursor-pointer"
          >
            {copiedDeck ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Presentation Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-[#1D4ED8]" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-[#6B7280] mt-5">
          Vote Sanskar Mehrotra for Vice President — PW IOI Noida Business Club
        </p>
      </div>

      {/* Right Meme Finale Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="md:col-span-5 order-1 md:order-2 flex justify-center"
      >
        <div className="w-full max-w-[270px] rounded-2xl bg-[#F6F5F0] border border-[#E5E7EB] p-2 shadow-sm">
          <img
            src="/images/vote-counts.jpg"
            alt="Don't forget your vote counts!"
            className="w-full h-auto rounded-xl object-cover"
          />
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- MAIN STANDALONE PRESENTATION ---------------- */
export default function ElectionDeck({ standalone = false, onExit }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [copiedDeck, setCopiedDeck] = useState(false);

  const finaleAudioRef = useRef(null);
  const [isFinalePlaying, setIsFinalePlaying] = useState(false);
  const [isFinaleMuted, setIsFinaleMuted] = useState(false);

  // Autoplay campaign audio when reaching the final slide (Slide 05)
  useEffect(() => {
    const audio = finaleAudioRef.current;
    if (!audio) return;

    const isLastSlide = slideIdx === TOTAL_SLIDES - 1;
    if (isLastSlide) {
      audio.volume = 0.65;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsFinalePlaying(true))
          .catch(() => setIsFinalePlaying(false));
      }
    } else {
      audio.pause();
      audio.currentTime = 0;
      setIsFinalePlaying(false);
    }
  }, [slideIdx]);

  useEffect(() => {
    const audio = finaleAudioRef.current;
    if (!audio) return;
    const onPlay = () => setIsFinalePlaying(true);
    const onPause = () => setIsFinalePlaying(false);
    const onEnded = () => setIsFinalePlaying(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, []);

  const toggleFinalePlay = async () => {
    const audio = finaleAudioRef.current;
    if (!audio) return;
    if (isFinalePlaying) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        setIsFinalePlaying(false);
      }
    }
  };

  const toggleFinaleMute = () => {
    const audio = finaleAudioRef.current;
    if (!audio) return;
    const nextMuted = !isFinaleMuted;
    audio.muted = nextMuted;
    setIsFinaleMuted(nextMuted);
  };

  const goTo = (nextIdx) => {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIdx));
    if (clamped === slideIdx) return;
    setDirection(clamped > slideIdx ? 1 : -1);
    setSlideIdx(clamped);
  };

  const nextSlide = () => goTo(slideIdx + 1);
  const prevSlide = () => goTo(slideIdx - 1);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && !standalone && onExit) onExit();
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setDirection(1);
        setSlideIdx((prev) => (prev < TOTAL_SLIDES - 1 ? prev + 1 : prev));
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setDirection(-1);
        setSlideIdx((prev) => (prev > 0 ? prev - 1 : prev));
      }
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const target = parseInt(e.key, 10) - 1;
        setSlideIdx((prev) => {
          setDirection(target >= prev ? 1 : -1);
          return target;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [standalone, onExit]);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setDirection(1);
      setSlideIdx((prev) => (prev + 1) % TOTAL_SLIDES);
    }, 6500);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const handleCopyDeckLink = async () => {
    const deckUrl = `${window.location.origin}/deck.html`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(deckUrl);
      }
    } catch {
      // Fallback handled cleanly
    }
    setCopiedDeck(true);
    setTimeout(() => setCopiedDeck(false), 2500);
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -55 && slideIdx < TOTAL_SLIDES - 1) nextSlide();
    if (info.offset.x > 55 && slideIdx > 0) prevSlide();
  };

  const progressPct = ((slideIdx + 1) / TOTAL_SLIDES) * 100;

  return (
    <div className="min-h-screen fixed inset-0 z-50 bg-[#F6F5F0] text-[#111827] flex flex-col overflow-hidden">
      <audio ref={finaleAudioRef} src={CAMPAIGN_AUDIO.src} preload="auto" />

      {/* Top 3px Cobalt Progress Bar */}
      <div className="w-full h-[3px] bg-[#E5E7EB] shrink-0">
        <motion.div
          className="h-full bg-[#1D4ED8]"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>

      {/* Clean Minimal Top Bar */}
      <header className="px-4 sm:px-8 py-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#111827] text-white font-display font-extrabold text-xs flex items-center justify-center">
            SM
          </span>
          <div className="leading-tight">
            <span className="font-display font-bold text-xs sm:text-sm text-[#111827] block">
              Sanskar Mehrotra — VP Pitch Deck
            </span>
            <span className="font-mono text-[10px] text-[#6B7280]">
              {SLIDE_META[slideIdx].num} / 05 • {SLIDE_META[slideIdx].label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyDeckLink}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#9CA3AF] text-xs font-medium text-[#111827] transition-colors cursor-pointer"
          >
            {copiedDeck ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              autoPlay
                ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                : 'bg-white border-[#E5E7EB] text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden xs:inline">{autoPlay ? 'Auto' : 'Play'}</span>
          </button>

          {standalone ? (
            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#9CA3AF] text-xs font-semibold text-[#111827] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Campaign Site</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#9CA3AF] text-xs font-semibold text-[#111827] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Campaign Site</span>
            </button>
          )}
        </div>
      </header>

      {/* Main White Keynote Slide Sheet */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-4 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_20px_60px_-15px_rgba(17,24,39,0.08)] p-6 sm:p-10 md:p-12 overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={slideIdx}
              custom={direction}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 20 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              onDragEnd={handleDragEnd}
              className="cursor-grab active:cursor-grabbing"
            >
              {slideIdx === 0 && <SlideCover onNext={nextSlide} />}
              {slideIdx === 1 && <SlideCoreFocus />}
              {slideIdx === 2 && <SlideFiveGoals />}
              {slideIdx === 3 && <SlideEventsAndConnections />}
              {slideIdx === 4 && (
                <SlideClosing
                  onCopyDeckLink={handleCopyDeckLink}
                  copiedDeck={copiedDeck}
                  standalone={standalone}
                  onExit={onExit}
                  isFinalePlaying={isFinalePlaying}
                  isFinaleMuted={isFinaleMuted}
                  onToggleFinalePlay={toggleFinalePlay}
                  onToggleFinaleMute={toggleFinaleMute}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Minimal Controls */}
      <footer className="px-4 sm:px-8 pb-5 pt-2 shrink-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          {/* Slide Dots + Labels */}
          <div className="flex items-center gap-2">
            {SLIDE_META.map((s, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Slide ${s.num}: ${s.label}`}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    active
                      ? 'w-7 bg-[#1D4ED8]'
                      : 'w-2 bg-[#D1D5DB] hover:bg-[#9CA3AF]'
                  }`}
                />
              );
            })}
            <span className="hidden sm:inline ml-2 font-mono text-xs text-[#6B7280]">
              {SLIDE_META[slideIdx].label}
            </span>
          </div>

          {/* Prev / Next Text Controls */}
          <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={prevSlide}
              disabled={slideIdx === 0}
              className="px-3 py-1.5 rounded-lg text-[#4B5563] hover:text-[#111827] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={nextSlide}
              disabled={slideIdx === TOTAL_SLIDES - 1}
              className="px-4 py-1.5 rounded-lg bg-[#111827] hover:bg-black text-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
