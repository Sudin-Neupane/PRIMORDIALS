# CivicFlow — Bug Report Template

Use one entry per issue. Severity: **P1** (blocker / data loss) · **P2** (major feature broken) · **P3** (minor, workaround exists) · **P4** (cosmetic / polish).

---

## Bug report

**Title:** <!-- short, descriptive -->

**Severity:** P1 / P2 / P3 / P4
**Area:** Dashboard / Raise Your Voice / My Reports / Report Detail / Analytics / Impact / Help / Medical / Profile / Auth / Government / Map / News / Badges-NCRS / Other
**Language:** EN / NP
**Viewport:** ≥1280 / 1024–1279 / 768–1023 / <768

### Environment
- Browser + version:
- OS:
- Demo mode (Firebase placeholders)? Yes / No
- Report ID / route involved (if any):

### Reproduction
1. Go to …
2. Click …
3. …

### Expected behaviour
…

### Actual behaviour
…

### Evidence
- Console errors (paste):
- Screenshot / recording (attach):
- Steps count / support counts affected (if relevant):

### Impact & estimates
- User impact:
- Suggested fix (optional):
- Estimated effort: S / M / L
- Triage notes (who, when):

---

## Known limits in this demo build (not bugs)

- **Demo mode auth**: mock session until real Firebase keys are provided (`src/services/firebase.js`).
- **API layer**: localStorage-backed mock adapter (`src/services/api.js`) — no real backend persistence.
- **AI classification**: stub model (`src/services/aiClient.js`); thresholds are contract-exact but output is fake.
- **News feed**: only the 5 approved seeds; real RSS/API adapters pending (`src/services/newsClient.js`).
- **Image generation cap**: `hospital-jhapa.jpg` and the 3 impact before/after pairs are procedural labelled placeholders this pass — swap in AI photos next turn (session limit reached at 10).
- **Notifications / Saved / Community Votes**: implemented as drawers/panels per brief §17.3, not standalone routes.
- **Government routing directory**: static JSON stub (`src/data/routing.js`) for seeded districts.
- **Legal documents**: demo placeholders (`terms_demo.txt`).
