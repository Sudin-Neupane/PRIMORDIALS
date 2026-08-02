# CivicFlow — News & Incident Feed: Source Policy

Version: 1.0 (demo) · Status: **integration point — real adapters pending** (see `src/services/newsClient.js`)

## 1. Policy (from the brief, §6.10)

- The News & Updates area must contain **real, source-labelled, recent** incidents from Nepal.
- The backend ingests **approved RSS/API feeds and official notices**, normalizes location/category/date, removes duplicates, and sorts primarily by recency and public relevance.
- Prioritize content from the **last 24–72 hours**; then the most recent unresolved civic incidents from the **last 30 days**.
- Use **established Nepal news publishers and official agencies**.
- Every card must show **source, published time, and a link to the original item**.
- **Do not copy full articles** — store a short normalized summary, headline, category, location, timestamp, source metadata.
- Keep news **separate from citizen reports** visually and technically. A news item may link to a related CivicFlow report but can never automatically become one.
- Refresh on a scheduled backend job; expose manual refresh/moderation controls to authorized staff (see `/gov/news`).
- **Never fabricate incidents.** The 5 seeds below are the only news content in this build.

## 2. Seed items shipped (as of 1 August 2026)

| ID | Date | Location / category | Paraphrased incident | Source |
|----|------|---------------------|----------------------|--------|
| N1 | 28 Jul 2026 | Tatopani / transport & trade | Major Nepal–China trade routes not fully operational; landslides continued to affect the Tatopani route. | The Kathmandu Post |
| N2 | 26 Jul 2026 | Multiple provinces / roads | Floods and landslides disrupted traffic on the BP, Kanti, Araniko, Mechi and other highways. | OnlineKhabar English |
| N3 | 23 Jul 2026 | Dolakha / flood risk | River erosion threatened settlements; flood damage cut a key road connection. | The Kathmandu Post |
| N4 | 15 Jul 2026 | Taudaha, Kirtipur / erosion | Bagmati River erosion put nearby homes and the Taudaha area at increasing risk. | OnlineKhabar English / RSS |
| N5 | 3 Jul 2026 | Kathmandu Valley / water | Melamchi water supply temporarily suspended after high turbidity at the source. | OnlineKhabar English / RSS |

Source links (seed placeholders point to publisher homepages; the live adapters must point to the exact articles):
- The Kathmandu Post — https://kathmandupost.com
- OnlineKhabar English — https://english.onlinekhabar.com
- RSS: Rastriya Samachar Samiti (RSS) feed — https://rss.org.np (aggregator)

## 3. Approved publisher/agency list (proposed for Phase 2 — needs approval)

| Publisher / agency | Type | Feed method |
|---|---|---|
| The Kathmandu Post | National newspaper | RSS / API |
| OnlineKhabar (English) | National news portal | RSS / API |
| Rastriya Samachar Samiti (RSS) | State news agency | RSS |
| Nepal News | National news portal | RSS |
| Gorkhapatra | National daily (official) | RSS |
| National Disaster Risk Reduction & Management Authority (NDRRMA) | Official agency | Official notices / API |
| Nepal Police / Nepal Army press releases | Official agency | Official notices |
| Nepal Electricity Authority (NEA) | Utility | Official notices |
| KUKL (Kathmandu Upatyaka Khanepani Limited) | Utility | Official notices |

## 4. Refresh schedule (placeholder)

`REACT_APP_NEWS_REFRESH_MINUTES=30` (default). Production target: fetch every 15–30 min, dedupe by normalized headline + source + date, moderate via `/gov/news`.

## 5. Moderation rules (implemented in `/gov/news`)

- Approve/reject source adapters.
- Mark stale items (age beyond freshness window) and remove duplicates.
- Removed items are hidden from the public feed immediately; the moderation ledger keeps the decision.
- Published news never displays report status or citizen reputation.

## 6. Integration point

`src/services/newsClient.js` — `fetchNews()` currently returns the seeds with simulated latency. Replace with:

```js
const res = await fetch(`${API_BASE}/api/news?freshness=72h&page=1`);
return res.json(); // shape: { id, headline:{en,np}, summary:{en,np}, source:{en,np},
                   // sourceUrl, publishedAt, location:{en,np}, category, relatedReportId }
```

Keep the exact shape above so `NewsContext` / `NewsCard` need no changes.
