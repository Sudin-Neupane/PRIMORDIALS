/**
 * CivicFlow — Map helpers.
 * Nepal bounds enforcement, sensitive-location rounding/shifting, CARTO
 * Voyager tile factory, and reverse-geocode stubs (per brief §5.3 / §10).
 */

import L from 'leaflet';

/** Nepal bounding box with a small buffer (decimal degrees). */
export const NEPAL_BOUNDS = {
  minLat: 26.2,
  maxLat: 30.6,
  minLng: 80.0,
  maxLng: 88.35,
};

export const isInNepal = (lat, lng) =>
  typeof lat === 'number' &&
  typeof lng === 'number' &&
  lat >= NEPAL_BOUNDS.minLat &&
  lat <= NEPAL_BOUNDS.maxLat &&
  lng >= NEPAL_BOUNDS.minLng &&
  lng <= NEPAL_BOUNDS.maxLng;

export const DEFAULT_MAP_CENTER = { lat: 28.15, lng: 84.5 };
export const DEFAULT_MAP_ZOOM = 7;

/**
 * Sensitive-location privacy (§5.3):
 * round to ~1 decimal (≈ 100 m for lat) and add a small deterministic shift so
 * the public map never shows a precise home/shelter/health location, while
 * officials retain protected access to the original precise coordinates.
 */
export function roundSensitiveLocation(lat, lng) {
  const rounded = {
    lat: Math.round(lat * 10) / 10,
    lng: Math.round(lng * 10) / 10,
  };
  // deterministic pseudo-shift so re-submission doesn't leak the offset
  const s = (lat * 7 + lng * 13) % 1;
  return {
    lat: rounded.lat + (s - 0.5) * 0.04,
    lng: rounded.lng + ((s * 17) % 1 - 0.5) * 0.04,
  };
}

/** Full rounding (≈ 1.1 km precision) used for "rounded" privacy mode. */
export function coarseLocation(lat, lng) {
  return { lat: Math.round(lat * 10) / 10, lng: Math.round(lng * 10) / 10 };
}

/**
 * CARTO Voyager basemap on OpenStreetMap data — required attribution on every
 * map view (provider + OSM). `{r}` requests the retina tile where available.
 */
export function createVoyagerTileLayer() {
  return L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
      tileSize: 256,
    }
  );
}

/** Graceful fallback when the tile service is unreachable. */
export function createFallbackTileLayer() {
  return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  });
}

/** Place search stub — filters the PLACE_LOOKUP table. */
export function searchPlaces(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];
  return PLACE_LIST.filter(
    (p) =>
      p.en.toLowerCase().includes(q) ||
      p.np.includes(query.trim()) ||
      p.district.toLowerCase().includes(q)
  );
}

import { PLACE_LOOKUP } from '../data/seed.js';
const PLACE_LIST = PLACE_LOOKUP;

/** Reverse-geocode stub — nearest known place for a lat/lng. */
export function reverseGeocode(lat, lng) {
  if (!isInNepal(lat, lng)) return null;
  let best = null;
  let bestD = Infinity;
  for (const p of PLACE_LIST) {
    const d = (p.lat - lat) ** 2 + (p.lng - lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  // 0.3° sq ≈ 30 km — beyond that, return district-level guess.
  return { ...best, approximate: bestD > 0.09 };
}

export function formatLatLng(lat, lng) {
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}
