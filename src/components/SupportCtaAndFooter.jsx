import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Presentation, Share2 } from 'lucide-react';

export default function SupportCtaAndFooter() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
    } catch {
      // Fallback handled cleanly
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  return (
    <>
      <footer className="border-t border-white/10 pt-8 pb-24 sm:pb-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="text-xs sm:text-sm font-medium text-white/80">
              Built with execution in mind —{' '}
              <span className="text-white font-semibold">
                Vote Sanskar Mehrotra for VP, Business Club.
              </span>
            </p>
            <p className="text-[11px] text-white/45 mt-1">
              PW IOI Noida Center • School of Technology (1st Year)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/deck.html"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card border border-white/10 hover:border-[#F59E0B]/40 text-xs font-semibold text-[#F59E0B] transition-colors"
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>5-Slide Deck</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card border border-white/10 hover:border-white/25 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>Share Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl glass-card-strong border border-emerald-400/40 text-xs sm:text-sm font-semibold text-emerald-300 flex items-center gap-2 shadow-2xl"
          >
            <Check className="w-4 h-4" />
            <span>Link copied — share it with your batchmates!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
