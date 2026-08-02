# CivicFlow — API Contract

Version: 1.0 (demo build) · Base URL: `REACT_APP_API_URL` (placeholder `https://api.civicflow.local`)

This document defines the exact request/response shapes used by the frontend. The demo build satisfies this contract against a **mock adapter** (`src/services/api.js`, localStorage-backed, simulated latency) so every flow is functional today. Swap the adapter bodies for real `fetch` calls to your backend — the signatures below stay identical.

---

## 1. REST endpoints

### POST /api/reports — create a report
Request:
```jsonc
{
  "title": "Large pothole at Kalanki Chowk",
  "description": "…",
  "type": "road",                  // road | electricity | water | sanitation | environment | others
  "sector": "road",                // AI-resolved sector
  "district": "Kathmandu",
  "municipality": "Kathmandu Metropolitan City",
  "ward": 11,
  "lat": 27.7034,
  "lng": 85.2843,
  "attachments": ["IMG_001.jpg"],  // evidence file names/urls
  "priority": "high",              // critical | high | medium | low
  "privacy": "exact",              // exact | rounded
  "userId": "u-citizen-001"
}
```
Response:
```jsonc
{ "reportId": "CF-1101", "status": "new", "createdAt": "2026-08-01T…", "ok": true }
```

### GET /api/reports — list (filters)
Query: `district`, `sector`, `status` (`new|under-review|in-progress|resolved|rejected`), `priority`, `q`, `sort`, `page`, `limit`.
Response: `Report[]` (fields below).

### GET /api/reports/:id
Response: single `Report`.

**Report shape (shared):**
```jsonc
{
  "id": "CF-1042",
  "title": { "en": "…", "np": "…" },
  "description": { "en": "…", "np": "…" },
  "category": "road",
  "district": "Kathmandu", "municipality": "…", "ward": 11,
  "lat": 27.7034, "lng": 85.2843,
  "privacy": "exact",             // 'rounded' → public map shows coarseLocation()
  "priority": "high",
  "status": "in-progress",
  "author": { "name": {"en":"…","np":"…"}, "verified": true, "role": "citizen" },
  "reportedAt": "…", "resolvedAt": "…",
  "support": 214, "urgent": 58, "agree": 0, "disagree": 0, "saved": 37, "views": 1240,
  "images": ["/assets/img/report-pothole.jpg"],
  "assignedTo": {"en":"…","np":"…"}, "targetDate": "2026-08-14",
  "ai": { "sector":"road", "subcategory":"road-surface", "priority":"high",
          "confidence":0.93, "tags":["pothole"], "responsibleUnit":"…",
          "duplicateCandidates":[], "explanation":["pothole"], "status":"auto" },
  "timeline": [ { "status":"new", "at":"…", "by":{"en":"…","np":"…"}, "note":{"en":"…","np":"…"} } ],
  "comments": [ { "id":"c1", "author":{"en":"…","np":"…"}, "at":"…", "text":{"en":"…","np":"…"} } ]
}
```

### PATCH /api/reports/:id/status
Body: `{ "status"?, "assignedTo"?, "officialComment"?, "targetDate"?, "evidence"?: [url] }`
→ appends a timeline entry (public), triggers notifications, returns updated report.
Rejections MUST include a structured reason for points reversal (see §4).

### POST /api/reports/:id/reactions
Body: `{ "kind": "support" | "urgent" | "agree" | "disagree" | "saved", "value": true }`
Rules: rate-limited, verified users only, optimistic UI + realtime broadcast.
Response: `{ "ok": true, "counts": { "support": n, "urgent": n } }`

### POST /api/reports/:id/comments
Body: `{ "text": "…", "author": {"en":"…","np":"…"} }` → returns updated report.

### GET /api/news
Query: `source`, `district`, `sector`, `freshness` (`24h|72h|30d`), `page`, `limit`.
Response: `NewsItem[]`:
```jsonc
{ "id":"N1", "headline":{"en":"…","np":"…"}, "summary":{"en":"…","np":"…"},
  "source":{"en":"The Kathmandu Post","np":"…"}, "sourceUrl":"https://…",
  "publishedAt":"2026-07-28T08:30:00+05:45",
  "location":{"en":"Tatopani / Transport & Trade","np":"…"},
  "category":"transport", "relatedReportId":"CF-1014" }
```

### GET /api/impact-stories
Query: `status` (`verified`), filters. Response: `ImpactStory[]`:
```jsonc
{ "id":"IS-001", "reportId":"CF-1050", "status":"verified",
  "title":{"en":"…","np":"…"}, "location":{…}, "unit":{…},
  "resolvedAt":"2026-07-12", "reportDate":"…", "reportTitle":{…},
  "severity":{…}, "images":["before.jpg","after.jpg"],
  "verification":{ "official":true, "community":true, "note":{…} },
  "impact":{ "people":12000, "timeToResolve":{"en":"55 days","np":"५५ दिन"}, "hazard":{…} },
  "before":{…}, "after":{…}, "source":{…} }
```

### POST /api/impact-stories/:id/approve
Body: `{ "awardBadges": ["infrastructure-watch", …] }` → verifies + publishes story, awards badge credit.

---

## 2. AI classification — POST /api/ai/classify

Request:
```jsonc
{ "text": "…", "title": "…", "category": "road", "lat": 27.7, "lng": 85.3,
  "attachments": ["…"], "lang": "en" }
```
Response:
```jsonc
{ "sector":"road", "subcategory":"road-surface", "priority":"high",
  "confidence":0.93, "tags":["pothole","kalanki"],
  "responsibleUnit":"KMC Roads & Bridges Division",
  "duplicateCandidates":[], "explanation":["pothole","bus stop"],
  "sensitive":false, "status":"auto", "aiUnavailable":false, "model":"…" }
```

### Thresholds & human-in-the-loop (exact per brief §7.2)
| Confidence / condition | Behavior |
|---|---|
| ≥ 0.85 and non-sensitive | Auto-apply sector/priority (`status: "auto"`); officials may still correct |
| 0.50 – 0.84 | Pending suggestion (`status: "pending"`); requires verifier acceptance or edit |
| < 0.50 | Mandatory manual classification (`status: "manual"`) |
| Sensitive keywords, medical case, legal allegation, identity risk, disaster casualty claim | Mandatory review regardless of confidence |
| AI service unavailable | Rule/keyword fallback, `aiUnavailable: true`, submission keeps working |

Explainability: the `explanation` array exposes the top influencing phrases/metadata only — never hidden personal data.

---

## 3. Realtime — WS /ws/reports/:id (stub)

`src/services/realtimeClient.js` implements a mock emitter with the same event shape; swap for WebSocket/SSE later.

```jsonc
{ "type": "status"    | "reactions" | "comment" | "official-update",
  "payload": { "status": "in-progress" }  // or counts / comment / update
}
```
Notification triggers: report created · status/assignment updated · urgent threshold reached (moderation alert only — never auto-declares emergency) · impact evidence approved · new incident in followed district/sector.

---

## 4. Badge points & NCRS reversibility

Badge points and NCRS credit are **deducted** when a report is rejected for:
`fabrication` · `duplicate-abuse` · `manipulated-evidence` · `coordinated-false-engagement`
Rejection payload should carry `{ "reason": "<one of the above>", "note": "…" }` so the ledger can reverse credit deterministically (`src/data/badges.js` → `REVERSAL_REASONS`).

---

## 5. Security notes (demo)

- Rate-limit submission, reactions, comments, map actions, news ingestion, sensitive requests.
- Verification documents: encrypted, access-limited, deleted per retention policy (stub in this build).
- Medical, blood, donor, legal, casualty requests always require manual human confirmation.
- No real credentials anywhere; `.env.example` placeholders only.
