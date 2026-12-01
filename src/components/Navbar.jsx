import React from 'react';
import { motion } from 'framer-motion';
import { Presentation, Vote } from 'lucide-react';
import { NAV_ITEMS } from '../data/campaignData';

export default function Navbar({ currentPage, onNavigate }) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className="max-w-5xl mx-auto glass-card-strong rounded-2xl px-3 sm:px-4 py-2 flex items-center justify-between gap-2 pointer-events-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
      >
        {/* Brand Monogram -> Home Page */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="flex items-center gap-2 shrink-0 group focus:outline-none"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center font-display font-extrabold text-xs tracking-tight text-white shadow-[0_0_16px_rgba(59,130,246,0.45)] group-hover:scale-105 transition-transform">
            SM
          </span>
          <div className="hidden sm:flex flex-col text-left leading-none">
            <span className="font-display font-bold text-xs text-white tracking-tight">
              Sanskar Mehrotra
            </span>
            <span className="text-[10px] text-white/55 mt-0.5">
              VP • Business Club
            </span>
          </div>
        </a>

        {/* Webpage Route Pills */}
        <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar py-0.5 px-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className={`relative px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-white' : 'text-white/60 hover:text-white/90'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white/10 border border-white/15"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </div>

        {/* Right Quick Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href="/prevote"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('prevote');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#F59E0B] hover:brightness-110 text-white text-[11px] sm:text-xs font-bold transition-all shadow-[0_0_18px_rgba(59,130,246,0.35)] active:scale-95 whitespace-nowrap ${
              currentPage === 'prevote' ? 'ring-2 ring-white/40' : ''
            }`}
          >
            <Vote className="w-3.5 h-3.5 shrink-0" />
            <span>Pre-Vote Now</span>
          </a>
          <a
            href="/deck.html"
            aria-label="Open 5-Slide Election Deck"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl glass-card border border-white/15 hover:border-[#F59E0B]/45 text-white/90 hover:text-white text-xs font-semibold transition-all active:scale-95"
          >
            <Presentation className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden sm:inline">Slides</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
