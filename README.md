# Sanskar Mehrotra for Vice President — PW IOI Business Club

Mobile-first interactive election campaign website and standalone 5-slide presentation deck for **Sanskar Mehrotra** (1st Year, School of Technology) running for **Vice President of the Business Club** at **PW IOI (Physics Wallah Institute of Innovation), Noida Center**.

---

## Pages & Features

- **Home (`/`)**
  - Obsidian (`#0A0A0F`) glassmorphic UI with electric blue (`#3B82F6`) and warm gold (`#F59E0B`) accents.
  - Hero section with Sanskar's portrait (`public/images/sanskar-mehrotra.jpg`), animated kinetic tagline, and quick navigation cards.
  - Scroll-triggered **Impact Counters** (`5 Core Club Goals`, `6+ Club Events / Sem`, `100% Open Club Access`, `10+ Student Teams`).
- **FAQs (`/faqs`)**
  - Spring-animated FAQ accordion answering key student questions about background, inclusivity, and how pre-voting works.
- **Campus Idea Wall (`/ideas`)**
  - Interactive **Drop Your Club Idea** form and live feed with category filters (`All`, `Startup Ideas`, `Key Skills`, `Events`, `Connections`), **Newest / Top Voted** sorting, upvoting, **Firebase Firestore** real-time sync (`ideas` collection), optional **Google Sheets** webhook sync, and **1-click Excel (`.csv`) export**.
- **Cast Your Pre-Vote (`/prevote` or `/#prevote`)**
  - Scalable email-based pre-vote pledge backed by atomic **Firebase Firestore** transactions (`prevotes` + `prevote_stats/summary`) for 300+ concurrent entries with SHA-256 email hashing to enforce 1 pre-vote per student.
  - Built-in scannable & downloadable **QR Code** (`qrcode.react`) and instant confirmation receipt with **Remind Me on Election Day** (`.ics` calendar download).
- **Standalone 5-Slide Presentation (`/deck.html`)**
  - Separate minimal **Editorial Light Keynote UI** (`#F6F5F0` paper canvas, `#FFFFFF` slide stage) with keyboard (`ArrowLeft`, `ArrowRight`, `Space`, `1`–`5`), swipe gestures, auto-play toggle, and final-slide audio autoplay (`public/audio/campaign-anthem.m4a`).
- **Floating Campaign Audio Player**
  - Persistent glassmorphic audio dock (`MusicPlayer.jsx`) with play/pause, mute, scrubbable progress bar, and minimize toggle across pages.

---

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide Icons, `qrcode.react`
- **Database & Rules**: Firebase Firestore (`src/lib/firebase.js`, `firestore.rules`)
- **Spreadsheet Sync**: Google Apps Script Web App (`google-apps-script.js`) & client-side UTF-8 `.csv` export

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional for Local Preview)

Copy `.env.example` to `.env` and fill in your Firebase and/or Google Sheets Web App URL:

```bash
cp .env.example .env
```

> **Note:** Without `.env` credentials, the **Campus Idea Wall** and **Cast Your Pre-Vote** pages automatically run in local browser mode (`localStorage`) so everything remains testable locally.

### 3. Run Development Server

```bash
npm run dev
```

- Main site: `http://localhost:5173/`
- Standalone 5-slide deck: `http://localhost:5173/deck.html`

### 4. Production Build

```bash
npm run build
```

Outputs multi-page production assets into `dist/index.html` and `dist/deck.html`.

---

## Google Sheets Sync Setup (Optional)

1. Open Google Sheets and create a new spreadsheet.
2. Open **Extensions → Apps Script** and paste the contents of `google-apps-script.js`.
3. Click **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`).
4. Add the generated Web App URL to `.env` as `VITE_GOOGLE_SHEETS_WEBHOOK_URL` (Ideas) and/or `VITE_GOOGLE_SHEETS_PREVOTE_WEBHOOK_URL` (Pre-Votes).

---

## Firebase Firestore Setup (Optional)

Deploy `firestore.rules` to your Firebase project to enforce:
- 1 pre-vote per SHA-256 hashed student email (`prevotes/{voteHash}`), blocking collection scraping (`allow list: if false;`) and client edits/deletions.
- Atomic aggregate counters in `prevote_stats/summary`.
- Public reads, validated creates, and `±1` vote increments on `ideas/{ideaId}`.

---

## Deploy on Vercel

This repository is pre-configured for Vercel via `vercel.json`:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Routing**: Rewrites `/deck` to `deck.html` and client routes (`/`, `/faqs`, `/ideas`, `/prevote`) to `index.html`.

1. Go to [Vercel](https://vercel.com/new) and import `adityaZ-dev/SANSKAR-MANIFESTO-by-adi-`.
2. *(Optional)* Add your `.env.example` variables (`VITE_FIREBASE_*`, `VITE_GOOGLE_SHEETS_*`) under **Settings → Environment Variables**.
3. Click **Deploy**.

---

## Project Structure

```text
├── vercel.json                # Vercel SPA/multi-page rewrites & asset caching headers
├── deck.html                  # Standalone 5-slide presentation HTML entry
├── index.html                 # Main campaign website HTML entry
├── firestore.rules            # Firestore security rules (prevotes, prevote_stats, ideas)
├── google-apps-script.js      # Google Sheets Web App sync script
├── public/
│   ├── audio/campaign-anthem.m4a
│   └── images/
│       ├── sanskar-mehrotra.jpg
│       └── vote-counts.jpg
└── src/
    ├── App.jsx                # Client-side multi-page router (/, /faqs, /ideas, /prevote)
    ├── deckMain.jsx           # Standalone entry for /deck.html
    ├── lib/firebase.js        # Firebase initialization & webhook config
    ├── data/campaignData.js   # Navigation, metrics, 5 goals, FAQs, seed ideas
    └── components/
        ├── ElectionDeck.jsx   # Standalone 5-slide Editorial Keynote presentation
        ├── FaqAccordion.jsx   # FAQs page
        ├── Hero.jsx           # Home hero section
        ├── IdeaWall.jsx       # Dynamic Campus Idea Wall + Excel export
        ├── ImpactCounters.jsx # Animated impact counters
        ├── MusicPlayer.jsx    # Floating audio player dock
        ├── Navbar.jsx         # Floating glassmorphic navigation bar
        ├── PreVoteSection.jsx # Dynamic email pre-vote + QR code + .ics receipt
        └── SupportCtaAndFooter.jsx
```
