import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpDown,
  Database,
  FileSpreadsheet,
  Lightbulb,
  Loader2,
  Send,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  db,
  GOOGLE_SHEETS_WEBHOOK_URL,
  isFirebaseConfigured,
} from '../lib/firebase';
import { SEED_IDEAS } from '../data/campaignData';

const STORAGE_IDEAS_KEY = 'pwioi_sanskar_idea_wall_v2';
const STORAGE_VOTED_KEY = 'pwioi_sanskar_idea_votes_v2';
const CATEGORIES = ['Startup Ideas', 'Key Skills', 'Events', 'Connections'];
const FILTER_OPTIONS = ['All', ...CATEGORIES];

function formatIdeaTimestamp(ts) {
  if (!ts) return 'Just now';
  if (typeof ts === 'string') return ts;
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

function exportIdeasToExcelCsv(items) {
  const headers = ['Author', 'Category', 'Idea', 'Votes', 'Posted'];
  const rows = items.map((item) => [
    escapeCsvCell(item.author),
    escapeCsvCell(item.category),
    escapeCsvCell(item.idea),
    escapeCsvCell(item.votes ?? 0),
    escapeCsvCell(item.timestamp || ''),
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pwioi-club-ideas.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function readLocalIdeas() {
  try {
    const saved = localStorage.getItem(STORAGE_IDEAS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to seed ideas
  }
  return SEED_IDEAS.map((item) => ({ ...item, isSeed: true }));
}

export default function IdeaWall() {
  const [ideas, setIdeas] = useState(() =>
    isFirebaseConfigured ? [] : readLocalIdeas()
  );
  const [loadingIdeas, setLoadingIdeas] = useState(isFirebaseConfigured);

  const [votedIds, setVotedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VOTED_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Events');
  const [ideaText, setIdeaText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  const [activeFilter, setActiveFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'top'

  // Live Firestore subscription OR Google Sheets GET fallback
  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const liveList = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              author: data.author || 'PW IOI Student',
              category: data.category || 'Events',
              idea: data.idea || '',
              votes: typeof data.votes === 'number' ? data.votes : 1,
              timestamp: formatIdeaTimestamp(data.createdAt),
              isSeed: false,
            };
          });
          setIdeas(
            liveList.length > 0
              ? liveList
              : SEED_IDEAS.map((item) => ({ ...item, isSeed: true }))
          );
          setLoadingIdeas(false);
        },
        () => {
          setIdeas(readLocalIdeas());
          setLoadingIdeas(false);
        }
      );
      return () => unsubscribe();
    }

    if (GOOGLE_SHEETS_WEBHOOK_URL) {
      let active = true;
      fetch(GOOGLE_SHEETS_WEBHOOK_URL)
        .then((res) => res.json())
        .then((payload) => {
          if (!active || !Array.isArray(payload?.items) || payload.items.length === 0) {
            return;
          }
          const sheetIdeas = payload.items
            .slice()
            .reverse()
            .map((item) => ({
              id: item.id || `sheet-${Math.random()}`,
              author: item.author || 'PW IOI Student',
              category: item.category || 'Events',
              idea: item.idea || '',
              votes: typeof item.votes === 'number' ? item.votes : 1,
              timestamp: formatIdeaTimestamp(item.timestamp),
              isSeed: true,
            }));
          setIdeas(sheetIdeas);
        })
        .catch(() => {
          // Keep local ideas if sheet GET fails
        });
      return () => {
        active = false;
      };
    }
  }, []);

  // Persist locally when not using Firestore
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_IDEAS_KEY, JSON.stringify(ideas));
    } catch {
      // Ignore storage quota errors
    }
  }, [ideas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VOTED_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [votedIds]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorNotice('');
    const trimmed = ideaText.trim();
    if (trimmed.length < 3) {
      setErrorNotice('Please enter at least 3 characters for your idea.');
      return;
    }

    const cleanAuthor = author.trim() || 'PW IOI Student';
    setIsSubmitting(true);

    try {
      if (isFirebaseConfigured && db) {
        const docRef = await addDoc(collection(db, 'ideas'), {
          author: cleanAuthor,
          category,
          idea: trimmed,
          votes: 1,
          createdAt: serverTimestamp(),
        });
        setVotedIds((prev) => [...prev, docRef.id]);
      } else {
        const newIdea = {
          id: `idea-${Date.now()}`,
          author: cleanAuthor,
          category,
          idea: trimmed,
          votes: 1,
          timestamp: 'Just now',
          isSeed: false,
        };
        setIdeas((prev) => [newIdea, ...prev]);
        setVotedIds((prev) => [...prev, newIdea.id]);
      }

      // Optional live mirror into Google Sheets (Excel-compatible database)
      if (GOOGLE_SHEETS_WEBHOOK_URL) {
        fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author: cleanAuthor,
            category,
            idea: trimmed,
            votes: 1,
            createdAt: new Date().toISOString(),
          }),
        }).catch(() => {
          // Ignore webhook errors so UX never blocks
        });
      }

      setIdeaText('');
      setAuthor('');
      setSubmittedNotice(
        isFirebaseConfigured || GOOGLE_SHEETS_WEBHOOK_URL
          ? 'Saved to database!'
          : 'Added to the Campus Idea Wall!'
      );
      setTimeout(() => setSubmittedNotice(''), 2800);
    } catch {
      setErrorNotice('Could not save your idea right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleVote = async (item) => {
    const alreadyVoted = votedIds.includes(item.id);
    const delta = alreadyVoted ? -1 : 1;

    setVotedIds((prev) =>
      alreadyVoted ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );

    if (isFirebaseConfigured && db && !item.isSeed) {
      try {
        await updateDoc(doc(db, 'ideas', item.id), {
          votes: increment(delta),
        });
      } catch {
        // Revert optimistic local toggle on failure
        setVotedIds((prev) =>
          alreadyVoted ? [...prev, item.id] : prev.filter((id) => id !== item.id)
        );
      }
      return;
    }

    setIdeas((prev) =>
      prev.map((row) =>
        row.id === item.id
          ? { ...row, votes: Math.max(0, (row.votes ?? 0) + delta) }
          : row
      )
    );
  };

  const displayedIdeas = useMemo(() => {
    const filtered =
      activeFilter === 'All'
        ? ideas
        : ideas.filter((item) => item.category === activeFilter);

    if (sortBy === 'top') {
      return [...filtered].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
    }
    return filtered;
  }, [ideas, activeFilter, sortBy]);

  const syncLabel = isFirebaseConfigured
    ? 'Live Firestore DB'
    : GOOGLE_SHEETS_WEBHOOK_URL
      ? 'Google Sheets Connected'
      : 'Local + Excel Export';

  return (
    <section id="ideas" className="px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-card border border-[#F59E0B]/30 text-xs font-semibold text-[#F59E0B] mb-3">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Open Campus Input</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
            Drop Your Club Idea
          </h2>
          <p className="text-sm sm:text-base text-white/60 mt-2 max-w-xl mx-auto">
            Share an event, workshop, or startup idea you want to see in the club.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-6 border border-white/10"
          >
            <h3 className="font-display font-bold text-base sm:text-lg text-white mb-4">
              Share an Event or Idea
            </h3>

            {/* Category Selector */}
            <div className="mb-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/55 mb-2">
                Track
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      category === cat
                        ? 'bg-[#3B82F6] text-white shadow-[0_0_14px_rgba(59,130,246,0.35)]'
                        : 'bg-white/5 text-white/65 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Name / Batch */}
            <div className="mb-3.5">
              <label
                htmlFor="idea-author"
                className="block text-[11px] font-semibold uppercase tracking-wider text-white/55 mb-1.5"
              >
                Name &amp; School (Optional)
              </label>
              <input
                id="idea-author"
                type="text"
                maxLength={40}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Kabir • SOT 1st Yr"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#3B82F6]/60 transition-colors"
              />
            </div>

            {/* Idea Body */}
            <div className="mb-4">
              <label
                htmlFor="idea-text"
                className="block text-[11px] font-semibold uppercase tracking-wider text-white/55 mb-1.5"
              >
                Your Idea
              </label>
              <textarea
                id="idea-text"
                rows={3}
                required
                maxLength={220}
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
                placeholder="e.g. Run a friendly pitch competition or invite a local startup founder..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#3B82F6]/60 transition-colors resize-none"
              />
              <div className="flex justify-end mt-1">
                <span className="text-[10px] text-white/40">{ideaText.length}/220</span>
              </div>
            </div>

            {errorNotice && (
              <p className="mb-3 text-xs font-medium text-rose-300">{errorNotice}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Idea...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Post to Campus Idea Wall</span>
                </>
              )}
            </button>

            <AnimatePresence>
              {submittedNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-400"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{submittedNotice}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Campus Idea Wall Feed */}
          <div className="lg:col-span-7 space-y-3">
            {/* Top Controls: DB Status + Sort + Excel Export */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white/65">
                  Campus Idea Wall ({displayedIdeas.length})
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-white/65">
                  <Database className="w-3 h-3 text-[#60A5FA]" />
                  <span>{syncLabel}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSortBy((s) => (s === 'newest' ? 'top' : 'newest'))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg glass-card border border-white/10 hover:border-white/25 text-[11px] font-semibold text-white/80 cursor-pointer transition-colors"
                >
                  <ArrowUpDown className="w-3 h-3 text-[#F59E0B]" />
                  <span>{sortBy === 'newest' ? 'Newest' : 'Top Voted'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportIdeasToExcelCsv(ideas)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 hover:bg-emerald-500/25 text-[11px] font-semibold text-emerald-300 cursor-pointer transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export Excel (.csv)</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {FILTER_OPTIONS.map((filter) => {
                const active = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#0A0A0F]'
                        : 'bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            {loadingIdeas ? (
              <div className="glass-card rounded-2xl p-8 flex items-center justify-center gap-2 text-xs text-white/60">
                <Loader2 className="w-4 h-4 animate-spin text-[#60A5FA]" />
                <span>Syncing Campus Idea Wall...</span>
              </div>
            ) : displayedIdeas.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center text-xs sm:text-sm text-white/55">
                No ideas in this category yet — be the first to drop one!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {displayedIdeas.map((item) => {
                  const isVoted = votedIds.includes(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                      className="glass-card rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-white/20 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-xs font-semibold text-white/90">
                            {item.author}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[10px] font-semibold text-[#93C5FD]">
                            {item.category}
                          </span>
                          <span className="text-[10px] text-white/40">{item.timestamp}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-white/80 leading-relaxed break-words">
                          {item.idea}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleVote(item)}
                        aria-pressed={isVoted}
                        className={`shrink-0 flex flex-col items-center justify-center min-w-[48px] px-2.5 py-2 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                          isVoted
                            ? 'bg-[#F59E0B]/15 border-[#F59E0B]/45 text-[#F59E0B]'
                            : 'bg-white/[0.04] border-white/10 text-white/60 hover:text-white hover:border-white/25'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5 mb-0.5" />
                        <span className="text-xs font-bold tabular-nums">{item.votes}</span>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
