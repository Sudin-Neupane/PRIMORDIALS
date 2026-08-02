# CivicFlow

![CivicFlow — full lockup](../public/assets/brand/logo-full.png)

**Together, we can make Nepal better.**

CivicFlow is a bilingual (English / Nepali) civic-tech web platform connecting verified citizens, community moderators and government officials across Nepal. Citizens report public issues (roads, electricity, water, sanitation, environment, and more), plot them on a Leaflet map, track them through an official resolution pipeline, and see verified before/after **Impact Stories** once resolved.

This repository contains a **fully functional, navigable demo build**: all 12 citizen pages, 3 authentication pages, the government operations workspace (6 views), a working Raise Your Voice wizard with map capture, the complete Citizen Honour Badge + NCRS system, the 5 approved real news seeds, and the 3 approved impact-story seeds — plus the handoff package in `handoff/`.

> **Demo data & imagery notice:** All reports, profiles and photos are demo content. All imagery is AI-generated or procedural and watermarked **"Demo asset"** — nothing is a real photo of a real place, hospital or person. No real credentials appear anywhere.

---

## 1. Quick start

Requires **Node 18+** (Node 20 recommended).

```bash
npm install
npm run dev          # http://localhost:5173
```

Production build + preview:

```bash
npm run build        # outputs to dist/
npm run preview      # serves the production build
```

Headless smoke test (needs the preview server or dev server running):

```bash
npm run build && npm run preview &   # then:
node test-smoke.cjs                  # loads 21 routes in jsdom and reports errors
```

### Demo accounts (demo mode only — no real Firebase keys needed)

| Account | How |
|---|---|
| Demo citizen | Login page → **“Use demo citizen account”** (or sign up) |
| Demo government official | Login page → **“Use demo government official account”** → `/gov` |

While `src/services/firebase.js` contains placeholder keys, the app runs in **Demo Mode** (banner shown). Paste real Firebase config (or set `REACT_APP_FIREBASE_*` env vars) and the **real SDK auth calls** (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `onAuthStateChanged`, `sendPasswordResetEmail`, `signOut`, `sendEmailVerification`) activate automatically — no other code changes.

---

## 2. Pages & routing

### Citizen (12 pages)
| Route | Page |
|---|---|
| `/` | Dashboard (Home) — hero + search, location cards, Recent Reports, How It Works, Impact Stories, News panel, right rail |
| `/report/new/type` → `/describe` → `/location` → `/review` | Raise Your Voice — 4-step wizard |
| `/my-reports` | My Reports — filterable/paginated table |
| `/reports` , `/reports/:id` | Reports list · Report Detail (Tracking) |
| `/analytics` | Analytics — donut / line / bar / radial charts |
| `/impact` | Impact Stories — verified before/after |
| `/help` | Help & Support — search, articles, guided chat |
| `/medical` | Medical Directory — hospitals, emergency contacts, blood banks |
| `/profile` | Profile & Settings — 5 tabs + BadgeGallery + NCRS |

### Auth (3 pages) — AuthLayout
`/login` · `/signup` (with Nagrikta/government-ID upload step) · `/verify-pending`

### Government workspace (6 views) — GovernmentLayout
`/gov` (Overview) · `/gov/queue` (Issue queue) · `/gov/reports/:id` (Item detail) · `/gov/analytics` · `/gov/impact-approval` · `/gov/news` (News moderation)

### Other
`/news` (News & Updates list) · `/about` (About + legal placeholders) · `*` (404)

---

## 3. Architecture

Stack: **React 18 + Vite + React Router v6 + Context API · Leaflet.js + CARTO Voyager tiles · Recharts · Firebase JS SDK (scaffolding)**.

```
src/
├── layouts/      PublicLayout · CitizenLayout · GovernmentLayout · AuthLayout
├── pages/        DashboardHome, RaiseVoice{Type,Details,Location,Review},
│                 MyReports, ReportDetail, ReportsList, Analytics, ImpactStories,
│                 HelpSupport, MedicalDirectory, ProfileSettings, NewsList,
│                 AboutPage, Login, Signup, VerifyPending, NotFound, gov/* (6)
├── components/   TopHeader, LeftSidebar, RightUtilityRail, Footer, BottomDock,
│                 ReportCard, NewsCard, ImpactStoryCard, BeforeAfterCompare,
│                 LeafletIssueMap, MarkerPopup, StatusTimeline, ReactionButtons,
│                 ReportTable, BadgeGallery, BadgeIcon, NCRSPanel, Charts,
│                 MedicalComponents, StepIndicator, icons, common, Toast
├── context/      AuthContext, LanguageContext, ReportContext, MapContext,
│                 NewsContext, DashboardContext, DraftContext*
├── services/     api.js, newsClient.js, mapHelpers.js, realtimeClient.js,
│                 aiClient.js, analytics.js, firebase.js, env.js*
├── styles/       tokens.css, layout.css, components.css, responsive.css
└── App.jsx       (routes + providers)
```
\* `DraftContext` (wizard draft state) and `services/env.js` (env helper) are additive to the brief’s §8.2 structure — documented in code.

### Where things are stubbed vs live (per the brief)

| Area | Status | File |
|---|---|---|
| All pages, layouts, routing, states (loading/empty/error/success) | **Live** | `src/pages`, `src/layouts` |
| Leaflet click/drag/search capture, Nepal bounds, privacy rounding, popups | **Live** | `src/components/LeafletIssueMap.jsx`, `src/services/mapHelpers.js` |
| Badge system (20 core × 4 levels + 6 prestige), NCRS, reversible points | **Live** (data-driven) | `src/data/badges.js`, `src/components/Badge*.jsx`, `NCRSPanel.jsx` |
| AI classification | **Stub** (mock model + rule fallback, exact contract + thresholds) | `src/services/aiClient.js` |
| Firebase auth | **Scaffold** (real SDK calls, placeholder config) | `src/services/firebase.js`, `src/context/AuthContext.jsx` |
| News feed | **Stub** (5 approved seeds; integration point) | `src/services/newsClient.js`, `src/data/seed.js` |
| Impact stories | Seeded (3 real examples; approval flow in gov) | `src/data/seed.js`, `src/pages/gov/GovImpactApproval.jsx` |
| Gov routing directory | **Stub** (static JSON for seeded districts) | `src/data/routing.js` |
| Legal documents | Demo placeholders | `handoff/terms_demo.txt` |

### AI classification thresholds (`POST /api/ai/classify`)
- **≥ 0.85 & non-sensitive** → auto-apply (`status: "auto"`)
- **0.50–0.84** → pending suggestion (`status: "pending"`)
- **< 0.50** → mandatory manual review (`status: "manual"`)
- **Sensitive keywords / medical / legal / identity / disaster casualty** → mandatory review regardless of confidence
- AI service down → rule-based fallback with `aiUnavailable: true`; submission still works

See `handoff/api_contract.md` for the full contract.

---

## 4. Maps

- Leaflet + **CARTO Voyager** tiles on OpenStreetMap data, with provider + OSM attribution visible on every map.
- Click/tap a map to capture lat/lng → draggable marker → search refinement → popup with Support/Urgent/Save/Track.
- Coordinates **outside Nepal are rejected** (except explicit border-route reports).
- **Privacy rule:** sensitive categories (health / others-by-default) and the Review-step toggle switch public pins to rounded/shifted coordinates; officials retain the precise location (`services/mapHelpers.js`, `MapContext.publicCoordinates`).
- Graceful fallback tiles + manual entry when the tile service is unavailable.

---

## 5. Environment variables

Copy `.env.example` → `.env`. **Placeholders only — never commit real secrets.** When `REACT_APP_FIREBASE_*` values stop containing `YOUR_`, Firebase auth activates. The CARTO/OSM attribution string is configuration, not a secret, and must remain visible on the map.

---

## 6. News & impact source policy

- Only the **5 approved seed incidents** (28/26/23 Jul, 15/3 Jul 2026 — Tatopani, multi-province floods, Dolakha, Taudaha/Bagmati, Melamchi) are shipped; **no invented incidents**.
- Every card shows source, publication time and a **View Source** link; news is visually/technically separate from citizen reports (`NewsCard` vs `ReportCard`).
- Plug the real feed into `src/services/newsClient.js` (see comments + `handoff/news_sources.md`).
- Impact stories: only the 3 real seeds (Dumre–Beshisahar, Uttargaya/Rasuwa, Kaligandaki Corridor). They are published only after the government approval flow (`/gov/impact-approval`) — never implied resolved before approval.

---

## 7. Accessibility & responsive

- **Responsive breakpoints (exact):** ≥1280px full 3-column · 1024–1279px right rail collapses · 768–1023px collapsible sidebar, scrollable tables with sticky headers · <768px single column + optional bottom dock.
- WCAG-AA contrast, 44px minimum click targets, visible keyboard focus (`:focus-visible`), skip link, aria labels on interactive elements, non-color-only urgency indicators on map pins (icon + text), labelled before/after slider with keyboard controls, sr-only chart summaries, reduced-motion support.
- Bilingual EN/NP via `LanguageContext` (Inter + Noto Sans Devanagari); font stack switches on `data-lang`.

---

## 8. Deploy

Static build (no server required): `npm run build` → deploy `dist/` to Netlify/Vercel/Cloudflare Pages (SPA redirect to `index.html`). To enable real auth, set the Firebase env vars in your host’s environment. The mock API layer (`services/api.js`) persists to `localStorage`; point `REACT_APP_API_URL` at your backend later.

## 8.5 Preview screenshots

`preview-shots/` contains full-page screenshots of 13 key screens (desktop + mobile), captured from the real built app in headless Chromium.

## 9. Handoff package (`handoff/`)

| File | Contents |
|---|---|
| `README.md` | This document |
| `.env.example` | Placeholder environment variables |
| `api_contract.md` | REST + realtime contract, AI classify contract, thresholds |
| `sample_data.csv` | Reports, news, impact stories, profiles, badge metadata |
| `news_sources.md` | Approved sources, feed method, refresh, moderation rules |
| `badge_catalogue.json` | 20 core badges × 4 levels + 6 prestige + NCRS factors |
| `bug_report_template.md` | P1–P4 QA template |
| `terms_demo.txt` | Demo Terms / Privacy / Guidelines / attribution placeholders |

---

**CivicFlow** — demo build · © 2026 · Built for a better Nepal. 🇳🇵
