import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Compass, ExternalLink } from 'lucide-react';
import {
  BlueprintHeading,
  BlueprintPillar,
  BlueprintSection,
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

export default function TechFestPage() {
  const [editions, setEditions] = useState([]);
  const [events, setEvents] = useState([]);
  const [festConfig, setFestConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const displayEvents = events;
  const primaryEdition = editions[0] || FESTS_DEFAULT[0];
  const isGoogleMode = festConfig?.mode === 'google' && Boolean(festConfig?.googleFormUrl);

  return (
    <div className="techfest-blueprint border-t-4 border-accent">
      {/* SECTION 01: Hero Masthead */}
      <BlueprintSection
        id="techfest-hero"
        sectionNumber="01"
        edgeLabel={FEST_NAME}
        bgImage={primaryEdition?.imageUrl || '/images/fest-karnak.jpg'}
        svgVariant="truss"
        isFirst
      >
        {(inView) => (
          <div className="space-y-6 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Back to CIVISTA</span>
              </Link>
              <span className="text-white/30" aria-hidden="true">·</span>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bp-panel-dark text-xs font-semibold tracking-wide text-white">
                <Compass className="h-3.5 w-3.5 bp-kicker shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>CIVISTA · {COLLEGE_SHORT_NAME} · Inter-Polytechnic Technical Fest</span>
              </div>
            </div>

            <BlueprintHeading
              as="h1"
              kicker="Annual Technical Fest"
              title={FEST_NAME}
              visible={inView}
            />

            <p className="text-sm sm:text-base text-white/90 max-w-[60ch] leading-relaxed">
              Where <strong className="font-semibold text-white">Civil Engineering students</strong> across Kerala’s polytechnics gather at <strong className="font-semibold text-white">{COLLEGE_NAME}</strong> to put surveying precision, CAD drafting, concrete mix design, and structural creativity to the test.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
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

              <a
                href="#techfest-events"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bp-cta-outline text-sm font-semibold"
              >
                <span>Explore Events</span>
              </a>
            </div>
          </div>
        )}
      </BlueprintSection>

      {/* SECTION 02: About KARNAK Narrative (Inspired by Slide 1) */}
      <BlueprintSection
        id="techfest-about"
        sectionNumber="02"
        edgeLabel="About"
        bgImage="/images/slide-lab.jpg"
        svgVariant="elevation"
      >
        {(inView) => (
          <div className="space-y-6">
            <BlueprintHeading
              as="h2"
              kicker="About"
              title={FEST_NAME}
              visible={inView}
            />

            <div className="space-y-4 max-w-[62ch] text-sm sm:text-base leading-[1.7] text-white/90">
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

            <div className="flex flex-wrap gap-3 pt-2 text-xs font-mono tabular-nums">
              <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">
                EST. 1983 · WAYANAD
              </span>
              <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">
                6 LAB TRACKS
              </span>
              <span className="px-3 py-1.5 rounded-lg bp-panel-dark text-white">
                OPEN TO ALL POLYTECHNICS
              </span>
            </div>
          </div>
        )}
      </BlueprintSection>

      {/* SECTION 03: Flagship EVENTS Cards (Inspired by Slide 2 — High-Contrast Amber Pillars) */}
      <BlueprintSection
        id="techfest-events"
        sectionNumber="03"
        edgeLabel="Events"
        bgImage="/images/lab-structural.jpg"
        svgVariant="cad"
      >
        {(inView) => (
          <div className="space-y-6 sm:space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
              <BlueprintHeading
                as="h2"
                kicker="Flagship"
                title="Events"
                visible={inView}
              />
              <p className="text-xs sm:text-sm text-white/80 max-w-md">
                {events.length > 0
                  ? 'Live competition tracks configured for the upcoming edition.'
                  : 'Signature civil engineering competitions spanning surveying, drafting, concrete testing, and structural modelling.'}
              </p>
            </div>

            {error && (
              <div className="rounded-xl bp-panel-dark p-4 text-sm text-white">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
              {displayEvents.map((ev, idx) => {
                const bgTexture = ev.texture || EVENT_TEXTURES[idx % EVENT_TEXTURES.length];
                const typeLabel = (ev.type || 'individual').toUpperCase();
                const numericFee = Number(ev.fee);
                const feeLabel =
                  Number.isFinite(numericFee) && numericFee > 0
                    ? `₹${numericFee}`
                    : ev.track || (ev.fee && String(ev.fee) !== '0' ? String(ev.fee) : 'OPEN ENTRY');

                return (
                  <BlueprintPillar
                    key={ev.id || ev.name}
                    visible={inView}
                    delayIndex={idx}
                    className="h-full"
                  >
                    <article className="relative h-full min-h-0 sm:min-h-[250px] rounded-2xl sm:rounded-[28px] bp-amber-card overflow-hidden p-4 sm:p-5 flex flex-col justify-between gap-4 sm:gap-5 shadow-soft">
                      {/* Subtle monochrome architectural texture inside amber card */}
                      <img
                        src={bgTexture}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover grayscale mix-blend-multiply opacity-15 pointer-events-none select-none"
                      />

                      <div className="relative z-10 space-y-4">
                        {/* Corner Metadata Badges */}
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold tracking-wide">
                          <span className="px-2 py-0.5 rounded-full bp-amber-badge whitespace-nowrap">
                            {typeLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bp-amber-outline-badge tabular-nums whitespace-nowrap">
                            {feeLabel}
                          </span>
                        </div>

                        <h3 className="bp-display-font text-lg sm:text-xl font-extrabold leading-tight tracking-tight">
                          {ev.name}
                        </h3>

                        {ev.description && (
                          <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-90">
                            {ev.description}
                          </p>
                        )}
                      </div>

                      <div className="relative z-10 pt-3 border-t bp-card-divider flex items-center justify-between text-xs font-bold tabular-nums">
                        <span>{`TRACK 0${idx + 1}`}</span>
                        <Link
                          to="/techfest/register"
                          className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-75"
                        >
                          <span>Enter</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </BlueprintPillar>
                );
              })}
            </div>

            {/* Registration invitation banner */}
            <div className="rounded-2xl bp-panel-dark p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="bp-display-font text-base sm:text-lg font-bold text-white">
                  Participating from another polytechnic or college?
                </h3>
                <p className="text-xs sm:text-sm text-white/80">
                  Open the dedicated registration sheet to view active team rules, schedule status, and submit your entry.
                </p>
              </div>
              <Link
                to="/techfest/register"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bp-cta-amber text-sm font-bold shrink-0"
              >
                <span>Open Registration</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </BlueprintSection>

      {/* SECTION 04: Recent Editions Archive */}
      <BlueprintSection
        id="techfest-archive"
        sectionNumber="04"
        edgeLabel="Archive"
        bgImage="/images/fest-karnak.jpg"
        svgVariant="truss"
        className="border-b-0"
      >
        {(inView) => (
          <div className="space-y-8">
            <BlueprintHeading
              as="h2"
              kicker="Past & Current"
              title="Editions"
              visible={inView}
            />

            {loading ? (
              <ListSkeleton count={2} />
            ) : (
              <div className="space-y-6">
                {editions.map((edition, idx) => {
                  const highlights = Array.isArray(edition.highlights) ? edition.highlights : [];
                  return (
                    <BlueprintPillar key={edition.id || idx} visible={inView} delayIndex={idx}>
                      <article className="rounded-2xl bp-panel-dark overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                        {edition.imageUrl && (
                          <div className="relative lg:col-span-5 border-b lg:border-b-0 lg:border-r bp-section-divider">
                            <img
                              src={edition.imageUrl}
                              alt={edition.title}
                              loading="lazy"
                              className="w-full h-44 sm:h-60 lg:h-full object-cover"
                            />
                            {edition.year && (
                              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bp-amber-card text-xs font-extrabold tabular-nums">
                                {edition.year}
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          className={`p-4 sm:p-8 space-y-3.5 sm:space-y-4 ${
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

                          <h3 className="bp-display-font text-xl sm:text-2xl font-extrabold text-white">
                            {edition.title}
                          </h3>

                          {edition.description && (
                            <p className="text-sm sm:text-base text-white/85 whitespace-pre-line max-w-[62ch] leading-relaxed">
                              {edition.description}
                            </p>
                          )}

                          {highlights.length > 0 && (
                            <div className="pt-4 border-t bp-section-divider space-y-3">
                              <p className="text-xs font-semibold uppercase tracking-wider bp-kicker">
                                Edition Highlights
                              </p>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {highlights.map((item, hIdx) => (
                                  <li
                                    key={`${item}-${hIdx}`}
                                    className="flex items-start gap-2 rounded-lg bp-panel-dark px-3 py-2 text-xs sm:text-sm text-white/90"
                                  >
                                    <CheckCircle2
                                      className="h-4 w-4 bp-kicker shrink-0 mt-0.5"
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
                    </BlueprintPillar>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </BlueprintSection>
    </div>
  );
}
