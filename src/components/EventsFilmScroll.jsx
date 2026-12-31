import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { usePrefersReducedMotion } from './Motion';

/**
 * Motion gallery-film style horizontal event strip driven by vertical page scroll:
 * Vertical scroll across the outer runway translates the horizontal card track (`01..05`)
 * smoothly using GPU `translate3d` without hijacking wheel or touch scroll.
 */
export default function EventsFilmScroll({ events = [], textures = [] }) {
  const prefersReduced = usePrefersReducedMotion();
  const runwayRef = useRef(null);
  const windowRef = useRef(null);
  const trackRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const [maxShift, setMaxShift] = useState(0);
  const count = events.length;

  const measureGeometry = useCallback(() => {
    const winEl = windowRef.current;
    const trackEl = trackRef.current;
    if (!winEl || !trackEl) return;
    const shift = Math.max(0, trackEl.scrollWidth - winEl.clientWidth);
    setMaxShift(shift);
  }, []);

  useLayoutEffect(() => {
    measureGeometry();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureGeometry)
        : null;
    if (ro && windowRef.current) ro.observe(windowRef.current);
    if (ro && trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measureGeometry, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureGeometry);
    };
  }, [count, measureGeometry]);

  useEffect(() => {
    if (prefersReduced || count <= 1) return undefined;

    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const stickyOffset = window.innerWidth >= 640 ? 96 : 64;
      const scrollableDistance = Math.max(1, rect.height - (window.innerHeight - stickyOffset));
      const raw = (stickyOffset - rect.top) / scrollableDistance;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReduced, count]);

  const jumpToCard = (idx) => {
    if (count <= 1) return;
    if (prefersReduced) {
      const winEl = windowRef.current;
      if (winEl) {
        const targetLeft = (idx / Math.max(1, count - 1)) * Math.max(0, winEl.scrollWidth - winEl.clientWidth);
        winEl.scrollTo({ left: targetLeft, behavior: 'auto' });
      }
      return;
    }

    const runway = runwayRef.current;
    if (!runway) return;
    const stickyOffset = window.innerWidth >= 640 ? 96 : 64;
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const scrollableDistance = Math.max(1, runway.offsetHeight - (window.innerHeight - stickyOffset));
    const targetY = runwayTop - stickyOffset + (idx / (count - 1)) * scrollableDistance;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  if (count === 0) return null;

  const activeIdx = count <= 1 ? 0 : Math.min(count - 1, Math.round(progress * (count - 1)));
  const translateX = prefersReduced ? 0 : -(progress * maxShift);

  return (
    <div
      ref={runwayRef}
      className={
        prefersReduced || count <= 1
          ? 'relative'
          : 'relative min-h-[210vh] sm:min-h-[245vh]'
      }
    >
      <div
        className={
          prefersReduced || count <= 1
            ? 'film-stage rounded-2xl bp-panel-dark p-4 sm:p-6 space-y-5'
            : 'sticky top-16 sm:top-24 film-stage rounded-2xl bp-panel-dark p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-soft'
        }
      >
        {/* Top Film Strip Scrub Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2.5 py-1 rounded bg-accent text-ink text-[11px] font-mono font-bold tabular-nums shrink-0">
              {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-white/75 truncate">
              {prefersReduced ? 'Scroll horizontally to inspect tracks' : 'Scroll vertically to glide across event tracks'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {events.map((ev, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={ev.id || idx}
                  type="button"
                  onClick={() => jumpToCard(idx)}
                  aria-label={`Jump to track ${idx + 1}: ${ev.name}`}
                  className={`h-6 px-2 rounded text-[11px] font-mono font-bold tabular-nums transition-colors ${
                    selected
                      ? 'bg-accent text-ink'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}

            <button
              type="button"
              disabled={activeIdx <= 0}
              onClick={() => jumpToCard(Math.max(0, activeIdx - 1))}
              aria-label="Previous event track"
              className="ml-1 h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-accent hover:text-ink disabled:opacity-35 flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={activeIdx >= count - 1}
              onClick={() => jumpToCard(Math.min(count - 1, activeIdx + 1))}
              aria-label="Next event track"
              className="h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-accent hover:text-ink disabled:opacity-35 flex items-center justify-center transition-colors"
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Continuous Scroll Progress Line */}
        {!prefersReduced && count > 1 && (
          <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-accent origin-left transition-transform duration-75"
              style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
            />
          </div>
        )}

        {/* Clipped Film Viewport & Horizontally Translated 5-Card Track */}
        <div
          ref={windowRef}
          className={prefersReduced ? 'overflow-x-auto pb-2' : 'film-window'}
        >
          <div
            ref={trackRef}
            className="film-track"
            style={
              prefersReduced
                ? undefined
                : { transform: `translate3d(${translateX}px, 0, 0)` }
            }
          >
            {events.map((ev, idx) => {
              const bgTexture = ev.texture || textures[idx % Math.max(1, textures.length)];
              const typeLabel = (ev.type || 'individual').toUpperCase();
              const numericFee = Number(ev.fee);
              const feeLabel =
                Number.isFinite(numericFee) && numericFee > 0
                  ? `₹${numericFee}`
                  : ev.track || (ev.fee && String(ev.fee) !== '0' ? String(ev.fee) : 'OPEN ENTRY');
              const trackNum = String(idx + 1).padStart(2, '0');
              const isHighlighted = idx === activeIdx;

              return (
                <article
                  key={ev.id || ev.name}
                  className={`film-card w-[264px] sm:w-[330px] lg:w-[360px] shrink-0 rounded-2xl bp-amber-card overflow-hidden flex flex-col justify-between shadow-soft transition-transform duration-200 ${
                    isHighlighted ? 'ring-2 ring-white/80' : 'opacity-95'
                  }`}
                >
                  {/* Upper Architectural Film Still Frame */}
                  <div className="relative h-32 sm:h-40 overflow-hidden border-b bp-card-divider">
                    {bgTexture && (
                      <img
                        src={bgTexture}
                        alt=""
                        aria-hidden="true"
                        loading={idx <= 1 ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover grayscale mix-blend-multiply opacity-35 pointer-events-none select-none"
                      />
                    )}
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wide">
                        <span className="px-2 py-0.5 rounded-full bp-amber-badge">
                          {typeLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bp-amber-outline-badge tabular-nums">
                          {feeLabel}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="bp-display-font text-4xl sm:text-5xl font-black leading-none tracking-tighter opacity-25 self-end select-none"
                      >
                        {trackNum}
                      </span>
                    </div>
                  </div>

                  {/* Card Content & Register Link */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="bp-display-font text-lg sm:text-xl font-extrabold leading-tight tracking-tight">
                        {ev.name}
                      </h3>
                      {ev.description && (
                        <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-90 line-clamp-3">
                          {ev.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t bp-card-divider flex items-center justify-between text-xs font-bold tabular-nums">
                      <span>{`TRACK ${trackNum}`}</span>
                      <Link
                        to="/techfest/register"
                        className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-75"
                      >
                        <span>Enter</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
