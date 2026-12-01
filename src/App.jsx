import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, HelpCircle, Lightbulb, Vote } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ImpactCounters from './components/ImpactCounters';
import FaqAccordion from './components/FaqAccordion';
import IdeaWall from './components/IdeaWall';
import PreVoteSection from './components/PreVoteSection';
import SupportCtaAndFooter from './components/SupportCtaAndFooter';
import MusicPlayer from './components/MusicPlayer';
import ElectionDeck from './components/ElectionDeck';

const PAGE_PATHS = {
  home: '/',
  faqs: '/faqs',
  ideas: '/ideas',
  prevote: '/prevote',
};

function resolvePageFromLocation() {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const hash = window.location.hash.toLowerCase();

  if (hash === '#faqs' || hash === '#/faqs' || path === '/faqs') return 'faqs';
  if (hash === '#ideas' || hash === '#/ideas' || path === '/ideas') return 'ideas';
  if (hash === '#prevote' || hash === '#/prevote' || path === '/prevote') return 'prevote';
  return 'home';
}

function HomePageLinks({ onNavigate }) {
  const cards = [
    {
      id: 'faqs',
      path: '/faqs',
      title: 'FAQs',
      desc: 'Quick answers on my role & how to join.',
      icon: HelpCircle,
      accent: 'blue',
    },
    {
      id: 'ideas',
      path: '/ideas',
      title: 'Campus Idea Wall',
      desc: 'Drop an idea & view live student suggestions.',
      icon: Lightbulb,
      accent: 'gold',
    },
    {
      id: 'prevote',
      path: '/prevote',
      title: 'Cast Your Pre-Vote',
      desc: 'Lock in your pledge with your email.',
      icon: Vote,
      accent: 'blue',
    },
  ];

  return (
    <section className="px-4 sm:px-6 pb-16 sm:pb-20">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isGold = card.accent === 'gold';
          return (
            <a
              key={card.id}
              href={card.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(card.id);
              }}
              className="glass-card rounded-2xl p-5 border border-white/10 hover:border-white/25 transition-all group flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border ${
                    isGold
                      ? 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#F59E0B]'
                      : 'bg-[#3B82F6]/10 border-[#3B82F6]/30 text-[#60A5FA]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs text-white/60 mt-0.5 leading-snug">
                    {card.desc}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(resolvePageFromLocation);
  const [isDeckOpen, setIsDeckOpen] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#deck' : false
  );

  useEffect(() => {
    const handleRouteChange = () => {
      setIsDeckOpen(window.location.hash === '#deck');
      setCurrentPage(resolvePageFromLocation());
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const navigate = (pageId) => {
    const targetPath = PAGE_PATHS[pageId] || '/';
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setIsDeckOpen(false);
    setCurrentPage(pageId);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const closeDeck = () => {
    if (window.location.hash === '#deck') {
      window.history.replaceState(null, '', '/');
    }
    setIsDeckOpen(false);
  };

  if (isDeckOpen) {
    return <ElectionDeck onExit={closeDeck} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0F] text-white bg-grid-pattern relative selection:bg-[#3B82F6]/30">
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {currentPage === 'home' && (
              <>
                <Hero onNavigate={navigate} />
                <ImpactCounters />
                <HomePageLinks onNavigate={navigate} />
              </>
            )}

            {currentPage === 'faqs' && <FaqAccordion onNavigate={navigate} />}

            {currentPage === 'ideas' && <IdeaWall />}

            {currentPage === 'prevote' && <PreVoteSection />}
          </motion.div>
        </AnimatePresence>
      </main>

      <SupportCtaAndFooter />
      <MusicPlayer />
    </div>
  );
}
