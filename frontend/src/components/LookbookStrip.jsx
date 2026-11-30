import React, { useEffect, useRef } from 'react';

export default function LookbookStrip({ tiles = [], onOpenProduct }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = null;

    const update = () => {
      rafId = null;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const vh = window.innerHeight || 800;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;

      const maxShift = Math.max(0, track.scrollWidth - section.clientWidth);
      if (maxShift <= 0) {
        track.style.transform = 'translate3d(0, 0, 0)';
        return;
      }

      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const shift = progress * Math.min(maxShift, 260);
      track.style.transform = `translate3d(-${shift.toFixed(1)}px, 0, 0)`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [tiles.length]);

  if (!tiles.length) return null;

  return (
    <section className="lookbook-section" ref={sectionRef} aria-label="Cairo editorial lookbook">
      <div className="lookbook-viewport">
        <div className="lookbook-track" ref={trackRef}>
          {tiles.map((tile, idx) => (
            <button
              key={`${tile.productId}-${idx}`}
              type="button"
              className="lookbook-tile"
              onClick={() => onOpenProduct(tile.productId)}
            >
              <img src={tile.src} alt={tile.alt} loading="lazy" />
              <span className="lookbook-tag">{tile.tag}</span>
              <span className="lookbook-label">{tile.label} →</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
