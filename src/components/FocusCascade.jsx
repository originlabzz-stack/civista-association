import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from './Motion';

function normalizeSlides(slides) {
  return slides.filter((s) => Boolean(s?.imageUrl));
}

function shortestCircularDiff(index, offset, total) {
  if (total <= 1) return 0;
  let d = (((index - offset) % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

/**
 * EffectAtlas Focus Cascade — interactive fanned card stack with exponential depth scaling,
 * smooth velocity-projected flicks, dark side shading, and rising active caption reveal.
 */
export default function FocusCascade({ slides = [], loading = false }) {
  const prefersReduced = usePrefersReducedMotion();
  const activeSlides = normalizeSlides(slides);
  const total = activeSlides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const shadeRefs = useRef([]);
  const offsetRef = useRef(0);
  const targetRef = useRef(0);
  const dragState = useRef({ active: false, startX: 0, lastX: 0, lastT: 0, vel: 0, moved: false });
  const rafRef = useRef(0);

  useEffect(() => {
    if (activeIndex >= total && total > 0) {
      setActiveIndex(0);
      targetRef.current = 0;
      offsetRef.current = 0;
    }
  }, [activeIndex, total]);

  const jumpTo = useCallback(
    (nextIdx) => {
      if (total <= 0) return;
      const wrapped = ((nextIdx % total) + total) % total;
      const diff = shortestCircularDiff(wrapped, offsetRef.current, total);
      targetRef.current = offsetRef.current + diff;
      setActiveIndex(wrapped);
    },
    [total]
  );

  const goPrev = useCallback(() => jumpTo(activeIndex - 1), [activeIndex, jumpTo]);
  const goNext = useCallback(() => jumpTo(activeIndex + 1), [activeIndex, jumpTo]);

  const isAutoPlaying = !prefersReduced && !manualPaused && !hovered && total > 1;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(() => {
      jumpTo(activeIndex + 1);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeIndex, jumpTo]);

  useEffect(() => {
    if (total === 0) return undefined;

    const renderFrame = () => {
      const stageW = stageRef.current?.clientWidth || 480;
      const isDragging = dragState.current.active;

      if (!isDragging) {
        if (prefersReduced) {
          offsetRef.current = targetRef.current;
        } else {
          const delta = targetRef.current - offsetRef.current;
          offsetRef.current += delta * 0.14;
          if (Math.abs(delta) < 0.0005) offsetRef.current = targetRef.current;
        }
      }

      const cur = offsetRef.current;

      for (let i = 0; i < total; i += 1) {
        const cardEl = cardRefs.current[i];
        const shadeEl = shadeRefs.current[i];
        if (!cardEl) continue;

        const d = shortestCircularDiff(i, cur, total);
        const depth = Math.abs(d);
        const sign = d === 0 ? 0 : Math.sign(d);
        const scale = Math.pow(0.88, depth);

        const maxFanOffset = stageW * 0.25;
        const spreadUnit = (1 - Math.pow(0.88, depth)) / 0.12;
        const rawX = sign * (0.28 + spreadUnit * 0.34) * (stageW * 0.34);
        const x = Math.max(-maxFanOffset, Math.min(maxFanOffset, rawX));
        const y = x * Math.tan((14 * Math.PI) / 180) * 0.52;
        const rot = 0.5 * sign * 14 * (1 - Math.pow(0.7, depth));
        const z = Math.max(1, 10 - Math.round(depth * 2));

        cardEl.style.zIndex = String(z);
        cardEl.style.opacity = depth > 2.2 ? '0' : '1';
        cardEl.style.pointerEvents = depth > 1.8 ? 'none' : 'auto';
        cardEl.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;

        if (shadeEl) {
          const shadeAlpha = Math.min(0.68, depth < 0.1 ? 0 : depth < 1 ? 0.32 * depth : 0.26 + 0.14 * depth);
          shadeEl.style.opacity = String(shadeAlpha);
        }
      }

      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [total, prefersReduced]);

  const handlePointerDown = (e) => {
    if (total <= 1 || e.button > 0) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastT: performance.now(),
      vel: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragState.current.active || total <= 1) return;
    const dx = e.clientX - dragState.current.lastX;
    const dt = Math.max(8, performance.now() - dragState.current.lastT);
    const stageW = stageRef.current?.clientWidth || 400;

    if (Math.abs(e.clientX - dragState.current.startX) > 6) {
      dragState.current.moved = true;
    }

    offsetRef.current -= (dx / stageW) * 1.45;
    targetRef.current = offsetRef.current;
    dragState.current.vel = dx / dt;
    dragState.current.lastX = e.clientX;
    dragState.current.lastT = performance.now();
  };

  const handlePointerUp = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    const projected = Math.round(offsetRef.current - dragState.current.vel * 0.32);
    const wrapped = ((projected % total) + total) % total;
    targetRef.current = projected;
    setActiveIndex(wrapped);
  };

  if (loading && total === 0) {
    return (
      <div className="h-[245px] sm:h-[360px] lg:h-[430px] rounded-2xl bg-surface border border-border animate-pulse" />
    );
  }

  const currentSlide = activeSlides[activeIndex] || activeSlides[0];

  return (
    <div
      className="relative isolate rounded-2xl border border-border border-l-4 border-l-accent bg-surface/80 shadow-soft overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        handlePointerUp();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goPrev();
        if (e.key === 'ArrowRight') goNext();
      }}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="CIVISTA Highlights Fanned Cascade"
    >
      {/* Fanned Cascade Track */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="fc-stage h-[230px] sm:h-[320px] lg:h-[370px] w-full cursor-grab active:cursor-grabbing"
      >
        {activeSlides.map((slide, idx) => {
          const isFocused = idx === activeIndex;
          return (
            <div
              key={slide.id || idx}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (dragState.current.moved) return;
                if (!isFocused) jumpTo(idx);
              }}
              className={`fc-card ${isFocused ? 'cursor-default' : 'cursor-pointer'}`}
              aria-hidden={!isFocused}
            >
              <div className="fc-base flex flex-col">
                <div className="relative flex-1 overflow-hidden bg-bg">
                  <img
                    src={slide.imageUrl}
                    alt={slide.caption || `CIVISTA showcase ${idx + 1}`}
                    loading={idx <= 1 ? 'eager' : 'lazy'}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none select-none"
                  />
                  {slide.category && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-accent text-ink text-[10px] font-bold uppercase tracking-wider shadow-soft">
                      {slide.category}
                    </span>
                  )}
                  <div
                    ref={(el) => {
                      shadeRefs.current[idx] = el;
                    }}
                    className="fc-shade"
                    style={{ opacity: isFocused ? 0 : 0.35 }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rising Caption Bar & Cascade Controls */}
      <div className="border-t border-border bg-surface px-3.5 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="fc-caption-mask">
            {currentSlide?.caption && (
              <p
                key={activeIndex}
                className="text-xs sm:text-sm font-medium text-ink line-clamp-1"
              >
                {currentSlide.caption}
              </p>
            )}
          </div>
          {currentSlide?.linkTo && (
            <Link
              to={currentSlide.linkTo}
              className="inline-block mt-0.5 text-[11px] font-semibold text-accent-deep hover:underline"
            >
              Explore →
            </Link>
          )}
        </div>

        {total > 1 && (
          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            <div className="flex items-center gap-1.5 mr-1" role="tablist" aria-label="Slide indicators">
              {activeSlides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  aria-label={`Focus slide ${idx + 1}`}
                  aria-selected={idx === activeIndex}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    idx === activeIndex
                      ? 'w-5 bg-accent'
                      : 'w-2 bg-border hover:bg-muted'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg border border-border bg-bg text-ink hover:border-accent flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg border border-border bg-bg text-ink hover:border-accent flex items-center justify-center transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setManualPaused((prev) => !prev)}
              aria-label={manualPaused ? 'Resume autoplay' : 'Pause autoplay'}
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg border border-border bg-bg text-ink hover:border-accent flex items-center justify-center transition-colors"
            >
              {manualPaused || prefersReduced ? (
                <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
