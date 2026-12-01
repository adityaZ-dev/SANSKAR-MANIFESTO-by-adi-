import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Vote } from 'lucide-react';
import { CANDIDATE_PHOTO_URL, KINETIC_PHRASES } from '../data/campaignData';

function PortraitSlot() {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(CANDIDATE_PHOTO_URL) && !imgFailed;

  return (
    <div className="relative mx-auto w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 flex items-center justify-center">
      {/* Ambient orbital glow */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#3B82F6]/45 via-transparent to-[#F59E0B]/45 p-[2px]"
      >
        <div className="w-full h-full rounded-full bg-[#0A0A0F]" />
      </motion.div>

      {/* Soft halo */}
      <div className="absolute -inset-3 rounded-full bg-[#3B82F6]/15 blur-2xl pointer-events-none" />

      {/* Main circular frame */}
      <div className="relative w-[calc(100%-10px)] h-[calc(100%-10px)] rounded-full overflow-hidden glass-card border border-white/15 flex items-center justify-center shadow-2xl">
        {showImage ? (
          <img
            src={CANDIDATE_PHOTO_URL}
            alt="Sanskar Mehrotra — Candidate for Business Club Vice President"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[50%_18%]"
          />
        ) : (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#131626] via-[#0E101A] to-[#0A0A0F] p-4 select-none">
            {/* Subtle vector grid inside portrait */}
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 35%, rgba(59,130,246,0.35), transparent 65%)',
              }}
            />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#3B82F6]/25 to-[#F59E0B]/20 border border-white/15 flex items-center justify-center mb-2.5 shadow-inner">
                <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight bg-gradient-to-br from-white via-white to-[#93C5FD] bg-clip-text text-transparent">
                  SM
                </span>
              </div>
              <span className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-white/80">
                Sanskar Mehrotra
              </span>
              <span className="text-[10px] text-[#F59E0B] font-medium mt-0.5">
                SOT • Year 1 • Noida
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom pill */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full glass-card-strong border border-white/15 flex items-center gap-1.5 shadow-lg whitespace-nowrap">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[11px] font-semibold text-white/90">
          SOT • Year 1
        </span>
      </div>
    </div>
  );
}

export default function Hero({ onNavigate }) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % KINETIC_PHRASES.length);
    }, 2300);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="hero"
      className="relative pt-24 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-6 overflow-hidden"
    >
      {/* Ambient background spotlights */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[540px] h-[360px] bg-[#3B82F6]/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-40 right-0 w-[280px] h-[280px] bg-[#F59E0B]/10 blur-[110px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
            {/* Campaign Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border border-[#3B82F6]/30 text-xs font-medium text-white/90 mb-5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>PW IOI Noida Center • Business Club Elections</span>
            </motion.div>

            {/* Kinetic Sub-Headline */}
            <div className="h-7 sm:h-8 mb-2 flex items-center justify-center lg:justify-start overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={KINETIC_PHRASES[phraseIndex]}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="font-display font-bold text-sm sm:text-base tracking-wide uppercase bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-[#F59E0B] bg-clip-text text-transparent"
                >
                  {KINETIC_PHRASES[phraseIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-white mb-4"
            >
              Sanskar Mehrotra{' '}
              <span className="block sm:inline bg-gradient-to-r from-white via-[#BFDBFE] to-[#F59E0B] bg-clip-text text-transparent">
                for Vice President
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-base sm:text-lg text-white/70 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8"
            >
              1st Year, School of Technology (SOT) —{' '}
              <span className="text-white font-medium">
                Turning student ideas into real business opportunities.
              </span>
            </motion.p>

            {/* Dual CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5"
            >
              <a
                href="/deck.html"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm sm:text-base transition-all shadow-[0_0_28px_rgba(59,130,246,0.4)] hover:shadow-[0_0_36px_rgba(59,130,246,0.55)] active:scale-[0.98] cursor-pointer"
              >
                <span>View 5-Slide Pitch</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="/prevote"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('prevote');
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl glass-card hover:bg-white/[0.08] border border-white/15 text-white font-semibold text-sm sm:text-base transition-all active:scale-[0.98] cursor-pointer group"
              >
                <span className="w-6 h-6 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center text-[#F59E0B] group-hover:scale-110 transition-transform">
                  <Vote className="w-3.5 h-3.5" />
                </span>
                <span>Pre-Vote Now</span>
              </a>
            </motion.div>
          </div>

          {/* Portrait Slot Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="lg:col-span-5 order-1 lg:order-2 flex justify-center"
          >
            <PortraitSlot />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
