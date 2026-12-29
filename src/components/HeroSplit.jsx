import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from './Motion';
import { SLIDESHOW_DEFAULT } from '../lib/constants';

const FALLBACK_PHOTO_SLIDES = SLIDESHOW_DEFAULT.filter((s) => Boolean(s.imageUrl));

/**
 * Hero section with "Hello Future Engineers" and sub-description on the left
 * (with no buttons), paired with a large auto-sliding photo carousel on the right.
 */
export default function HeroSplit({ slides = [], loading = false }) {
  const prefersReduced = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchStartX = useRef(null);

  const photoSlides = (slides.length > 0 ? slides : FALLBACK_PHOTO_SLIDES).filter(
    (s) => Boolean(s.imageUrl)
  );
  const activeSlides = photoSlides.length > 0 ? photoSlides : FALLBACK_PHOTO_SLIDES;
  const total = activeSlides.length;

  useEffect(() => {
    if (activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [activeIndex, total]);

  const isAutoPlaying = !prefersReduced && !manualPaused && !hovered && total > 1;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, total]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const currentSlide = activeSlides[activeIndex] || activeSlides[0];

  return (
    <section className="bg-bg border-b-2 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
        {/* Left: Heading + Sub-description only (no buttons) */}
        <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-ink">
            Hello
            <span className="block text-accent mt-0.5 sm:mt-1">Future Engineers</span>
          </h1>
          <p className="text-sm sm:text-xl font-medium text-muted max-w-md leading-relaxed">
            Dream Bigger Do Greater Things Build the Future
          </p>
        </div>

        {/* Right: Large Auto-Sliding Photo Showcase */}
        <div className="lg:col-span-7">
          {loading && activeSlides.length === 0 ? (
            <div className="h-[220px] sm:h-[360px] lg:h-[440px] rounded-2xl bg-surface border-l-4 border-accent animate-pulse" />
          ) : (
            <div
              className="relative h-[220px] sm:h-[360px] lg:h-[440px] rounded-2xl overflow-hidden border-l-4 border-accent bg-surface shadow-soft select-none"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current == null || total < 2) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const delta = endX - touchStartX.current;
                if (delta > 45) goPrev();
                if (delta < -45) goNext();
                touchStartX.current = null;
              }}
              aria-roledescription="carousel"
              aria-label="CIVISTA Highlights Slideshow"
            >
              {activeSlides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={slide.id || idx}
                    className={`absolute inset-0 transition-opacity duration-500 ease-smooth ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                    aria-hidden={!isActive}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.caption || `CIVISTA showcase ${idx + 1}`}
                      loading={idx === 0 || isActive ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                );
              })}

              {/* Scrim + Caption Overlay */}
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent pt-10 sm:pt-16 pb-3 sm:pb-4 px-3.5 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
                <div className="space-y-1.5 min-w-0">
                  {currentSlide?.category && (
                    <span className="inline-block px-2.5 py-0.5 rounded bg-accent text-ink text-[11px] font-bold tracking-wide uppercase">
                      {currentSlide.category}
                    </span>
                  )}
                  {currentSlide?.caption && (
                    <p className="text-xs sm:text-sm font-medium text-surface line-clamp-2 max-w-lg">
                      {currentSlide.caption}
                    </p>
                  )}
                </div>

                {/* Slide Controls: Prev / Dots / Next / Visible Pause Button */}
                {total > 1 && (
                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-end">
                    <div className="flex items-center gap-1.5 mr-1" role="tablist" aria-label="Slide indicators">
                      {activeSlides.map((slide, idx) => (
                        <button
                          key={slide.id || idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Show slide ${idx + 1}`}
                          aria-selected={idx === activeIndex}
                          className={`h-2 rounded-full transition-all duration-200 ${
                            idx === activeIndex
                              ? 'w-5 bg-accent'
                              : 'w-2 bg-surface/65 hover:bg-surface'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous slide"
                      className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-surface/90 text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next slide"
                      className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-surface/90 text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
                    >
                      <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setManualPaused((prev) => !prev)}
                      aria-label={manualPaused ? 'Resume slideshow autoplay' : 'Pause slideshow autoplay'}
                      className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-surface/90 text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
                    >
                      {manualPaused || prefersReduced ? (
                        <Play className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Pause className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
