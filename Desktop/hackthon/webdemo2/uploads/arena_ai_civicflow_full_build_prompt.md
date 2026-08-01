# Prompt for Arena.ai — Build the Full CivicFlow Web Platform

I'm attaching the CivicFlow Refined Web Platform Brief (PDF), the supplied dashboard reference image, and the supplied 12-screen web reference image. These three documents are the single source of truth for this build. Implement the full, working, responsive web platform they describe — not a static mockup, a real navigable app with working interactions.

**Before you start building: review everything below, ask me any clarifying questions you have, and give me a short implementation plan (page order, component list, what you'll stub vs. build live) so I can confirm before you generate anything. Do not start full implementation until I say go.**

## 1. Product identity
- Product name is **CivicFlow** everywhere — in UI copy, headers, code, sample domains, file names, and asset filenames. Remove all "HamroGunassoo" references from anything you generate; this brief fully supersedes that earlier mobile-first draft.
- Tagline/hero copy: "Together, we can make Nepal better." (per the dashboard reference).
- Bilingual throughout: Nepali (Noto Sans Devanagari) + English (Inter), with a language selector in the top header.

## 2. Platform & canonical layout
- This is a **responsive web platform**, desktop/laptop-first, not a mobile app with a bottom nav. Mobile web is a supported fallback, not the primary target.
- Use the supplied dashboard image as the literal canonical layout for the Home/Dashboard page: persistent left sidebar, top header (logo, global search, Home/Reports/Track/Analytics/Impact/About nav, language selector, notification bell, user avatar), central content column, right utility rail, footer.
- Breakpoints exactly as specified: ≥1280px full 3-column layout (12-col grid, ~1440px max width); 1024–1279px right rail collapses to cards/slide-out; 768–1023px collapsible sidebar, scrollable tables with sticky headers; <768px single-column mobile web.

## 3. The 12 required pages
Build all 12 pages from the reference image, each with real working states (loading skeleton, empty state, validation error, success, permission-denied where relevant):

1. **Dashboard (Home)** — hero with search + 3 location cards (Kathmandu/Pokhara/Jhapa with report counts), Recent Reports list, "How It Works" 5-step strip, Impact Stories row, right rail (Track Your Report, Most Voted Issues, Impact Overview donut chart, Government Dashboards links).
2. **Raise Your Voice – Select Type** — 6 category cards (Road & Infrastructure, Electricity, Water Supply, Sanitation, Environment, Others) + guidelines panel + "Need Help?" panel; step indicator 1/4.
3. **Raise Your Voice – Describe Issue** — title, description, priority dropdown, photo/video upload (multi-file), tips panel; step 2/4.
4. **Raise Your Voice – Select Location** — Leaflet map with CARTO Voyager tiles, location search, draggable marker, selected-location summary card, location tips panel; step 3/4.
5. **Raise Your Voice – Review & Submit** — exact live report-card preview (must visually match how it'll appear in the feed once submitted) + "After Submission" info panel + Submit button; step 4/4.
6. **My Reports** — filterable/paginated table (All/In Progress/Under Review/Resolved/Rejected tabs with counts), columns: ID, Issue, Location, Status, Reported On.
7. **Report Detail (Tracking)** — full description, photo gallery, map pin, status pill, priority, location, updates/timeline log, comment box, Share + Add Comment actions.
8. **Analytics** — date range + location filters, 4 summary stat cards, Reports by Category donut, Reports Trend line chart, Reports by District bar chart, Resolution Rate radial.
9. **Impact Stories** — All/Resolved/In Progress tabs, before/after story cards with status pill, title, location, timestamp, "Load More."
10. **Help & Support** — search bar, Popular Articles list (chevron rows), "How can we help?" panel with icon-based quick topics, live chat CTA ("Start Chat").
11. **Medical Directory** — search, filter chips (All/Hospitals/Emergency/Blood Bank/Medicine), hospital cards with 24/7 Emergency + ICU Available badges and "View Details," separate Emergency Contacts panel (Police/Ambulance/Fire Brigade/Women Helpline/Child Helpline) and Blood Banks panel.
12. **Profile & Settings** — tabs (Profile/Settings/Notifications/Badges/Security), personal info form, stats (Reports/Resolved/Points), Level + reputation label, Badges Earned grid with "View All Badges" link.

## 4. Design tokens (use exactly)
```
--color-citizen: #1976D2
--color-government: #2E7D32
--bg-neutral: #F5F7FA
--surface: #FFFFFF
--text-primary: #212121
--text-secondary: #616161
--status-new: #0288D1
--status-review: #FBC02D
--status-progress: #FB8C00
--status-resolved: #388E3C
--status-rejected: #D32F2F
--reaction-support: #1976D2
--reaction-urgent: #D32F2F
```
Typography: Inter (Latin) + Noto Sans Devanagari (Nepali), 14–16px body, 12–14px metadata, 20/24/28/32px headings, 40px+ hero. 12-column grid, 8px spacing increments, 24px gutters, 44px minimum click targets, visible keyboard focus states.

## 5. Map integration
- Leaflet.js + CARTO/CartoDB Voyager tiles on OpenStreetMap data, with visible attribution on every map view.
- Click/touch captures lat/lng, drops a draggable `L.marker`, supports place search, and shows a custom tooltip/popup on click with report info + Support/Urgent/Save/Track actions.
- Reject coordinates outside Nepal (unless explicitly a border-route/national-service report).
- Sensitive-location rule: round/shift coordinates on the public map for reports near homes/shelters/health cases/minors — implement this as a visible privacy toggle in the Review & Submit step, defaulting appropriately based on category (e.g. Health category defaults to rounded location).

## 6. Citizen Honour Badges + NCRS
Reuse the full badge system already specced separately (20 core badges across 3 categories, 4 progressive levels — Beginner/Active/Elite/Iconic — 6 Prestige badges, and the National Civic Reputation Score based on Verified Reports, Volunteer Hours, Community Endorsements, Accuracy & Quality, Issue-Resolution Impact, Participation). Surface it via:
- `BadgeGallery` component + `NCRSPanel` component, both reachable from the Profile & Settings "Badges" tab.
- A compact "Badges Earned" preview grid + Level label already visible in the left sidebar mini-profile card and the Profile page header, per the reference images.
- Badge points must be reversible: if a report is later rejected for fabrication, duplicate abuse, manipulated evidence, or coordinated false engagement, deduct the associated points/credit.

## 7. Impact Stories (before/after)
- Each story records: Before (original report title, date, location, coordinates, description, evidence, severity, initial status), Action (assigned authority, updates, work order/response evidence, timeline), After (completion photo/video from a comparable viewpoint, completion date, final official statement), Verification (official approval + community confirmation), Impact (people served, hazard removed, time to resolution, related badge credit).
- Desktop: side-by-side or draggable-divider before/after comparison. Mobile: two stacked panels. Never imply resolution until evidence is approved.

## 8. Live Nepal news & incident feed
- Build a `NewsCard` component and `News & Updates` panel, visually and technically separate from citizen `ReportCard`s (news never shows report status or citizen reputation).
- Since a real news ingestion pipeline (RSS/API adapters) is a backend integration I'll wire up myself later, **use the 5 real seed examples from Section 6.11 of the brief as static seed data for now** (Tatopani trade routes, multi-province flood/landslide highway disruption, Dolakha river erosion, Taudaha/Bagmati erosion, Melamchi water suspension) — each showing source, publication date, and a "View Source" link exactly as the brief specifies. Leave a clearly marked integration point (`services/newsClient.js`) where I can later plug in a real feed.
- Use the 3 real Impact Story seed examples from Section 6.12 (Dumre–Beshisahar road, Uttargaya/Rasuwa irrigation, Kaligandaki Corridor landslide) as seed Impact Stories.

## 9. AI classification — stub for now
- Implement the `POST /api/ai/classify` contract exactly as specified in Section 7.3 of the brief (request/response shape, confidence thresholds: ≥0.85 auto-apply, 0.50–0.84 pending-verification, <0.50 or sensitive keywords → mandatory manual review).
- Since the real AI service isn't ready yet, build this as a **mocked/stubbed client** in `services/aiClient.js` that returns plausible fake classifications (sector, priority, confidence, tags) for demo purposes, clearly commented as a placeholder so I can swap in the real model endpoint later.

## 10. Authentication — Firebase, code only, no real keys
- I will handle login/signup myself using **Firebase Authentication** and will supply my own Firebase project keys later.
- Build the full `AuthContext`, login page, signup page, and verification-pending page **UI and logic scaffolding** using the Firebase JS SDK (`firebase/auth`), but:
  - Use a placeholder `firebaseConfig` object with clearly fake values and a comment marking exactly where I paste my real config.
  - Implement real calls (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `onAuthStateChanged`, sign-out, password reset) against the SDK so the logic works the moment I drop in real keys — don't fake the auth flow with local state only.
  - Include the Nagrikta/government-ID upload step in the signup flow as a form (file upload UI), storing the file reference in app state — actual encrypted storage/verification backend is out of scope for this pass and can stay a stub.
  - Do not include any real API keys, service account credentials, or production Firebase project IDs anywhere in the code or `.env.example` — placeholders only, per the brief's Section 9.3 rule.

## 11. Image & video generation (you generate these)
- Generate all demo visual assets needed across the app: report cover photos (potholes, streetlights, water infrastructure, sanitation, health posts, schools, environmental hazards — matching each seed report's category/location), hospital exterior photos for the Medical Directory, before/after photo pairs for Impact Stories, and badge artwork (20 core + 6 prestige, at all 4 levels where applicable) as individual SVG/PNG assets per Section 9.1 of the brief.
- If your tooling supports short video generation, produce one short looping hero/ambient background clip or demo walkthrough clip if useful for the dashboard hero or a "How It Works" explainer — optional, not required if it adds excessive scope.
- Clearly watermark all generated demo images ("Demo asset") so nothing is mistaken for a real photo of a real place, hospital, or person.
- **Ask me before generating a large batch of images/video** if the total asset count is large enough to be a meaningfully separate cost/time step — a quick confirmation is fine, not a full stop.

## 12. Folder structure (use exactly, per Section 8.2)
```
src/
├── layouts/       PublicLayout, CitizenLayout, GovernmentLayout, AuthLayout
├── pages/         DashboardHome, RaiseVoiceType, RaiseVoiceDetails, RaiseVoiceLocation,
│                  RaiseVoiceReview, MyReports, ReportDetail, Analytics, ImpactStories,
│                  HelpSupport, MedicalDirectory, ProfileSettings
├── components/    TopHeader, LeftSidebar, RightUtilityRail, ReportCard, NewsCard,
│                  ImpactStoryCard, BeforeAfterCompare, LeafletIssueMap, MarkerPopup,
│                  StatusTimeline, ReactionButtons, ReportTable, BadgeGallery, NCRSPanel
├── context/       AuthContext, LanguageContext, ReportContext, MapContext, NewsContext,
│                  DashboardContext
├── services/      api.js, newsClient.js, mapHelpers.js, realtimeClient.js, aiClient.js,
│                  analytics.js
├── styles/        tokens.css, responsive.css
└── App.jsx
```

## 13. Government side (build alongside, desktop-first)
- Overview (summary cards: New/Under Review/In Progress/Resolved/Rejected + trend %), Issue queue (filterable table: Assign/Update Status/Request Evidence/Comment/Merge Duplicate/Escalate), Item detail (evidence gallery, Leaflet map, routing history, AI tags/confidence, duplicate cluster, audit trail), Analytics (by category/district/ward/priority/status/unit/resolution time), Impact approval (before/after evidence compare + approve + award badges), News/source moderation.

## 14. What NOT to do
- Do not fabricate or hardcode fake "live" news beyond the 5 explicitly approved seed examples — no invented incidents.
- Do not put real credentials anywhere — Firebase config, AI service keys, SMTP, FCM, Sentry — all placeholders in `.env.example` per Section 9.3.
- Do not build a mobile-app-style bottom tab bar as the primary navigation — the sidebar + top header is canonical; a bottom dock is only a `<768px` fallback if you choose to add one.
- Do not skip accessibility: keyboard navigation, focus states, WCAG-AA contrast, screen-reader labels, and non-color-only urgency indicators on map markers are required, not optional polish.

## 15. Deliverable
- A working, deployable responsive web app covering all 12 citizen pages + the government dashboard views, with real routing, real Firebase-auth-ready login/signup, stubbed-but-functional AI classification, seeded real news/impact data, the full badge/NCRS system, and generated demo imagery throughout.
- `README.md`, `.env.example`, `api_contract.md`, `sample_data.csv`, `news_sources.md`, `badge_catalogue.json`, `bug_report_template.md`, `terms_demo.txt` in a `handoff/` folder per Section 9.2.
- Confirm the plan with me first, per the instruction at the top of this prompt, before generating the full build.
