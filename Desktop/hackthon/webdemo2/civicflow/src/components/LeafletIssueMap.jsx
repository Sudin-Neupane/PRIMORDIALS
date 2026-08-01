/**
 * CivicFlow — LeafletIssueMap.
 * Leaflet.js + CARTO Voyager tiles (OSM data) with visible attribution on
 * every view (per brief §5.2 / §10):
 *  - click/touch capture → lat/lng → draggable L.marker
 *  - place search (PLACE_LOOKUP stub) + geolocate
 *  - Nepal bounds enforcement (reject outside; error surfaced to caller)
 *  - report pins rendered with MarkerPopup (Support/Urgent/Track actions)
 *  - privacy-aware pins: rounded reports use shifted public coordinates
 *  - graceful fallback when the tile service is unavailable
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createVoyagerTileLayer, createFallbackTileLayer, isInNepal, searchPlaces, formatLatLng, coarseLocation } from '../services/mapHelpers.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Icon } from './icons.jsx';
import MarkerPopup from './MarkerPopup.jsx';

const DRAFT_ICON = L.divIcon({
  className: 'cf-pin',
  html: `
    <div style="position:relative; width:36px; height:36px; transform:translate(-50%,-100%);
      display:flex; align-items:center; justify-content:center;
      background:#1976D2; border:3px solid #fff; border-radius:50% 50% 50% 0; rotate:-45deg;
      box-shadow:0 2px 8px rgba(0,0,0,.35);">
      <span style="rotate:45deg; color:#fff; font-weight:800; font-size:15px;">★</span>
    </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const pinIcon = (urgent) =>
  L.divIcon({
    className: 'cf-pin',
    html: `
      <div style="position:relative; width:34px; height:34px; transform:translate(-50%,-100%);
        display:flex; align-items:center; justify-content:center;
        background:${urgent ? '#D32F2F' : '#1976D2'}; border:2.5px solid #fff; border-radius:50% 50% 50% 0; rotate:-45deg;
        box-shadow:0 2px 8px rgba(0,0,0,.35);">
        <span style="rotate:45deg; color:#fff; font-weight:800; font-size:15px;">${urgent ? '!' : '•'}</span>
      </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  });

function attachPopup(marker, report, lang, t) {
  const container = document.createElement('div');
  container.className = 'marker-popup';
  const root = createRoot(container);
  marker.bindPopup(() => {
    root.render(<MarkerPopup report={report} />);
    return container;
  });
  marker.on('popupclose', () => root.unmount());
}

export default function LeafletIssueMap({
  mode = 'pick',
  reports = [],
  initialLocation = null,
  onLocationChange,
  height = 420,
  showSearch = true,
}) {
  const { t, pick } = useLanguage();
  const shellRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const markersRef = useRef([]);
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState([]);
  const [tileError, setTileError] = useState(false);
  const [outOfNepal, setOutOfNepal] = useState(false);

  const pickMode = mode === 'pick';

  // ── init map once ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!shellRef.current || mapRef.current) return undefined;

    const map = L.map(shellRef.current, {
      center: [initialLocation?.lat ?? 28.15, initialLocation?.lng ?? 84.5],
      zoom: initialLocation ? 13 : 7,
    });
    mapRef.current = map;

    const tiles = createVoyagerTileLayer();
    tiles.on('tileerror', () => setTileError(true));
    tiles.addTo(map);

    if (pickMode) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (!isInNepal(lat, lng)) {
          setOutOfNepal(true);
          onLocationChange?.(null, 'OUT_OF_NEPAL');
          return;
        }
        setOutOfNepal(false);
        placeDraft(lat, lng);
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      markersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickMode]);

  const placeDraft = useCallback(
    (lat, lng) => {
      const map = mapRef.current;
      if (!map) return;
      if (markerRef.current) markerRef.current.remove();
      const m = L.marker([lat, lng], { icon: DRAFT_ICON, draggable: true });
      m.addTo(map);
      m.on('dragend', () => {
        const pos = m.getLatLng();
        if (!isInNepal(pos.lat, pos.lng)) {
          setOutOfNepal(true);
          onLocationChange?.(null, 'OUT_OF_NEPAL');
          return;
        }
        setOutOfNepal(false);
        onLocationChange?.({ lat: pos.lat, lng: pos.lng });
      });
      markerRef.current = m;
      onLocationChange?.({ lat, lng });
      map.panTo([lat, lng]);
    },
    [onLocationChange]
  );

  // ── sync external draft location (e.g. after place search) ─────────────
  useEffect(() => {
    if (pickMode && initialLocation && markerRef.current) {
      const { lat, lng } = initialLocation;
      if (!isInNepal(lat, lng)) {
        setOutOfNepal(true);
        return;
      }
      setOutOfNepal(false);
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current?.panTo([lat, lng]);
    }
  }, [initialLocation, pickMode]);

  // ── view mode: report pins + popups ────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || pickMode) return undefined;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    reports.forEach((report) => {
      const coords =
        report.privacy === 'exact' ? { lat: report.lat, lng: report.lng } : coarseLocation(report.lat, report.lng);
      const urgent = (report.urgent || 0) >= 40;
      const m = L.marker([coords.lat, coords.lng], { icon: pinIcon(urgent), riseOnHover: true });
      m.addTo(map);
      attachPopup(m, report, undefined, t);
      markersRef.current.push(m);
    });

    if (reports.length === 1 && map.getZoom() < 12) {
      map.setView([reports[0].lat, reports[0].lng], 13);
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports, pickMode]);

  const runSearch = (value) => {
    setSearchText(value);
    setResults(value.trim() ? searchPlaces(value) : []);
  };

  const goPlace = (p) => {
    setResults([]);
    setSearchText('');
    if (pickMode) {
      setOutOfNepal(false);
      placeDraft(p.lat, p.lng);
    } else {
      mapRef.current?.flyTo([p.lat, p.lng], 13);
    }
  };

  const geolocate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!isInNepal(latitude, longitude)) {
          setOutOfNepal(true);
          return;
        }
        setOutOfNepal(false);
        if (pickMode) placeDraft(latitude, longitude);
        else mapRef.current?.flyTo([latitude, longitude], 13);
      },
      () => {
        /* permission denied — silent fallback */
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div>
      <div style={{ position: 'relative' }}>
        <div
          className={`map-shell ${height > 460 ? 'map-shell--tall' : ''}`}
          ref={shellRef}
          style={{ minHeight: height }}
          role="application"
          aria-label="Interactive map of Nepal"
        />
        {tileError && (
          <div className="map-placeholder" style={{ position: 'absolute', inset: 0, zIndex: 600, background: 'rgba(245,247,250,.96)' }}>
            <div>
              <p style={{ fontWeight: 'bold' }}>Tile service unreachable</p>
              <p className="meta">Manual coordinate entry remains available below.</p>
              <button
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setTileError(false);
                  createFallbackTileLayer().addTo(mapRef.current);
                }}
              >
                Use fallback tiles
              </button>
            </div>
          </div>
        )}
        {showSearch && (
          <div className="map-search">
            <label className="sr-only" htmlFor="map-place-search">Place search</label>
            <span className="map-search__icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            </span>
            <input
              id="map-place-search"
              type="search"
              autoComplete="off"
              value={searchText}
              onChange={(e) => runSearch(e.target.value)}
              placeholder={t('ryvLocSearch')}
            />
            {results.length > 0 && (
              <div className="map-search__results" role="listbox" aria-label="Search results">
                {results.map((p) => (
                  <button key={p.en} className="map-search__result" role="option" onClick={() => goPlace(p)}>
                    <b>{p.en}</b> <span className="meta"> — {p.district}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {outOfNepal && (
        <div className="nepal-warning" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l10 18H2z" /><path d="M12 10v4M12 17.5v.01" /></svg>
          {t('ryvLocOutNepal')}
        </div>
      )}

      {/* Manual coordinate entry — fallback when tiles/geolocation unavailable (§12.1) */}
      <details className="manual-coords">
        <summary>
          <Icon name="mapPin" size={15} /> {t('manualCoordsTitle')}
        </summary>
        <div className="manual-coords__row">
          <label className="sr-only" htmlFor="manual-lat">Latitude</label>
          <input
            id="manual-lat"
            className="input"
            type="number"
            step="any"
            placeholder="Lat (26.2–30.6)"
            aria-label="Latitude"
          />
          <label className="sr-only" htmlFor="manual-lng">Longitude</label>
          <input
            id="manual-lng"
            className="input"
            type="number"
            step="any"
            placeholder="Lng (80.0–88.3)"
            aria-label="Longitude"
          />
          <button type="button" className="btn btn--secondary btn--sm" onClick={(e) => {
            const lat = Number(document.getElementById('manual-lat').value);
            const lng = Number(document.getElementById('manual-lng').value);
            if (!isInNepal(lat, lng)) {
              setOutOfNepal(true);
              return;
            }
            setOutOfNepal(false);
            if (pickMode) placeDraft(lat, lng);
            else mapRef.current?.flyTo([lat, lng], 13);
          }}>
            {t('apply')}
          </button>
        </div>
      </details>

      <div className="row mt-1" style={{ justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="btn btn--ghost btn--sm" onClick={geolocate}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>
          My location
        </button>
        {pickMode && initialLocation && <span className="meta nowrap">{formatLatLng(initialLocation.lat, initialLocation.lng)}</span>}
      </div>
    </div>
  );
}
