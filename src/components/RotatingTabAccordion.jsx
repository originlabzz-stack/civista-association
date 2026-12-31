import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';

/**
 * EffectAtlas Rotating Tab Accordion tailored for the Karnak TechFest blueprint deck (/techfest):
 * - Desktop (>=640px): Fixed internal panel width translated horizontally and cropped cleanly
 *   with `clip-path: inset(...)`; closed tabs display rotated vertical labels bottom-to-top.
 * - Mobile (<640px): Collapses gracefully into crisp expanding vertical rows with rotating chevrons.
 */
export default function RotatingTabAccordion({ events = [], textures = [] }) {
  const containerRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = events.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node || count === 0) return undefined;

    const update = () => {
      const nextW = node.clientWidth;
      if (nextW > 0) setStageWidth(nextW);
    };
    update();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(node);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [count]);

  if (count === 0) return null;

  const effectiveWidth = stageWidth > 0 ? stageWidth : 1080;

  // Desktop horizontal spread geometry spanning 100% of measured stage width
  const spreadRatio = count <= 2 ? 0.68 : 0.56;
  const minClosedWidth = 68;
  const computedOpenWidth =
    count === 1
      ? effectiveWidth
      : Math.min(effectiveWidth - (count - 1) * minClosedWidth, Math.round(effectiveWidth * spreadRatio));
  const closedWidth =
    count <= 1 ? 0 : (effectiveWidth - computedOpenWidth) / (count - 1);

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx + 1) % count);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx - 1 + count) % count);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(count - 1);
    }
  };

  return (
    <div ref={containerRef} className="rta-root shadow-soft">
      {/* Desktop Horizontal Rotating Tab Accordion (sm+) */}
      <div className="hidden sm:block rta-desktop-stage" role="tablist" aria-label="Karnak Tech Fest event tracks">
        {events.map((ev, idx) => {
          const isOpen = idx === activeIndex;
          const visibleWidth = isOpen ? computedOpenWidth : closedWidth;
          const leftOffset =
            idx <= activeIndex
              ? idx * closedWidth
              : (idx - 1) * closedWidth + computedOpenWidth;
          const clipRight = Math.max(0, computedOpenWidth - visibleWidth);
          const bgTexture = ev.texture || textures[idx % Math.max(1, textures.length)];
          const typeLabel = (ev.type || 'individual').toUpperCase();
          const numericFee = Number(ev.fee);
          const feeLabel =
            Number.isFinite(numericFee) && numericFee > 0
              ? `₹${numericFee}`
              : ev.track || (ev.fee && String(ev.fee) !== '0' ? String(ev.fee) : 'OPEN ENTRY');
          const trackNum = String(idx + 1).padStart(2, '0');

          return (
            <div key={ev.id || ev.name}>
              {/* Visual sliding/clipped card layer (non-occluding to neighbors) */}
              <article
                data-open={isOpen ? 'true' : 'false'}
                style={{
                  width: `${computedOpenWidth}px`,
                  transform: `translate3d(${leftOffset}px, 0, 0)`,
                  clipPath: `inset(0 ${clipRight}px 0 0)`,
                  zIndex: isOpen ? 10 : 5,
                }}
                className="rta-panel pointer-events-none"
              >
                {bgTexture && (
                  <img
                    src={bgTexture}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full object-cover grayscale pointer-events-none select-none transition-opacity duration-300 ${
                      isOpen ? 'mix-blend-multiply opacity-15' : 'opacity-10'
                    }`}
                  />
                )}

                {/* Closed Rotated Vertical Label */}
                <div className="rta-rot" aria-hidden={isOpen}>
                  <div
                    className="rta-rot-inner bp-display-font text-sm lg:text-base font-extrabold uppercase tracking-wider text-white/90 flex items-center"
                    style={{
                      transform: `translateX(${visibleWidth * 0.5}px) translateX(-50%) rotate(180deg)`,
                    }}
                  >
                    <span className="bp-kicker mb-2.5 font-mono inline-block">{trackNum}</span>
                    <span>{ev.name}</span>
                  </div>
                </div>

                {/* Expanded Amber Track Panel */}
                <div className="relative z-10 h-full p-6 lg:p-8 flex flex-col justify-between gap-4">
                  <div className="rta-heading space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-wide">
                      <span className="px-2.5 py-0.5 rounded-full bp-amber-badge">
                        {typeLabel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bp-amber-outline-badge tabular-nums">
                        {feeLabel}
                      </span>
                    </div>

                    <h3 className="bp-display-font text-2xl lg:text-3xl font-black tracking-tight leading-tight">
                      {ev.name}
                    </h3>
                  </div>

                  <div className="rta-body space-y-5">
                    {ev.description && (
                      <p className="text-sm lg:text-base font-medium leading-relaxed opacity-90 max-w-md">
                        {ev.description}
                      </p>
                    )}

                    <div className="pt-4 border-t bp-card-divider flex items-center justify-between gap-4">
                      <span className="text-xs font-mono font-bold tabular-nums opacity-85">
                        {`TRACK ${trackNum}`}
                      </span>
                      <Link
                        to="/techfest/register"
                        className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bp-amber-badge text-xs font-bold hover:opacity-90 transition-opacity"
                      >
                        <span>Register Track</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>

              {/* Strictly scoped hit-target overlay matching exact visible tab slice */}
              {!isOpen && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={false}
                  aria-label={`Open track ${trackNum}: ${ev.name}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  style={{
                    width: `${visibleWidth}px`,
                    transform: `translate3d(${leftOffset}px, 0, 0)`,
                    zIndex: 15,
                  }}
                  className="absolute inset-y-0 left-0 bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
              )}

              {idx < count - 1 && (
                <div
                  aria-hidden="true"
                  className="rta-divider"
                  style={{
                    transform: `translate3d(${leftOffset + visibleWidth - 1}px, 0, 0)`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Vertical Expanding Row Accordion (<640px) */}
      <div className="sm:hidden">
        {events.map((ev, idx) => {
          const isOpen = idx === activeIndex;
          const typeLabel = (ev.type || 'individual').toUpperCase();
          const numericFee = Number(ev.fee);
          const feeLabel =
            Number.isFinite(numericFee) && numericFee > 0
              ? `₹${numericFee}`
              : ev.track || (ev.fee && String(ev.fee) !== '0' ? String(ev.fee) : 'OPEN ENTRY');
          const trackNum = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={ev.id || ev.name}
              data-open={isOpen ? 'true' : 'false'}
              className="rta-mobile-row"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setActiveIndex(idx)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left focus:outline-none"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span
                    className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                      isOpen ? 'opacity-80' : 'bp-kicker'
                    }`}
                  >
                    {trackNum}
                  </span>
                  <span className="bp-display-font text-base font-extrabold tracking-tight truncate">
                    {ev.name}
                  </span>
                </div>
                <ChevronDown
                  className="rta-chevron h-4 w-4 shrink-0 opacity-85"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </button>

              <div className="rta-mobile-panel">
                <div className="rta-mobile-panel-inner">
                  <div className="px-4 pb-4 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-wide">
                      <span className="px-2 py-0.5 rounded-full bp-amber-badge">{typeLabel}</span>
                      <span className="px-2 py-0.5 rounded-full bp-amber-outline-badge tabular-nums">
                        {feeLabel}
                      </span>
                    </div>

                    {ev.description && (
                      <p className="text-xs leading-relaxed font-medium opacity-90">
                        {ev.description}
                      </p>
                    )}

                    <Link
                      to="/techfest/register"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bp-amber-badge text-xs font-bold"
                    >
                      <span>Enter {ev.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
