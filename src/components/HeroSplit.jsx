import FocusCascade from './FocusCascade';
import { DecodeLabelReveal, MaskLineReveal } from './MaskDecodeReveal';
import { SLIDESHOW_DEFAULT } from '../lib/constants';

const FALLBACK_PHOTO_SLIDES = SLIDESHOW_DEFAULT.filter((s) => Boolean(s.imageUrl));

/**
 * Hero section with "Hello Future Engineers" and sub-description on the left
 * (no hero buttons, paired with Mask Decode Reveal typography) and the fanned
 * Focus Cascade showcase on the right.
 */
export default function HeroSplit({ slides = [], loading = false }) {
  const photoSlides = (slides.length > 0 ? slides : FALLBACK_PHOTO_SLIDES).filter(
    (s) => Boolean(s.imageUrl)
  );
  const activeSlides = photoSlides.length > 0 ? photoSlides : FALLBACK_PHOTO_SLIDES;

  return (
    <section className="bg-bg border-b-2 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
        {/* Left: Heading + Sub-description only (no buttons) */}
        <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
          <p className="text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-widest text-accent-deep">
            <DecodeLabelReveal text="CIVISTA · EST. 1983 · WAYANAD" />
          </p>

          <h1
            aria-label="Hello Future Engineers"
            className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-ink"
          >
            <MaskLineReveal as="span" text="Hello" className="block" />
            <MaskLineReveal
              as="span"
              text="Future Engineers"
              accentMask
              delay={120}
              className="block text-accent mt-0.5 sm:mt-1"
            />
          </h1>

          <p className="text-sm sm:text-xl font-medium text-muted max-w-md leading-relaxed">
            Dream Bigger Do Greater Things Build the Future
          </p>
        </div>

        {/* Right: Fanned 3D Focus Cascade Highlight Deck */}
        <div className="lg:col-span-7">
          <FocusCascade slides={activeSlides} loading={loading} />
        </div>
      </div>
    </section>
  );
}
