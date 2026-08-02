/**
 * Generates handoff/sample_data.csv from the actual seed data module so the
 * deliverable always matches the running app.
 */
import { writeFileSync } from 'node:fs';
import {
  SEED_REPORTS, SEED_NEWS, SEED_IMPACT_STORIES, SEED_PROFILE,
  SEED_HOSPITALS, SEED_EMERGENCY_CONTACTS, SEED_BLOOD_BANKS,
} from '../civicflow/src/data/seed.js';
import { CORE_BADGES, PRESTIGE_BADGES, BADGE_LEVELS, NCRS_FACTORS } from '../civicflow/src/data/badges.js';

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const q = (obj) => (obj && typeof obj === 'object' && 'en' in obj ? obj.en : obj);

const out = [];
out.push('# CivicFlow — sample_data.csv (generated from src/data/seed.js — keep in sync)');
out.push('# Sections: reports | news | impact_stories | profiles | badges | hospitals | emergency_contacts | blood_banks');

out.push('\n[reports]');
out.push('id,status,priority,category,district,municipality,ward,lat,lng,privacy,title_en,description_en,support,urgent,assigned_to,reported_at,resolved_at,ai_sector,ai_confidence,ai_status,images');
for (const r of SEED_REPORTS) {
  out.push([r.id, r.status, r.priority, r.category, r.district, r.municipality, r.ward, r.lat, r.lng, r.privacy,
    q(r.title), q(r.description), r.support, r.urgent, q(r.assignedTo), r.reportedAt, r.resolvedAt || '',
    r.ai?.sector, r.ai?.confidence, r.ai?.status, (r.images || []).join(';')].map(esc).join(','));
}

out.push('\n[news]');
out.push('id,headline_en,summary_en,source_en,source_url,published_at,location_en,category,related_report_id');
for (const n of SEED_NEWS) {
  out.push([n.id, q(n.headline), q(n.summary), q(n.source), n.sourceUrl, n.publishedAt, q(n.location), n.category, n.relatedReportId || ''].map(esc).join(','));
}

out.push('\n[impact_stories]');
out.push('id,report_id,status,title_en,location_en,unit_en,resolved_at,people_served,time_to_resolve_en,verification_official,verification_community,source_en,before_en,after_en');
for (const s of SEED_IMPACT_STORIES) {
  out.push([s.id, s.reportId, s.status, q(s.title), q(s.location), q(s.unit), s.resolvedAt, s.impact.people, q(s.impact.timeToResolve),
    s.verification.official, s.verification.community, q(s.source), q(s.before), q(s.after)].map(esc).join(','));
}

out.push('\n[profiles]');
out.push('id,name_en,email,role,verified,district,ward,level,points,ncrs_verified,ncrs_volunteer,ncrs_endorsements,ncrs_accuracy,ncrs_resolution,ncrs_participation');
out.push([SEED_PROFILE.id, q(SEED_PROFILE.name), SEED_PROFILE.email, SEED_PROFILE.role, SEED_PROFILE.verified,
  SEED_PROFILE.district, SEED_PROFILE.ward, SEED_PROFILE.level, SEED_PROFILE.points,
  SEED_PROFILE.ncrs.verified, SEED_PROFILE.ncrs.volunteer, SEED_PROFILE.ncrs.endorsements,
  SEED_PROFILE.ncrs.accuracy, SEED_PROFILE.ncrs.resolution, SEED_PROFILE.ncrs.participation].map(esc).join(','));

out.push('\n[badges]');
out.push('id,category,icon,name_en,name_np,purpose_en,points_pahad,points_himal,points_sagarmatha,points_rastriya_gaurav,kind');
for (const b of CORE_BADGES) {
  out.push([b.id, b.cat, b.icon, b.en, b.np, q(b.purpose), b.points.pahad, b.points.himal, b.points.sagarmatha, b.points['rastriya-gaurav'], 'core'].map(esc).join(','));
}
for (const b of PRESTIGE_BADGES) {
  out.push([b.id, 'prestige', b.icon, b.en, b.np, q(b.purpose), '', '', '', '', 'prestige'].map(esc).join(','));
}
out.push('\n[badge_levels]');
out.push('id,name_en,name_np,label_en,label_np,min_points,color');
for (const l of BADGE_LEVELS) out.push([l.id, l.en, l.np, l.enLabel, l.npLabel, l.min, l.color].map(esc).join(','));
out.push('\n[ncrs_factors]');
out.push('id,name_en,name_np,weight,icon');
for (const f of NCRS_FACTORS) out.push([f.id, f.en, f.np, f.weight, f.icon].map(esc).join(','));

out.push('\n[hospitals]');
out.push('id,name_en,district,address_en,phone,emergency_24_7,icu_available,beds,services');
for (const h of SEED_HOSPITALS) {
  out.push([h.id, q(h.name), h.district, q(h.address), h.phone, h.emergency, h.icu, h.beds, h.services.join(';')].map(esc).join(','));
}

out.push('\n[emergency_contacts]');
out.push('id,name_en,number,note_en');
for (const c of SEED_EMERGENCY_CONTACTS) out.push([c.id, q(c.name), c.number, q(c.note)].map(esc).join(','));

out.push('\n[blood_banks]');
out.push('id,name_en,address_en,phone,hours_en');
for (const b of SEED_BLOOD_BANKS) out.push([b.id, q(b.name), q(b.address), b.phone, q(b.hours)].map(esc).join(','));

writeFileSync('/home/user/civicflow/handoff/sample_data.csv', out.join('\n'));
console.log('sample_data.csv written:', out.length, 'lines');
