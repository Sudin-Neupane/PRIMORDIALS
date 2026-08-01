/**
 * CivicFlow — MapContext.
 * Holds shared map configuration (tiles, bounds, default view), the current
 * in-progress draft location for the Raise Your Voice wizard, and a registry
 * of live report markers (map pins per report with privacy applied).
 */

import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  NEPAL_BOUNDS,
  isInNepal,
  roundSensitiveLocation,
  coarseLocation,
} from '../services/mapHelpers.js';
import { getEnv } from '../services/env.js';

const MapContext = createContext(null);

export function MapProvider({ children }) {
  // Wizard draft location
  const [draftLocation, setDraftLocation] = useState(null); // { lat, lng, place?, district?, municipality?, ward? }
  const [mapError, setMapError] = useState(null);

  const captureLocation = useCallback(
    (lat, lng, extra = {}) => {
      if (!isInNepal(lat, lng)) {
        setMapError({ code: 'OUT_OF_NEPAL', message: 'outside-nepal' });
        setDraftLocation(null);
        return { ok: false };
      }
      setMapError(null);
      const loc = { lat, lng, ...extra };
      setDraftLocation(loc);
      return { ok: true, location: loc };
    },
    []
  );

  /** Apply privacy policy to a report's public pin coordinates. */
  const publicCoordinates = useCallback((report) => {
    if (!report) return null;
    const { lat, lng, privacy, category } = report;
    const exact =
      privacy === 'exact' && category !== 'health' && category !== 'others';
    if (exact) return { lat, lng, exact: true };
    return { ...coarseLocation(lat, lng), exact: false };
  }, []);

  const value = useMemo(
    () => ({
      mapConfig: {
        center: DEFAULT_MAP_CENTER,
        zoom: DEFAULT_MAP_ZOOM,
        bounds: NEPAL_BOUNDS,
        tileStyle: getEnv('REACT_APP_TILE_STYLE', 'carto-voyager'),
      },
      draftLocation,
      setDraftLocation,
      captureLocation,
      mapError,
      setMapError,
      publicCoordinates,
      roundSensitiveLocation,
    }),
    [draftLocation, mapError, captureLocation, publicCoordinates]
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export const useMap = () => {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('useMap must be used inside MapProvider');
  return ctx;
};
