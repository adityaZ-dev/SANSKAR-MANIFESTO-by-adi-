import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Info,
  Loader2,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import {
  db,
  GOOGLE_SHEETS_PREVOTE_WEBHOOK_URL,
  isFirebaseConfigured,
} from '../lib/firebase';

const BATCH_OPTIONS = [
  'SOT 1st Year',
  'SOT 2nd Year',
  'SOM 1st Year',
  'SOM 2nd Year',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Easy-to-edit Election Day placeholder for the .ics calendar download
const ELECTION_REMINDER = {
  title: 'Vote Sanskar Mehrotra — PW IOI Business Club VP Election',
  description:
    'Reminder to cast your official ballot for Sanskar Mehrotra for Vice President, Business Club at PW IOI Noida.',
  location: 'PW IOI Noida Center',
  startLocal: '20261210T100000',
  endLocal: '20261210T170000',
};

const LOCAL_PREVOTES_KEY = 'pwioi_sanskar_local_prevotes_v3';
const LOCAL_RECEIPT_KEY = 'pwioi_sanskar_my_prevote_receipt_v3';
const EMPTY_STATS = {
  totalVotes: 0,
  b0: 0,
  b1: 0,
  b2: 0,
  b3: 0,
};

const CONFETTI_COLORS = ['#3B82F6', '#60A5FA', '#F59E0B', '#FBBF24', '#FFFFFF'];

function PreVoteConfetti({ burstKey }) {
  if (!burstKey) return null;
  const particles = Array.from({ length: 26 }, (_, i) => {
    const angle = (i / 26) * Math.PI * 2 + (i % 3) * 0.14;
    const velocity = 75 + (i % 5) * 28;
    return {
      id: `${burstKey}-${i}`,
      x: Math.cos(angle) * velocity,
      y: Math.sin(angle) * velocity - 24,
      rotate: (i % 2 === 0 ? 1 : -1) * (130 + i * 15),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: i % 3 === 0 ? 8 : 6,
      isCircle: i % 4 === 0,
    };
  });

  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y + 42,
            scale: [1, 1.15, 0.35],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.isCircle ? p.size : p.size * 0.65,
            borderRadius: p.isCircle ? '9999px' : '2px',
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  );
}

async function computeEmailHash(normalizedEmail) {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(normalizedEmail);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Array.from(normalizedEmail)
    .map((ch) => ch.charCodeAt(0).toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 120);
}

function downloadElectionIcs() {
  const uid = `prevote-sanskar-${Date.now()}@pwioi-noida`;
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sanskar Mehrotra VP Campaign//PW IOI Noida//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART:${ELECTION_REMINDER.startLocal}`,
    `DTEND:${ELECTION_REMINDER.endLocal}`,
    `SUMMARY:${ELECTION_REMINDER.title}`,
    `DESCRIPTION:${ELECTION_REMINDER.description}`,
    `LOCATION:${ELECTION_REMINDER.location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pwioi-business-club-election.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function readLocalPreVotes() {
  try {
    const raw = localStorage.getItem(LOCAL_PREVOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function computeStatsFromLocalList(list) {
  const next = { ...EMPTY_STATS, totalVotes: list.length };
  list.forEach((item) => {
    const bIdx = BATCH_OPTIONS.indexOf(item.batch);
    if (bIdx >= 0) next[`b${bIdx}`] += 1;
  });
  return next;
}

export default function PreVoteSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [batch, setBatch] = useState(BATCH_OPTIONS[0]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [burstKey, setBurstKey] = useState(0);
  const [icsDownloaded, setIcsDownloaded] = useState(false);

  const [copiedQrLink, setCopiedQrLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const qrCanvasWrapperRef = useRef(null);

  const [stats, setStats] = useState(() =>
    isFirebaseConfigured ? EMPTY_STATS : computeStatsFromLocalList(readLocalPreVotes())
  );
  const [loadingFeed, setLoadingFeed] = useState(isFirebaseConfigured);

  const [receipt, setReceipt] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_RECEIPT_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const preVoteShareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/#prevote` : '/#prevote';

  // Subscribe to single aggregate summary doc (scales cleanly to 300+ & 10,000+ voters)
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoadingFeed(false);
      return;
    }

    const statsRef = doc(db, 'prevote_stats', 'summary');
    const unsubscribe = onSnapshot(
      statsRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setStats({
            totalVotes: d.totalVotes || 0,
            b0: d.b0 || 0,
            b1: d.b1 || 0,
            b2: d.b2 || 0,
            b3: d.b3 || 0,
          });
        } else {
          setStats(EMPTY_STATS);
        }
        setLoadingFeed(false);
      },
      () => {
        setLoadingFeed(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const totalPreVotes = stats.totalVotes;

  const batchStats = useMemo(() => {
    return BATCH_OPTIONS.map((label, idx) => ({
      label: label.replace(' Year', ''),
      count: stats[`b${idx}`] || 0,
    }));
  }, [stats]);

  const mirrorToGoogleSheet = (payload) => {
    if (!GOOGLE_SHEETS_PREVOTE_WEBHOOK_URL) return;
    fetch(GOOGLE_SHEETS_PREVOTE_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'prevote',
        ...payload,
        createdAt: new Date().toISOString(),
      }),
    }).catch(() => {
      // Never block user flow if sheet webhook fails
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter your full name (at least 2 characters).',
      });
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid email address (e.g. name@pwioi.com).',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const batchIndex = Math.max(0, BATCH_OPTIONS.indexOf(batch));

      if (isFirebaseConfigured && db) {
        const emailHash = await computeEmailHash(normalizedEmail);
        const voteRef = doc(db, 'prevotes', emailHash);
        const statsRef = doc(db, 'prevote_stats', 'summary');

        // Atomic Firestore transaction handles 300+ concurrent voters with 0 race conditions
        const assignedVoterNumber = await runTransaction(db, async (tx) => {
          const existingVote = await tx.get(voteRef);
          if (existingVote.exists()) {
            throw new Error('ALREADY_PRE_VOTED');
          }

          const statsSnap = await tx.get(statsRef);
          const curr = statsSnap.exists() ? statsSnap.data() : EMPTY_STATS;
          const nextTotal = (curr.totalVotes || 0) + 1;

          const bKey = `b${batchIndex}`;
          const nextStats = {
            totalVotes: nextTotal,
            b0: curr.b0 || 0,
            b1: curr.b1 || 0,
            b2: curr.b2 || 0,
            b3: curr.b3 || 0,
          };
          nextStats[bKey] += 1;

          tx.set(voteRef, {
            name: trimmedName,
            voterIdentifier: normalizedEmail,
            batch,
            voterNumber: nextTotal,
            createdAt: serverTimestamp(),
          });

          tx.set(statsRef, nextStats);
          return nextTotal;
        });

        mirrorToGoogleSheet({
          voterNumber: assignedVoterNumber,
          name: trimmedName,
          email: normalizedEmail,
          batch,
        });

        const confirmedReceipt = {
          voterNumber: assignedVoterNumber,
          name: trimmedName,
          email: normalizedEmail,
          batch,
        };
        setReceipt(confirmedReceipt);
        try {
          localStorage.setItem(LOCAL_RECEIPT_KEY, JSON.stringify(confirmedReceipt));
        } catch {
          // ignore storage errors
        }
        setBurstKey((prev) => prev + 1);
      } else {
        // Local browser fallback when Firebase .env keys are not yet configured
        const existing = readLocalPreVotes();
        const alreadyVoted = existing.some(
          (item) => item.voterIdentifier === normalizedEmail
        );

        if (alreadyVoted) {
          setStatusMessage({
            type: 'duplicate',
            text: 'Your pre-vote is already locked in! Thank you for the support.',
          });
          setIsSubmitting(false);
          return;
        }

        const voterNumber = existing.length + 1;
        const newEntry = {
          id: `local-${Date.now()}`,
          voterNumber,
          name: trimmedName,
          voterIdentifier: normalizedEmail,
          batch,
          createdAt: new Date().toISOString(),
        };
        const updated = [...existing, newEntry];
        try {
          localStorage.setItem(LOCAL_PREVOTES_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage errors
        }
        setStats(computeStatsFromLocalList(updated));

        mirrorToGoogleSheet({
          voterNumber,
          name: trimmedName,
          email: normalizedEmail,
          batch,
        });

        const confirmedReceipt = {
          voterNumber,
          name: trimmedName,
          email: normalizedEmail,
          batch,
        };
        setReceipt(confirmedReceipt);
        try {
          localStorage.setItem(LOCAL_RECEIPT_KEY, JSON.stringify(confirmedReceipt));
        } catch {
          // ignore storage errors
        }
        setBurstKey((prev) => prev + 1);
      }
    } catch (err) {
      const code = err?.code || '';
      if (
        err?.message === 'ALREADY_PRE_VOTED' ||
        code === 'permission-denied' ||
        code === 'already-exists'
      ) {
        setStatusMessage({
          type: 'duplicate',
          text: 'Your pre-vote is already locked in! Thank you for the support.',
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: 'Could not lock in your pre-vote right now. Please try again in a moment.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadIcs = () => {
    downloadElectionIcs();
    setIcsDownloaded(true);
    setTimeout(() => setIcsDownloaded(false), 3000);
  };

  const handleCopyQrLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(preVoteShareUrl);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedQrLink(true);
    setTimeout(() => setCopiedQrLink(false), 2400);
  };

  const handleDownloadQrPng = () => {
    const canvas = qrCanvasWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = 'pwioi-prevote-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDemoReceipt = () => {
    setReceipt(null);
    setName('');
    setEmail('');
    setStatusMessage(null);
    try {
      localStorage.removeItem(LOCAL_RECEIPT_KEY);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <section id="prevote" className="px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-5xl mx-auto">
        {/* Outer Gradient Accent Border */}
        <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-[#3B82F6]/55 via-white/15 to-[#F59E0B]/55 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
          <div className="relative rounded-[23px] bg-[#0C0D14]/95 backdrop-blur-xl p-5 sm:p-8 lg:p-10 overflow-hidden">
            {/* Ambient radial spotlights */}
            <div className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-[#3B82F6]/15 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-[#F59E0B]/12 blur-[100px]" />

            {/* Top Disclaimer & Heading */}
            <div className="relative z-10 text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/15 text-[11px] sm:text-xs font-medium text-white/75 mb-4">
                <Info className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span>
                  Unofficial Campus Pre-Vote Pledge • Helps us gauge support ahead of elections.
                </span>
              </div>

              <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
                Cast Your{' '}
                <span className="bg-gradient-to-r from-[#60A5FA] via-white to-[#F59E0B] bg-clip-text text-transparent">
                  Pre-Vote
                </span>
              </h2>
              <p className="text-sm sm:text-base text-white/65 mt-2">
                Pledge your advance support with your email or scan the QR code below.
              </p>
            </div>

            {/* 2-Column Content: Live Pulse + QR Card | Form / Receipt */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* LEFT: Live Pre-Vote Pulse + QR Scanner Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="glass-card rounded-2xl p-5 sm:p-6 border border-white/10 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#60A5FA] mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Live Pre-Vote Pulse</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display font-extrabold text-3xl sm:text-4xl text-white tabular-nums">
                          {loadingFeed ? '—' : totalPreVotes}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-white/75">
                          Pre-Votes Locked In
                        </span>
                      </div>
                    </div>

                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B82F6]/20 to-[#F59E0B]/20 border border-white/15 flex items-center justify-center text-[#F59E0B] shrink-0">
                      <Users className="w-5 h-5" />
                    </span>
                  </div>

                  {!isFirebaseConfigured && (
                    <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 px-3 py-2 text-[11px] text-[#FBBF24] leading-snug">
                      Local preview mode active. Add Firebase keys to <code className="font-mono">.env</code> to sync 300+ live student votes across devices.
                    </div>
                  )}

                  {/* Batch Breakdown Mini Pills */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {batchStats.map((b) => (
                      <div
                        key={b.label}
                        className="rounded-xl bg-white/[0.03] border border-white/10 px-2 py-2 text-center"
                      >
                        <div className="text-xs font-extrabold text-white tabular-nums">
                          {b.count}
                        </div>
                        <div className="text-[10px] text-white/50 truncate">{b.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-[11px] text-white/50">
                    <Lock className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                    <span>1 pre-vote per unique email. Emails are kept private.</span>
                  </div>
                </div>

                {/* Scan QR Code to Pre-Vote Card */}
                <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    aria-label="Enlarge Pre-Vote QR Code"
                    ref={qrCanvasWrapperRef}
                    className="shrink-0 bg-white p-2 rounded-xl shadow-md hover:scale-105 transition-transform cursor-pointer"
                  >
                    <QRCodeCanvas
                      value={preVoteShareUrl}
                      size={84}
                      bgColor="#FFFFFF"
                      fgColor="#0A0A0F"
                      level="M"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-0.5">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Scan to Pre-Vote</span>
                    </div>
                    <p className="text-xs text-white/70 leading-snug mb-2.5">
                      Let any student scan this QR on phone to open &amp; submit right away.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyQrLink}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] font-semibold text-white/85 cursor-pointer transition-colors"
                      >
                        {copiedQrLink ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-[#60A5FA]" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadQrPng}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 border border-[#3B82F6]/35 text-[11px] font-semibold text-[#93C5FD] cursor-pointer transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>Save QR</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Pre-Vote Form OR Confirmation Receipt */}
              <div className="lg:col-span-7 relative">
                <PreVoteConfetti burstKey={burstKey} />

                <AnimatePresence mode="wait">
                  {receipt ? (
                    <motion.div
                      key="receipt"
                      initial={{ opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className="glass-card rounded-2xl p-6 sm:p-8 border border-emerald-400/35 bg-gradient-to-b from-emerald-500/[0.07] to-white/[0.03]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Pre-Vote Confirmed</span>
                        </div>
                        <span className="px-3 py-1 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-xs font-extrabold text-[#FBBF24] tabular-nums">
                          Pre-Voter #{receipt.voterNumber}
                        </span>
                      </div>

                      <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white mb-2">
                        Thank you, {receipt.name}!
                      </h3>
                      <p className="text-sm text-white/70 leading-relaxed mb-6">
                        Your pre-vote pledge for <span className="text-white font-semibold">Sanskar Mehrotra</span> is locked in. Don&apos;t forget to cast your official ballot on Election Day!
                      </p>

                      <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 mb-6">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-white/45 mb-1">
                          School &amp; Batch
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {receipt.batch}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <button
                          type="button"
                          onClick={handleDownloadIcs}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 text-white font-display font-bold text-sm transition-all shadow-[0_0_24px_rgba(59,130,246,0.35)] active:scale-[0.98] cursor-pointer"
                        >
                          {icsDownloaded ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-300" />
                              <span>Calendar Reminder Saved (.ics)</span>
                            </>
                          ) : (
                            <>
                              <CalendarPlus className="w-4 h-4" />
                              <span>Remind Me on Election Day</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowQrModal(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl glass-card border border-white/15 hover:bg-white/[0.08] text-white font-semibold text-sm transition-colors cursor-pointer"
                        >
                          <QrCode className="w-4 h-4 text-[#F59E0B]" />
                          <span>Share QR</span>
                        </button>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/45">
                        <span>Registered: {receipt.email || 'Verified'}</span>
                        <button
                          type="button"
                          onClick={handleResetDemoReceipt}
                          className="text-white/60 hover:text-white underline cursor-pointer"
                        >
                          Submit for another email
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      onSubmit={handleSubmit}
                      className="glass-card rounded-2xl p-5 sm:p-7 border border-white/10 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Full Name */}
                        <div>
                          <label
                            htmlFor="prevote-name"
                            className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1.5"
                          >
                            Full Name <span className="text-[#F59E0B]">*</span>
                          </label>
                          <input
                            id="prevote-name"
                            type="text"
                            required
                            maxLength={80}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Ananya Sharma"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#3B82F6]/60 transition-colors"
                          />
                        </div>

                        {/* Email Address */}
                        <div>
                          <label
                            htmlFor="prevote-email"
                            className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1.5"
                          >
                            Student Email <span className="text-[#F59E0B]">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-white/35 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              id="prevote-email"
                              type="email"
                              autoComplete="email"
                              required
                              maxLength={120}
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@pwioi.com"
                              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#3B82F6]/60 transition-colors"
                            />
                          </div>
                        </div>
                      </div>

                      {/* School & Batch Dropdown */}
                      <div>
                        <label
                          htmlFor="prevote-batch"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1.5"
                        >
                          School &amp; Batch <span className="text-[#F59E0B]">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id="prevote-batch"
                            value={batch}
                            onChange={(e) => setBatch(e.target.value)}
                            className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-[#121420] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]/60 transition-colors cursor-pointer"
                          >
                            {BATCH_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-[#121420] text-white">
                                {opt}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-white/50 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Status / Duplicate Banner */}
                      <AnimatePresence>
                        {statusMessage && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2.5 border ${
                              statusMessage.type === 'duplicate'
                                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FBBF24]'
                                : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            <span>{statusMessage.text}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Submit Button */}
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileTap={{ scale: 0.98 }}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#2563EB] to-[#F59E0B] hover:brightness-110 disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base transition-all shadow-[0_0_28px_rgba(59,130,246,0.38)] cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Locking In Pre-Vote...</span>
                          </>
                        ) : (
                          <>
                            <Vote className="w-4 h-4" />
                            <span>Lock In My Pre-Vote</span>
                            <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                          </>
                        )}
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Large Scannable QR Modal */}
      <AnimatePresence>
        {showQrModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQrModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl glass-card-strong border border-white/15 p-6 text-center shadow-2xl"
            >
              <h3 className="font-display font-bold text-lg text-white mb-1">
                Scan to Cast Your Pre-Vote
              </h3>
              <p className="text-xs text-white/60 mb-5">
                Sanskar Mehrotra • PW IOI Business Club VP
              </p>

              <div className="inline-block bg-white p-4 rounded-2xl shadow-lg mb-5">
                <QRCodeCanvas
                  value={preVoteShareUrl}
                  size={210}
                  bgColor="#FFFFFF"
                  fgColor="#0A0A0F"
                  level="H"
                />
              </div>

              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  className="px-4 py-2.5 rounded-xl glass-card border border-white/15 text-xs font-semibold text-white/85 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
