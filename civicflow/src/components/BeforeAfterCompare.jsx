/**
 * CivicFlow — BeforeAfterCompare.
 * Desktop: draggable-divider comparison (pointer + keyboard accessible, with
 * labelled static fallback). Mobile: two stacked panels (Before / After).
 * Never implies resolution — labels are explicit states.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

export default function BeforeAfterCompare({
  beforeImage,
  afterImage,
  beforeLabel = 'Before',
  afterLabel = 'After',
  stackedOnMobile = true,
}) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef(null);

  const updateFromClientX = useCallback((clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(92, Math.max(8, pct)));
  }, []);

  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => updateFromClientX(e.clientX ?? e.touches?.[0]?.clientX);
    const up = () => setDragging(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [dragging, updateFromClientX]);

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(8, p - 5));
    if (e.key === 'ArrowRight') setPos((p) => Math.min(92, p + 5));
    if (e.key === 'Home') setPos(8);
    if (e.key === 'End') setPos(92);
  };

  return (
    <div>
      <div className="ba-compare" style={{ ['--ba-pos' ]: `${pos}%` }}>
        <img className="ba-compare__img" src={beforeImage} alt={`${beforeLabel}: ${beforeLabel.toLowerCase()}`} />
        <img className="ba-compare__img ba-compare__after" src={afterImage} alt={afterLabel} />
        <span className="ba-label ba-label--before">{beforeLabel}</span>
        <span className="ba-label ba-label--after">{afterLabel}</span>
        <div
          ref={containerRef}
          className="ba-compare__divider"
          role="slider"
          tabIndex={0}
          aria-label={`${beforeLabel}/${afterLabel} comparison slider`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            setDragging(true);
            updateFromClientX(e.clientX);
          }}
        />
        <div
          className="ba-compare__handle"
          aria-hidden="true"
          onPointerDown={(e) => {
            setDragging(true);
            updateFromClientX(e.clientX);
          }}
        >
          <Icon name="chevronLeft" size={16} />
          <Icon name="chevronRight" size={16} />
        </div>
      </div>
      <div className="sr-only">
        {beforeLabel}: {beforeImage ? 'image available' : 'no image'} — {afterLabel}: {afterImage ? 'image available' : 'no image'}
      </div>
    </div>
  );
}

/** Labelled static stacked alternative (mobile / no-JS / prefers-reduced-motion). */
export function BeforeAfterStacked({ beforeImage, afterImage, beforeLabel, afterLabel }) {
  return (
    <div className="ba-stacked">
      <figure className="ba-panel" style={{ margin: 0 }}>
        <img src={beforeImage} alt={beforeLabel} />
        <figcaption className="ba-panel__label ba-panel__label--before">{beforeLabel}</figcaption>
      </figure>
      <figure className="ba-panel" style={{ margin: 0 }}>
        <img src={afterImage} alt={afterLabel} />
        <figcaption className="ba-panel__label ba-panel__label--after">{afterLabel}</figcaption>
      </figure>
    </div>
  );
}
