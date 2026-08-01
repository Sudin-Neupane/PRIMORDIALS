/**
 * CivicFlow — AI classification client (STUB).
 *
 * Implements the POST /api/ai/classify contract from the brief (§7.3 / 15.3):
 *   request:  { text, title, category?, lat?, lng?, attachments?, lang? }
 *   response: { sector, subcategory, priority, confidence, tags,
 *               responsibleUnit, duplicateCandidates, explanation,
 *               aiUnavailable?, status: 'auto'|'pending'|'manual' }
 *
 * Confidence thresholds (exact per brief):
 *   ≥ 0.85  non-sensitive          → auto-apply (status 'auto')
 *   0.50–0.84                      → pending suggestion (status 'pending')
 *   < 0.50                          → mandatory manual review (status 'manual')
 *   sensitive keywords / medical / legal / identity / disaster casualty claims
 *                                   → mandatory review regardless of confidence
 *
 * This file is a MOCK for demo purposes — clearly marked. Swap `mockClassify`
 * for a real fetch to AI_SERVICE_URL (see .env.example) later; keep the
 * response contract identical.
 */

import { SUGGEST_UNIT } from '../data/routing.js';

/** Keyword → sector heuristics used by the fallback rule classifier. */
const SECTOR_KEYWORDS = {
  road: ['pothole', 'road', 'bridge', 'street', 'footpath', 'culvert', 'highway', 'traffic', 'sidewalk', 'divider'],
  electricity: ['light', 'power', 'electric', 'transformer', 'wire', 'blackout', 'streetlight', 'voltage'],
  water: ['water', 'pipe', 'leak', 'tap', 'supply', 'kukl', 'tank', 'well', 'irrigation'],
  sanitation: ['drain', 'sewage', 'waste', 'garbage', 'toilet', 'sanitation', 'litter', 'smell'],
  environment: ['tree', 'forest', 'pollution', 'dump', 'landfill', 'erosion', 'river', 'flood', 'landslide', 'smoke', 'noise'],
  health: ['health', 'hospital', 'medicine', 'clinic', 'patient', 'blood', 'vaccine', 'ambulance'],
  education: ['school', 'college', 'library', 'classroom', 'student'],
  agriculture: ['farm', 'crop', 'irrigation', 'fertilizer', 'livestock', 'agriculture'],
  disaster: ['landslide', 'flood', 'earthquake', 'storm', 'fire', 'rescue', 'debris'],
};

const SENSITIVE_WORDS = ['home', 'house', 'shelter', 'child', 'minor', 'patient', 'medical', 'health', 'identity', 'nagrikta', 'legal', 'case', 'abuse', 'violence', 'casualty', 'death', 'blood'];

const PRIORITY_KEYWORDS = {
  critical: ['danger', 'life', 'death', 'collapse', 'fire', 'emergency', 'casualty', 'bleeding', 'gas leak'],
  high: ['urgent', 'risk', 'injured', 'damaging', 'severe', 'overflow', 'burst', 'blocked', 'unsafe'],
  medium: ['issue', 'broken', 'leak', 'delayed', 'disrupt'],
};

/** Deterministic pseudo-random so demos are stable per report text. */
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Rule-based fallback classifier (also used when "AI service" is down). */
export function ruleClassify(text = '', title = '', category = '') {
  const hay = `${title} ${text}`.toLowerCase();
  const hits = Object.entries(SECTOR_KEYWORDS).map(([sector, words]) => ({
    sector,
    count: words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0),
  }));
  hits.sort((a, b) => b.count - a.count);
  let sector = hits[0].count > 0 ? hits[0].sector : 'others';
  // Category (when user picked one) overrides keyword guessing unless text strongly suggests disaster.
  if (category && category !== 'others') sector = category;
  if (hay.includes('landslide') || hay.includes('flood') || hay.includes('earthquake')) sector = 'disaster';

  let priority = 'medium';
  if (PRIORITY_KEYWORDS.critical.some((w) => hay.includes(w))) priority = 'critical';
  else if (PRIORITY_KEYWORDS.high.some((w) => hay.includes(w))) priority = 'high';
  else if (PRIORITY_KEYWORDS.medium.some((w) => hay.includes(w))) priority = 'medium';
  else priority = 'low';

  const sensitive = SENSITIVE_WORDS.some((w) => hay.includes(w));
  const confidence = Math.min(0.94, 0.5 + (hits[0] ? hits[0].count * 0.08 : 0) + (hay.length > 40 ? 0.08 : 0));
  return {
    sector,
    subcategory: sector === 'road' ? 'road-surface' : sector,
    priority,
    confidence: Math.round(confidence * 100) / 100,
    sensitive,
    explanation: hay.split(/\s+/).filter((w) => w.length > 4).slice(0, 4),
  };
}

/** Mock "model" classifier returning plausible demo classifications. */
export function mockClassify(payload) {
  const { title = '', text = '', category = '', lat, lng } = payload;
  const hay = `${title} ${text}`.toLowerCase();
  const seed = hashSeed(hay || 'civicflow');

  const base = ruleClassify(text, title, category);
  // Add stable pseudo-random noise in the 0.5–0.96 range so demos exercise
  // every confidence band (auto / pending / manual).
  const jitter = 0.04 + ((seed % 47) / 470);
  let confidence = Math.min(0.97, Math.max(0.42, base.confidence + jitter));
  confidence = Math.round(confidence * 100) / 100;

  const sector = base.sector;
  const tags = hay
    .split(/[\s,.;:!?]+/)
    .filter((w) => w.length > 3 && !SENSITIVE_WORDS.includes(w))
    .slice(0, 4);

  let status = 'auto';
  if (base.sensitive || confidence < 0.5) status = 'manual';
  else if (confidence < 0.85) status = 'pending';

  return {
    sector,
    subcategory: `${sector}-auto`,
    priority: base.priority,
    confidence,
    tags: tags.length ? tags : [sector],
    responsibleUnit: SUGGEST_UNIT(sector, undefined),
    duplicateCandidates: [],
    explanation: base.explanation,
    sensitive: base.sensitive,
    status,
    aiUnavailable: false,
    model: 'civicflow-demo-rule-model',
  };
}

/**
 * POST /api/ai/classify — public entry point.
 * In demo mode this resolves with mockClassify after simulated latency.
 * Swap `aiUnavailable` to true (or throw) to exercise the fallback path.
 */
export async function classifyReport(payload) {
  // Simulated network latency
  await new Promise((r) => setTimeout(r, 600 + Math.random() * 500));

  // Uncomment to simulate an AI-service outage → rule fallback + ai_unavailable:
  // if (Math.random() < 0.15) { return { ...ruleClassify(...), aiUnavailable: true }; }

  return mockClassify(payload);
}
