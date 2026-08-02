/**
 * CivicFlow — API client (demo adapter).
 *
 * Implements the Core API contract (§8.3) against a mock backend that
 * persists to localStorage, with simulated latency, so the whole app is fully
 * navigable and stateful today. The function names/URLs mirror the real
 * contract exactly:
 *
 *   POST   /api/reports            createReport
 *   GET    /api/reports            fetchReports
 *   PATCH  /api/reports/:id/status updateReportStatus
 *   POST   /api/reports/:id/reactions  addReaction
 *   GET    /api/news               (see newsClient.js)
 *   GET    /api/impact-stories     fetchImpactStories
 *   POST   /api/ai/classify        (see aiClient.js)
 *
 * INTEGRATION POINT: point the base URL at REACT_APP_API_URL and keep these
 * signatures; swap the bodies for fetch() calls.
 */

import { SEED_REPORTS, SEED_IMPACT_STORIES, DEMO_NOTICES, DEMO_ALERTS } from '../data/seed.js';
import { getEnv } from './env.js';
import { isFirebasePlaceholder } from './firebase.js';

const API_BASE = getEnv('REACT_APP_API_URL', 'https://api.civicflow.local');
const LS_KEY = 'civicflow.reports.v1';
const LS_STORIES = 'civicflow.stories.v1';

const latency = (ms = 320) => new Promise((r) => setTimeout(r, ms));

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable (private mode) — in-memory only */
  }
}

export function getReportsStore() {
  const seeded = readStore(LS_KEY, null);
  if (!seeded) {
    writeStore(LS_KEY, SEED_REPORTS);
    return SEED_REPORTS;
  }
  return seeded;
}

export function getStoriesStore() {
  return readStore(LS_STORIES, SEED_IMPACT_STORIES);
}

export function saveStoriesStore(stories) {
  writeStore(LS_STORIES, stories);
}


/** POST /api/reports */
export async function createReport(payload) {
  await latency(450);
  const reports = getReportsStore();
  const num = 1100 + reports.length + 1;
  const id = `CF-${num}`;
  const report = {
    id,
    status: 'new',
    priority: payload.priority || 'medium',
    category: payload.type || payload.sector || 'others',
    district: payload.district || 'Kathmandu',
    municipality: payload.municipality || '',
    ward: payload.ward || 1,
    lat: payload.lat,
    lng: payload.lng,
    place: payload.place || '',
    title: { en: payload.title, np: payload.title },
    description: { en: payload.description, np: payload.description },
    author: payload.author,
    reportedAt: new Date().toISOString(),
    support: 0,
    urgent: 0,
    saved: 0,
    views: 0,
    images: payload.attachments || [],
    privacy: payload.privacy || 'exact',
    assignedTo: null,
    ai: payload.ai || null,
    timeline: [
      {
        status: 'new',
        at: new Date().toISOString(),
        by: { en: 'Citizen', np: 'नागरिक' },
        note: { en: 'Report submitted.', np: 'रिपोर्ट पेश भयो।' },
      },
    ],
    comments: [],
  };
  reports.unshift(report);
  writeStore(LS_KEY, reports);
  return { reportId: id, status: 'new', createdAt: report.reportedAt, ok: true, baseUrl: API_BASE };
}

/**
 * Demo/staging fallback for Notices & Alerts (HARD BOUNDARY).
 * Only when REACT_APP_DEMO_FALLBACK_CONTENT !== 'false' AND the app is in demo
 * mode (Firebase placeholders). In production no content is ever invented —
 * an honest empty state is shown instead. Emergency content is never
 * auto-generated for real users.
 */
function demoFallbackEnabled() {
  return getEnv('REACT_APP_DEMO_FALLBACK_CONTENT', 'true') !== 'false' && isFirebasePlaceholder;
}

function ensureDemoFallback(reports) {
  if (!demoFallbackEnabled()) return reports;
  const hasNotice = reports.some((r) => r.kind === 'notice');
  const hasAlert = reports.some((r) => r.kind === 'alert');
  const extra = [];
  if (!hasNotice) extra.push(...DEMO_NOTICES);
  if (!hasAlert) extra.push(...DEMO_ALERTS);
  if (!extra.length) return reports;
  const merged = [...extra, ...reports];
  writeStore(LS_KEY, merged);
  return merged;
}

/** GET /api/reports — filters: district, sector, status, priority, sort, page, limit */
export async function fetchReports(filters = {}) {
  await latency(280);
  let reports = ensureDemoFallback(getReportsStore());
  const { district, sector, status, priority, q } = filters;
  if (district) reports = reports.filter((r) => r.district === district);
  if (sector) reports = reports.filter((r) => r.category === sector || r.ai?.sector === sector);
  if (status) reports = reports.filter((r) => r.status === status);
  if (priority) reports = reports.filter((r) => r.priority === priority);
  if (q) {
    const needle = q.toLowerCase();
    reports = reports.filter(
      (r) =>
        r.id.toLowerCase().includes(needle) ||
        r.title?.en?.toLowerCase().includes(needle) ||
        r.title?.np?.includes(q) ||
        r.place?.toLowerCase().includes(needle)
    );
  }
  return [...reports].sort(
    (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)
  );
}

/** GET /api/reports/:id */
export async function fetchReport(id) {
  await latency(220);
  return getReportsStore().find((r) => r.id.toLowerCase() === id.toLowerCase()) || null;
}

/** PATCH /api/reports/:id/status */
export async function updateReportStatus(id, { status, assignedTo, officialComment, targetDate, evidence }) {
  await latency(300);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  if (status) {
    report.status = status;
    if (status === 'resolved') report.resolvedAt = new Date().toISOString();
    report.timeline = report.timeline || [];
    report.timeline.push({
      status,
      at: new Date().toISOString(),
      by: { en: 'Government Official', np: 'सरकारी अधिकारी' },
      note: officialComment ? { en: officialComment, np: officialComment } : { en: 'Status updated.', np: 'स्थिति अपडेट गरियो।' },
    });
  }
  if (assignedTo) report.assignedTo = { en: assignedTo, np: assignedTo };
  if (targetDate) report.targetDate = targetDate;
  if (evidence?.length) report.images = [...(report.images || []), ...evidence];
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true, report };
}

/** POST /api/reports/:id/reactions — Support/Urgent/Agree/Disagree (+Save/Track) */
export async function addReaction(id, kind, value = true) {
  await latency(180);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  const delta = value ? 1 : -1;
  if (kind === 'support') report.support = Math.max(0, (report.support || 0) + delta);
  if (kind === 'urgent') report.urgent = Math.max(0, (report.urgent || 0) + delta);
  if (kind === 'agree') report.agree = Math.max(0, (report.agree || 0) + delta);
  if (kind === 'disagree') report.disagree = Math.max(0, (report.disagree || 0) + delta);
  if (kind === 'saved') report.saved = Math.max(0, (report.saved || 0) + (value ? 1 : -1));
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true, counts: { support: report.support, urgent: report.urgent } };
}

/** POST /api/reports/:id/comments (part of the tracking page) */
/**
 * PATCH /api/reports/:id/text — citizen edit of title/description/sector.
 * Per the edit policy: re-runs AI classification and resets to pending
 * verification; the original text is locked once an official has moved the
 * report past "New" (the UI enforces that, this only persists).
 */
export async function updateReportText(id, { title, description, category, ai }) {
  await latency(350);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  report.title = { en: title, np: title };
  report.description = { en: description, np: description };
  report.category = category;
  report.ai = { ...(report.ai || {}), ...ai, status: 'pending' }; // re-classified → pending verification
  report.edited = true;
  report.editedAt = new Date().toISOString();
  report.timeline = report.timeline || [];
  report.timeline.push({
    status: report.status,
    at: new Date().toISOString(),
    by: { en: 'Citizen (author)', np: 'नागरिक (लेखक)' },
    note: { en: 'Report edited by author — AI re-classified, pending verification.', np: 'लेखकद्वारा रिपोर्ट सम्पादित — एआई पुन: वर्गीकृत, प्रमाणीकरण बाँकी।' },
  });
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true, report };
}

/** DELETE /api/reports/:id — SOFT delete: hidden from public feeds, record + audit kept. */
export async function softDeleteReport(id, byName) {
  await latency(300);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  report.deleted = true;
  report.deletedAt = new Date().toISOString();
  report.timeline = report.timeline || [];
  report.timeline.push({
    status: report.status,
    at: new Date().toISOString(),
    by: { en: byName || 'Citizen (author)', np: byName || 'नागरिक (लेखक)' },
    note: { en: 'Deleted by author (soft delete — hidden from public feed, retained for audit).', np: 'लेखकद्वारा मेटियो (सफ्ट डिलिट — सार्वजनिक फिडबाट लुकाइयो, अडिटका लागि राखियो)।' },
  });
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true };
}

/**
 * POST /api/reports/:id/flags — citizen flag for moderation.
 * Routes into the EXISTING moderation/verifier queue (gov issue queue + audit
 * trail) — not a parallel moderation system.
 */
export async function flagReport(id, { reason, by }) {
  await latency(300);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  report.flags = report.flags || [];
  report.flags.push({ reason, by: by || { en: 'Citizen', np: 'नागरिक' }, at: new Date().toISOString() });
  report.timeline = report.timeline || [];
  report.timeline.push({
    status: report.status,
    at: new Date().toISOString(),
    by: by || { en: 'Citizen', np: 'नागरिक' },
    note: { en: `Flagged for moderation (${reason}).`, np: `मध्यस्थताका लागि फ्ल्याग गरियो (${reason})।` },
  });
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true, flags: report.flags.length };
}

export async function addComment(id, text, author) {
  await latency(240);
  const reports = getReportsStore();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found');
  const report = reports[idx];
  report.comments = report.comments || [];
  report.comments.push({
    id: `c-${Date.now()}`,
    author: author || { en: 'You', np: 'तपाईं' },
    at: new Date().toISOString(),
    text: { en: text, np: text },
  });
  reports[idx] = report;
  writeStore(LS_KEY, reports);
  return { ok: true };
}

/** GET /api/impact-stories */
export async function fetchImpactStories(filters = {}) {
  await latency(300);
  let stories = getStoriesStore();
  const { status } = filters;
  if (status) stories = stories.filter((s) => s.resolutionStatus === status || s.status === status);
  return stories;
}

/** POST /api/impact-stories/:id/approve (gov impact approval) */
export async function approveStory(id, { awardBadges = [] } = {}) {
  await latency(350);
  const stories = getStoriesStore();
  const idx = stories.findIndex((s) => s.id === id);
  if (idx > -1) {
    stories[idx].status = 'verified';
    stories[idx].verification = stories[idx].verification || {};
    stories[idx].verification.official = true;
    saveStoriesStore(stories);
  }
  return { ok: true, awarded: awardBadges };
}

