import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import HeroSplit from '../components/HeroSplit';
import { ArrowButton } from '../components/ActionButton';
import { Reveal } from '../components/Motion';
import FullscreenChapterReveal from '../components/FullscreenChapterReveal';
import { CardSkeleton } from '../components/Skeleton';
import { fetchVisibleWithDefaults } from '../lib/firestore';
import {
  ASSOCIATION_NAME,
  COLLEGE_EMBLEM_URL,
  COLLEGE_NAME,
  DEPARTMENT_LABS_DEFAULT,
  LOGO_URL,
  resolveLabImage,
  SLIDESHOW_DEFAULT,
} from '../lib/constants';
import { useVisibility } from '../lib/visibility';

export default function HomePage() {
  const { visibility } = useVisibility();
  const [slides, setSlides] = useState([]);
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadHome() {
      setLoading(true);
      try {
        const [slidesData, labsData] = await Promise.all([
          fetchVisibleWithDefaults('portal_slideshow', SLIDESHOW_DEFAULT),
          fetchVisibleWithDefaults('portal_labs', DEPARTMENT_LABS_DEFAULT),
        ]);
        if (cancelled) return;
        setSlides(slidesData);
        setLabs(labsData);
      } catch {
        if (!cancelled) {
          setSlides(SLIDESHOW_DEFAULT);
          setLabs(DEPARTMENT_LABS_DEFAULT);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHome();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* 1. Big Auto-Slide Hero Section (Left Heading + Subtext only, Right Photo Carousel) */}
      {visibility.homeSections.slideshow !== false && (
        <HeroSplit slides={slides} loading={loading} />
      )}

      {/* 2. Centered College & CIVISTA Logos + Quoted Establishment History */}
      {visibility.homeSections.logosQuote !== false && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <Reveal>
            <div className="flex flex-col items-center text-center space-y-5 sm:space-y-6">
              <div className="flex items-center justify-center gap-4 sm:gap-8">
                <div className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl bg-surface border border-border shadow-soft p-2 sm:p-2.5 flex items-center justify-center">
                  <img
                    src={COLLEGE_EMBLEM_URL}
                    alt={`${COLLEGE_NAME} official logo`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl bg-surface border border-border shadow-soft p-2 sm:p-2.5 flex items-center justify-center">
                  <img
                    src="/logo.jpg"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackApplied) return;
                      e.currentTarget.dataset.fallbackApplied = '1';
                      e.currentTarget.src = LOGO_URL;
                    }}
                    alt={`${ASSOCIATION_NAME} association logo`}
                    className="h-full w-full object-contain rounded-lg"
                  />
                </div>
              </div>

              <blockquote className="max-w-3xl text-base sm:text-xl font-medium text-ink leading-relaxed">
                <span className="text-accent text-2xl sm:text-3xl font-bold leading-none align-top mr-1" aria-hidden="true">
                  “
                </span>
                Established in 1983 in Meenangadi, Wayanad by the Government of Kerala, {COLLEGE_NAME} and its Department of Civil Engineering have dedicated over four decades to preparing skilled engineers and builders of communities.
                <span className="text-accent text-2xl sm:text-3xl font-bold leading-none align-bottom ml-1" aria-hidden="true">
                  ”
                </span>
              </blockquote>
            </div>
          </Reveal>
        </section>
      )}

      {/* 2.5 Fullscreen Scroll-Driven Chapter Reveal */}
      <FullscreenChapterReveal />

      {/* 3. "Civil Labs" Picture Showcase Cards (List of Labs only; test/equipment details live on /labs) */}
      {visibility.pages.labs !== false && visibility.homeSections.civilLabs !== false && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-16">
          <div className="text-center space-y-1.5 mb-6 sm:mb-10">
            <p className="text-xs sm:text-sm font-semibold text-accent-deep">Department Facilities</p>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">
              Civil Labs
            </h2>
          </div>

          {loading ? (
            <CardSkeleton count={6} withImage />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {labs.map((lab, idx) => {
                const imgSrc = resolveLabImage(lab);
                return (
                  <Reveal key={lab.id || lab.name} delayIndex={idx}>
                    <Link
                      to="/labs"
                      className="block h-full group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <article className="rounded-2xl bg-surface border border-border shadow-soft overflow-hidden h-full flex flex-col group-hover:border-accent transition-colors duration-200">
                        <div className="h-40 sm:h-52 bg-bg border-b border-border overflow-hidden">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={lab.name}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-accent-deep">
                              <FlaskConical className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex-1 flex items-center justify-center text-center">
                          <h3 className="text-base sm:text-lg font-bold text-ink leading-snug group-hover:text-accent-deep transition-colors duration-200">
                            {lab.name}
                          </h3>
                        </div>
                      </article>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 4. About Us Summary + Redirect Button */}
      {visibility.pages.about !== false && visibility.homeSections.homeAbout !== false && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-12">
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border border-l-8 border-l-accent shadow-soft p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-sm font-semibold text-accent-deep">About Us</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                  {ASSOCIATION_NAME} — {COLLEGE_NAME}
                </h2>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  Operating under AICTE and the State Board of Technical Education, Kerala across a 20-acre campus in Wayanad, our Department of Civil Engineering brings together 11 faculty and laboratory staff members, six core laboratories, the LENSFED Student Chapter, and our annual Karnak Tech Fest.
                </p>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <ArrowButton to="/about">About Us</ArrowButton>
              </div>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
}
