import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, HelpCircle, Plus, Minus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/campaignData';

export default function FaqAccordion({ onNavigate }) {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  return (
    <section id="faqs" className="px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-card border border-white/10 text-xs font-semibold text-[#60A5FA] mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQs</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
            Quick Answers
          </h2>
          <p className="text-sm sm:text-base text-white/60 mt-2">
            Simple answers on my role, inclusivity, and how to join.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`glass-card rounded-2xl overflow-hidden transition-colors ${
                  isOpen ? 'border-[#3B82F6]/40 bg-white/[0.06]' : 'hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-white leading-snug">
                    {item.question}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border transition-colors ${
                      isOpen
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6]/40 text-[#60A5FA]'
                        : 'bg-white/5 border-white/10 text-white/60'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-xs sm:text-sm text-white/75 leading-relaxed border-t border-white/10">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {onNavigate && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('ideas')}
              className="px-5 py-2.5 rounded-xl glass-card border border-white/15 hover:border-white/30 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Visit Idea Wall
            </button>
            <button
              type="button"
              onClick={() => onNavigate('prevote')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <span>Cast Your Pre-Vote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
