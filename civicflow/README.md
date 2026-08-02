# CivicFlow 🇳🇵

![CivicFlow — full lockup](public/assets/brand/logo-full.png)

**Together, we can make Nepal better.**

Bilingual (English/Nepali) civic-tech web platform — citizens report public issues, track them through an official pipeline, and see verified before/after Impact Stories.

- **Full docs:** [`handoff/README.md`](handoff/README.md) (build, run, deploy, env, architecture, stubs vs live)
- **Handoff package:** [`handoff/`](handoff/) — `api_contract.md`, `sample_data.csv`, `news_sources.md`, `badge_catalogue.json`, `bug_report_template.md`, `terms_demo.txt`, `.env.example`
- **Preview screenshots:** [`preview-shots/`](preview-shots/) (13 pages, desktop + mobile)

```bash
npm install
npm run dev     # http://localhost:5173
```

Demo accounts (demo mode): use the **demo citizen** or **demo government official** button on `/login`. Firebase auth activates automatically once real keys replace the placeholders in `src/services/firebase.js`.
