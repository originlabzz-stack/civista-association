import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePrefersReducedMotion } from './Motion';

const LEGACY_CHAPTERS = [
  {
    id: 'foundation',
    index: '01',
    kicker: 'Est. 1983 · Wayanad',
    title: 'Department Foundation',
    summary:
      'Inaugurated in 1983 across a 20-acre campus in Meenangadi, equipping Kerala’s diploma civil engineers under SBTE and AICTE.',
    imageUrl: '/images/slide-college.jpg',
    to: '/about',
    cta: 'Read Heritage',
  },
  {
    id: 'labs',
    index: '02',
    kicker: 'Hands-On Infrastructure',
    title: 'Six Specialized Civil Labs',
    summary:
      'Practical command across Total Station surveying, geotechnical compaction tests, concrete technology, environmental analysis, and CAD studios.',
    imageUrl: '/images/slide-lab.jpg',
    to: '/labs',
    cta: 'Inspect Laboratories',
  },
  {
    id: 'field',
    index: '03',
    kicker: 'Industry & Community',
    title: 'Field Practice & LENSFED',
    summary:
      'Connecting classroom theory with live traverses, licensed civil supervisor workshops, and social engineering outreach across Wayanad.',
    imageUrl: '/images/slide-activity.jpg',
    to: '/lensfed',
    cta: 'Explore Chapter',
  },
  {
    id: 'karnak',
    index: '04',
    kicker: 'Annual Showcase',
    title: 'Karnak Technical Fest',
    summary:
      'Inviting polytechnics across Kerala to compete in surveying challenges, concrete cube design, CAD marathons, and structural modelling.',
    imageUrl: '/images/fest-karnak.jpg',
    to: '/techfest',
    cta: 'View Karnak Deck',
  },
];

/**
 * EffectAtlas Fullscreen Chapter Reveal adapted cleanly for mobile & desktop:
 * Native non-blocking scroll progress drives bottom-up clip-path wipes (`inset((1-amount)*100% 0 0 0)`),
 * rising hairline borders, subtle image drift parallax, and interactive chapter jump pills.
 */
export default function FullscreenChapterReveal() {
  const prefersReduced = usePrefersReducedMotion();
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [manualActive, setManualActive] = useState(0);

  const count = LEGACY_CHAPTERS.length;
  const maxStep = count - 1;

  useEffect(() => {
    if (prefersReduced) return undefined;
    let rafId = 0;

    const measureScroll = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = -rect.top / totalScrollable;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(measureScroll);
    };

    measureScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReduced]);

  const jumpToChapter = (idx) => {
    if (prefersReduced) {
      setManualActive(idx);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const totalScrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + (idx / maxStep) * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scaled = prefersReduced ? manualActive : progress * maxStep;
  const activeIdx = Math.min(maxStep, Math.floor(scaled + 0.42));
  const activeChapter = LEGACY_CHAPTERS[activeIdx] || LEGACY_CHAPTERS[0];

  return (
    <section
      aria-label="CIVISTA Department Chapters"
      ref={trackRef}
      className={prefersReduced ? 'max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-16' : 'relative min-h-[210vh] sm:min-h-[250vh] max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-16'}
    >
      <div className={prefersReduced ? '' : 'sticky top-16 sm:top-24'}>
        <div className="fcr-stage rounded-2xl border border-border shadow-soft h-[390px] sm:h-[500px] lg:h-[540px]">
          {/* Stacked Clip-Path Wiped Chapters */}
          {LEGACY_CHAPTERS.map((chap, idx) => {
            const amount =
              idx === 0
                ? 1
                : prefersReduced
                ? manualActive >= idx
                  ? 1
                  : 0
                : Math.max(0, Math.min(1, scaled - (idx - 1)));
            const topInsetPct = (1 - amount) * 100;
            const driftLocal = Math.max(0, Math.min(1, scaled - (idx - 1)));
            const driftY = prefersReduced ? 0 : -driftLocal * 36;
            const scale = prefersReduced ? 1 : 1 + driftLocal * 0.025;

            return (
              <div
                key={chap.id}
                className="fcr-layer"
                style={{
                  zIndex: idx + 1,
                  clipPath: `inset(${topInsetPct}% 0 0 0)`,
                }}
              >
                <img
                  src={chap.imageUrl}
                  alt={chap.title}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="fcr-media"
                  style={{
                    transform: `translate3d(0, ${driftY}px, 0) scale(${scale})`,
                  }}
                />
                <div className="absolute inset-0 fcr-scrim" />
                {idx > 0 && amount > 0 && amount < 1 && (
                  <div className="fcr-hairline" style={{ top: `${topInsetPct}%` }} />
                )}
              </div>
            );
          })}

          {/* Top Bar: Interactive Chapter Pills & Progress Dots */}
          <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 p-3.5 sm:p-6">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Story chapters">
              {LEGACY_CHAPTERS.map((chap, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToChapter(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold transition-colors ${
                      isActive
                        ? 'bg-accent text-ink'
                        : 'bg-ink/65 text-surface/85 border border-surface/20 hover:bg-ink'
                    }`}
                  >
                    {chap.index}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
              {LEGACY_CHAPTERS.map((chap, idx) => (
                <span
                  key={chap.id}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    idx === activeIdx ? 'w-5 bg-accent' : 'w-2 bg-surface/40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Bottom Narrative Overlay for Active Chapter */}
          <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-accent font-semibold">
                {activeChapter.kicker}
              </p>
              <h2 className="text-xl sm:text-3xl font-bold text-surface tracking-tight leading-tight">
                {activeChapter.title}
              </h2>
              <p className="text-xs sm:text-sm text-surface/90 leading-relaxed line-clamp-3 sm:line-clamp-none">
                {activeChapter.summary}
              </p>
            </div>

            <Link
              to={activeChapter.to}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-accent text-ink hover:bg-accent-hover text-xs sm:text-sm font-bold shrink-0 self-start sm:self-end transition-colors"
            >
              <span>{activeChapter.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
