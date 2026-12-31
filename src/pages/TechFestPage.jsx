import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
} from 'lucide-react';
import {
  BlueprintHeading,
  BlueprintSvgSketch,
} from '../components/BlueprintMotion';
import { ListSkeleton } from '../components/Skeleton';
import {
  COLLEGE_NAME,
  COLLEGE_SHORT_NAME,
  FEST_EVENTS_DEFAULT,
  FEST_NAME,
  FESTS_DEFAULT,
} from '../lib/constants';
import { fetchDocument, fetchVisibleWithDefaults } from '../lib/firestore';

const EVENT_TEXTURES = [
  '/images/slide-lab.jpg',
  '/images/lab-cad.jpg',
  '/images/lab-geotech.jpg',
  '/images/lab-structural.jpg',
  '/images/slide-activity.jpg',
];

const CHAPTER_HASH_MAP = {
  '#techfest-hero': 0,
  '#techfest-about': 1,
  '#techfest-events': 2,
  '#techfest-archive': 3,
};

function EventsStrip({ events = [], textures = [], registerHref, isGoogleMode }) {
  const rowRef = useRef(null);
  const [activeCard, setActiveCard] = useState(0);

  const count = events.length;

  const scrollToCard = useCallback(
    (idx) => {
      const row = rowRef.current;
      if (!row || count === 0) return;
      const cards = row.querySelectorAll('[data-event-card]');
      const target = cards[idx];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        setActiveCard(idx);
      }
    },
    [count]
  );

  const handleTrackScroll = () => {
    const row = rowRef.current;
    if (!row || count <= 1) return;
    const maxScroll = Math.max(1, row.scrollWidth - row.clientWidth);
    const ratio = row.scrollLeft / maxScroll;
    setActiveCard(Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))));
  };

  const handleWheel = (e) => {
    const row = rowRef.current;
    if (!row || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const atStart = row.scrollLeft <= 1 && e.deltaY < 0;
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2 && e.deltaY > 0;
    if (!atStart && !atEnd) {
      e.preventDefault();
      row.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls & Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded bp-cta-amber text-[11px] font-mono font-bold tabular-nums">
            {String(activeCard + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <span className="text-[11px] font-mono uppercase tracking-wider text-white/75">
            Scroll or drag across event tracks
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {events.map((ev, idx) => (
            <button
              key={ev.id || idx}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`Jump to event ${idx + 1}: ${ev.name}`}
              className={`h-6 px-2 rounded text-[11px] font-mono font-bold tabular-nums transition-colors ${
                idx === activeCard
                  ? 'bp-cta-amber'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {String(idx + 1).padStart(2, '0')}
            </button>
          ))}
          <button
            type="button"
            disabled={activeCard <= 0}
            onClick={() => scrollToCard(Math.max(0, activeCard - 1))}
            aria-label="Scroll previous event"
            className="ml-1 h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-accent hover:text-ink disabled:opacity-35 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={activeCard >= count - 1}
            onClick={() => scrollToCard(Math.min(count - 1, activeCard + 1))}
            aria-label="Scroll next event"
            className="h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-accent hover:text-ink disabled:opacity-35 flex items-center justify-center transition-colors"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal 5-Card Film Track */}
      <div
        ref={rowRef}
        onScroll={handleTrackScroll}
        onWheel={handleWheel}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth tf-scroll-row pb-2"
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

          return (
            <article
              key={ev.id || ev.name}
              data-event-card
              className="w-[258px] sm:w-[276px] shrink-0 snap-start rounded-2xl bp-amber-card overflow-hidden flex flex-col justify-between shadow-soft"
            >
              <div className="relative h-28 overflow-hidden border-b bp-card-divider">
                {bgTexture && (
                  <img
                    src={bgTexture}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-full h-full object-cover grayscale mix-blend-multiply opacity-35 pointer-events-none select-none"
                  />
                )}
                <div className="absolute inset-0 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wide">
                    <span className="px-2 py-0.5 rounded-full bp-amber-badge">{typeLabel}</span>
                    <span className="px-2 py-0.5 rounded-full bp-amber-outline-badge tabular-nums">
                      {feeLabel}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="bp-display-font text-3xl font-black leading-none tracking-tighter opacity-25 self-end select-none"
                  >
                    {trackNum}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="bp-display-font text-base sm:text-lg font-extrabold leading-tight tracking-tight">
                    {ev.name}
                  </h3>
                  {ev.description && (
                    <p className="text-xs font-medium leading-relaxed opacity-90 line-clamp-3">
                      {ev.description}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t bp-card-divider flex items-center justify-between text-xs font-bold tabular-nums">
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

      {/* Compact Registration Callout */}
      <div className="rounded-xl bp-panel-dark px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-white/85">
          Participating from another polytechnic or college?
        </p>
        {isGoogleMode ? (
          <a
            href={registerHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bp-cta-amber text-xs font-bold shrink-0 self-start sm:self-auto"
          >
            <span>Open Registration</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </a>
        ) : (
          <Link
            to="/techfest/register"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bp-cta-amber text-xs font-bold shrink-0 self-start sm:self-auto"
          >
            <span>Open Registration</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

export default function TechFestPage() {
  const { hash } = useLocation();
  const [editions, setEditions] = useState([]);
  const [events, setEvents] = useState([]);
  const [festConfig, setFestConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeIndex, setActiveIndex] = useState(() => CHAPTER_HASH_MAP[hash] ?? 0);
  const shellRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(0);

  useEffect(() => {
    if (hash && CHAPTER_HASH_MAP[hash] !== undefined) {
      setActiveIndex(CHAPTER_HASH_MAP[hash]);
    }
  }, [hash]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [editionsData, eventsData, cfgData] = await Promise.all([
          fetchVisibleWithDefaults('portal_fests', FESTS_DEFAULT),
          fetchVisibleWithDefaults('portal_fest_events', FEST_EVENTS_DEFAULT),
          fetchDocument('portal_fest_config', 'config'),
        ]);
        if (cancelled) return;

        const recent = [...editionsData]
          .sort((a, b) => {
            const yearDiff = Number(b.year || 0) - Number(a.year || 0);
            if (yearDiff !== 0) return yearDiff;
            return Number(a.order ?? 999) - Number(b.order ?? 999);
          })
          .slice(0, 2);
        setEditions(recent);
        setEvents(eventsData);
        setFestConfig(cfgData);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load tech fest deck.');
          setEditions(FESTS_DEFAULT);
          setEvents(FEST_EVENTS_DEFAULT);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    const node = shellRef.current;
    if (!node) return undefined;
    const measure = () => {
      if (node.clientWidth > 0) setStageWidth(node.clientWidth);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(node);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const displayEvents = events.length > 0 ? events : FEST_EVENTS_DEFAULT;
  const primaryEdition = editions[0] || FESTS_DEFAULT[0];
  const isGoogleMode = festConfig?.mode === 'google' && Boolean(festConfig?.googleFormUrl);

  const chapters = [
    {
      id: 'karnak',
      num: '01',
      kicker: 'Annual Technical Fest',
      title: FEST_NAME,
      edgeLabel: FEST_NAME,
      bgImage: primaryEdition?.imageUrl || '/images/fest-karnak.jpg',
      svgVariant: 'truss',
      renderContent: (isOpen) => (
        <div className="space-y-5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bp-panel-dark text-xs font-semibold tracking-wide text-white">
            <Compass className="h-3.5 w-3.5 bp-kicker shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>CIVISTA · {COLLEGE_SHORT_NAME} · Inter-Polytechnic Technical Fest</span>
          </div>

          <BlueprintHeading
            as="h1"
            kicker="Annual Technical Fest"
            title={FEST_NAME}
            visible={isOpen}
          />

          <p className="text-sm sm:text-base text-white/90 max-w-[60ch] leading-relaxed">
            Where <strong className="font-semibold text-white">Civil Engineering students</strong> across Kerala’s polytechnics gather at <strong className="font-semibold text-white">{COLLEGE_NAME}</strong> to put surveying precision, CAD drafting, concrete mix design, and structural creativity to the test.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isGoogleMode ? (
              <a
                href={festConfig.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bp-cta-amber text-sm font-bold shadow-soft"
              >
                <span>Register for {FEST_NAME}</span>
                <ExternalLink className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </a>
            ) : (
              <Link
                to="/techfest/register"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bp-cta-amber text-sm font-bold shadow-soft"
              >
                <span>Register for {FEST_NAME}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setActiveIndex(2)}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bp-cta-outline text-sm font-semibold"
            >
              <span>Explore Events</span>
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'about',
      num: '02',
      kicker: 'About',
      title: FEST_NAME,
      edgeLabel: 'About',
      bgImage: '/images/slide-lab.jpg',
      svgVariant: 'elevation',
      renderContent: (isOpen) => (
        <div className="space-y-5 max-w-2xl">
          <BlueprintHeading
            as="h2"
            kicker="About"
            title={FEST_NAME}
            visible={isOpen}
          />

          <div className="space-y-3.5 max-w-[62ch] text-sm sm:text-base leading-[1.68] text-white/90">
            <p>
              Hosted annually by <strong className="font-semibold text-white">CIVISTA — the Civil Engineering Association</strong> at <strong className="font-semibold text-white">{COLLEGE_NAME}</strong>, <strong className="font-semibold text-white">{FEST_NAME}</strong> serves as Wayanad’s flagship platform bringing together diploma civil engineering talent under the banner of practical innovation.
            </p>
            <p>
              Built upon a department established in <strong className="font-semibold text-white">1983</strong> and powered by <strong className="font-semibold text-white">6 specialized laboratories</strong> alongside the <strong className="font-semibold text-white">LENSFED Student Chapter</strong>, the festival blends real site engineering challenges with technical drafting and concrete technology.
            </p>
            <p>
              Visiting student teams from polytechnic colleges across Kerala compete in timed field challenges, present structural models, and engage directly with practising engineers and faculty mentors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-mono tabular-nums">
            <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">EST. 1983 · WAYANAD</span>
            <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">6 LAB TRACKS</span>
            <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">OPEN TO ALL POLYTECHNICS</span>
          </div>
        </div>
      ),
    },
    {
      id: 'events',
      num: '03',
      kicker: 'Flagship',
      title: 'Events',
      edgeLabel: 'Events',
      bgImage: '/images/lab-structural.jpg',
      svgVariant: 'cad',
      renderContent: (isOpen) => (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <BlueprintHeading
              as="h2"
              kicker="Flagship"
              title="Events"
              visible={isOpen}
            />
            <p className="text-xs sm:text-sm text-white/80 max-w-md">
              Signature civil engineering competitions spanning surveying, drafting, concrete testing, and structural modelling.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bp-panel-dark p-3.5 text-sm text-white">{error}</div>
          )}

          <EventsStrip
            events={displayEvents}
            textures={EVENT_TEXTURES}
            registerHref={festConfig?.googleFormUrl}
            isGoogleMode={isGoogleMode}
          />
        </div>
      ),
    },
    {
      id: 'archive',
      num: '04',
      kicker: 'Past & Current',
      title: 'Editions',
      edgeLabel: 'Archive',
      bgImage: '/images/fest-karnak.jpg',
      svgVariant: 'truss',
      renderContent: (isOpen) => (
        <div className="space-y-5">
          <BlueprintHeading
            as="h2"
            kicker="Past & Current"
            title="Editions"
            visible={isOpen}
          />

          {loading ? (
            <ListSkeleton count={1} />
          ) : (
            <div className="space-y-4">
              {editions.slice(0, 1).map((edition, idx) => {
                const highlights = Array.isArray(edition.highlights) ? edition.highlights : [];
                return (
                  <article
                    key={edition.id || idx}
                    className="rounded-2xl bp-panel-dark overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                  >
                    {edition.imageUrl && (
                      <div className="relative lg:col-span-5 border-b lg:border-b-0 lg:border-r bp-section-divider">
                        <img
                          src={edition.imageUrl}
                          alt={edition.title}
                          loading="lazy"
                          className="w-full h-44 sm:h-52 lg:h-full object-cover"
                        />
                        {edition.year && (
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bp-amber-card text-xs font-extrabold tabular-nums">
                            {edition.year}
                          </span>
                        )}
                      </div>
                    )}

                    <div
                      className={`p-4 sm:p-6 space-y-3 ${
                        edition.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        {edition.year && (
                          <span className="px-2.5 py-0.5 rounded bp-cta-amber font-mono font-bold tabular-nums">
                            {edition.year}
                          </span>
                        )}
                        {edition.date && (
                          <span className="inline-flex items-center gap-1.5 text-white/80 font-medium">
                            <Calendar className="h-4 w-4 bp-kicker" strokeWidth={1.75} aria-hidden="true" />
                            <span>{edition.date}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="bp-display-font text-lg sm:text-xl font-extrabold text-white">
                        {edition.title}
                      </h3>

                      {edition.description && (
                        <p className="text-xs sm:text-sm text-white/85 whitespace-pre-line max-w-[60ch] leading-relaxed">
                          {edition.description}
                        </p>
                      )}

                      {highlights.length > 0 && (
                        <div className="pt-3 border-t bp-section-divider space-y-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider bp-kicker">
                            Edition Highlights
                          </p>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {highlights.map((item, hIdx) => (
                              <li
                                key={`${item}-${hIdx}`}
                                className="flex items-start gap-2 rounded-lg bp-panel-dark px-2.5 py-1.5 text-xs text-white/90"
                              >
                                <CheckCircle2
                                  className="h-3.5 w-3.5 bp-kicker shrink-0 mt-0.5"
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ),
    },
  ];

  const count = chapters.length;
  const effectiveWidth = stageWidth > 0 ? stageWidth : 1200;
  const closedWidth = 76;
  const openWidth = Math.max(460, effectiveWidth - (count - 1) * closedWidth);

  const handleTabKeyDown = (e, idx) => {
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
    <div className="techfest-blueprint border-t-4 border-accent min-h-[calc(100vh-140px)]">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-3 sm:space-y-4">
        {/* Top Utility Bar: Back to CIVISTA + Quick Chapter Jump */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Back to CIVISTA</span>
          </Link>

          <div className="hidden md:flex items-center gap-1.5" role="navigation" aria-label="TechFest chapters">
            {chapters.map((chap, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold transition-colors ${
                    selected
                      ? 'bp-cta-amber'
                      : 'bp-panel-dark text-white/80 hover:text-white'
                  }`}
                >
                  {chap.num} · {chap.edgeLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Entire TechFest Rotating Tab Accordion Deck */}
        <div ref={shellRef} className="tf-rta-shell shadow-soft">
          {/* Desktop Horizontal Rotating Tab Accordion (md+) */}
          <div className="hidden md:block tf-rta-stage" role="tablist" aria-label="Karnak Tech Fest Chapters">
            {chapters.map((chap, idx) => {
              const isOpen = idx === activeIndex;
              const visibleWidth = isOpen ? openWidth : closedWidth;
              const leftOffset =
                idx <= activeIndex
                  ? idx * closedWidth
                  : (idx - 1) * closedWidth + openWidth;
              const clipRight = Math.max(0, openWidth - visibleWidth);

              return (
                <div key={chap.id}>
                  <section
                    data-open={isOpen ? 'true' : 'false'}
                    aria-hidden={!isOpen}
                    style={{
                      width: `${openWidth}px`,
                      transform: `translate3d(${leftOffset}px, 0, 0)`,
                      clipPath: `inset(0 ${clipRight}px 0 0)`,
                      zIndex: isOpen ? 10 : 5,
                    }}
                    className={`tf-rta-panel ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                  >
                    {/* Monochrome photo texture + blueprint grid + dark scrim */}
                    {chap.bgImage && (
                      <img
                        src={chap.bgImage}
                        alt=""
                        aria-hidden="true"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 opacity-20 pointer-events-none select-none"
                      />
                    )}
                    <div className="absolute inset-0 bp-grid-overlay pointer-events-none" aria-hidden="true" />
                    <div className="absolute inset-0 bp-readability-scrim pointer-events-none" aria-hidden="true" />

                    {/* Structural SVG Wireframe */}
                    <div
                      className="hidden lg:block absolute right-10 top-10 w-[500px] h-[270px] pointer-events-none text-white/55"
                      aria-hidden="true"
                    >
                      <BlueprintSvgSketch variant={chap.svgVariant} visible={isOpen} />
                    </div>

                    {/* Large Top-Right Edge-Bleed Section Number inside Expanded Card */}
                    <span
                      aria-hidden="true"
                      className="bp-display-font pointer-events-none select-none absolute -top-5 -right-2 text-[132px] lg:text-[156px] font-black leading-none tracking-tighter text-white/90 z-10"
                    >
                      {chap.num}
                    </span>

                    {/* Closed 76px Vertical Rotating Tab Strip */}
                    <div className="tf-rta-rot" aria-hidden={isOpen}>
                      <span
                        className="bp-display-font text-2xl font-black text-white/40 text-center tabular-nums"
                        style={{ width: `${closedWidth}px` }}
                      >
                        {chap.num}
                      </span>
                      <div
                        className="tf-rta-rot-label bp-display-font text-2xl font-extrabold uppercase tracking-tight"
                        style={{
                          transform: `translateX(${closedWidth * 0.5}px) translateX(-50%) rotate(180deg)`,
                        }}
                      >
                        {chap.edgeLabel}
                      </div>
                    </div>

                    {/* Expanded Chapter Content */}
                    <div className="tf-rta-content relative z-20 h-full overflow-y-auto p-7 lg:p-10 pr-12 flex flex-col justify-center">
                      {chap.renderContent(isOpen)}
                    </div>
                  </section>

                  {/* Strictly Scoped Closed Tab Click / Hover Hit Target */}
                  {!isOpen && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      aria-label={`Open chapter ${chap.num}: ${chap.title}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      style={{
                        width: `${closedWidth}px`,
                        transform: `translate3d(${leftOffset}px, 0, 0)`,
                        zIndex: 20,
                      }}
                      className="absolute inset-y-0 left-0 bg-transparent cursor-pointer hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    />
                  )}

                  {idx < count - 1 && (
                    <div
                      aria-hidden="true"
                      className="tf-rta-divider"
                      style={{
                        transform: `translate3d(${leftOffset + visibleWidth - 1}px, 0, 0)`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile Responsive Vertical Accordion (< md) */}
          <div className="md:hidden">
            {chapters.map((chap, idx) => {
              const isOpen = idx === activeIndex;
              return (
                <div
                  key={chap.id}
                  data-open={isOpen ? 'true' : 'false'}
                  className="tf-rta-mobile-card relative overflow-clip"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                      isOpen ? 'bp-cta-amber' : 'bg-transparent text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold tabular-nums opacity-85 shrink-0">
                        {chap.num}
                      </span>
                      <span className="bp-display-font text-base font-extrabold uppercase tracking-tight truncate">
                        {chap.edgeLabel}
                      </span>
                    </div>
                    <ChevronDown
                      className="tf-rta-chevron h-4 w-4 shrink-0"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </button>

                  <div className="tf-rta-mobile-panel">
                    <div className="tf-rta-mobile-inner relative">
                      {chap.bgImage && (
                        <img
                          src={chap.bgImage}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover grayscale opacity-15 pointer-events-none select-none"
                        />
                      )}
                      <div className="relative z-10 p-4 sm:p-5">
                        {chap.renderContent(isOpen)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
