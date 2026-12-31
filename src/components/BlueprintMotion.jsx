import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './Motion';

export function BlueprintSvgSketch({ variant = 'truss', visible }) {
  if (variant === 'cad') {
    return (
      <svg
        viewBox="0 0 640 360"
        fill="none"
        aria-hidden="true"
        className={`w-full h-full opacity-25 ${visible ? 'bp-in' : ''}`}
      >
        <rect
          x="60"
          y="48"
          width="520"
          height="264"
          stroke="currentColor"
          strokeWidth="1.2"
          className="bp-line-draw"
        />
        <line
          x1="60"
          y1="140"
          x2="580"
          y2="140"
          stroke="currentColor"
          strokeWidth="1"
          className="bp-line-draw"
          style={{ transitionDelay: '120ms' }}
        />
        <line
          x1="280"
          y1="48"
          x2="280"
          y2="312"
          stroke="currentColor"
          strokeWidth="1"
          className="bp-line-draw"
          style={{ transitionDelay: '220ms' }}
        />
        <circle
          cx="430"
          cy="226"
          r="58"
          stroke="currentColor"
          strokeWidth="1.2"
          className="bp-line-draw"
          style={{ transitionDelay: '300ms' }}
        />
        <path
          d="M110 264 L230 176 L230 264 Z"
          stroke="currentColor"
          strokeWidth="1.1"
          className="bp-line-draw"
          style={{ transitionDelay: '360ms' }}
        />
      </svg>
    );
  }

  if (variant === 'elevation') {
    return (
      <svg
        viewBox="0 0 640 340"
        fill="none"
        aria-hidden="true"
        className={`w-full h-full opacity-25 ${visible ? 'bp-in' : ''}`}
      >
        <path
          d="M40 280 H600 M120 280 V120 L320 56 L520 120 V280"
          stroke="currentColor"
          strokeWidth="1.3"
          className="bp-line-draw"
        />
        <path
          d="M120 200 H520 M220 280 V120 M320 280 V56 M420 280 V120"
          stroke="currentColor"
          strokeWidth="1"
          className="bp-line-draw"
          style={{ transitionDelay: '160ms' }}
        />
        <path
          d="M120 120 L220 200 L320 120 L420 200 L520 120"
          stroke="currentColor"
          strokeWidth="1"
          className="bp-line-draw"
          style={{ transitionDelay: '260ms' }}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 680 320"
      fill="none"
      aria-hidden="true"
      className={`w-full h-full opacity-25 ${visible ? 'bp-in' : ''}`}
    >
      <path
        d="M32 256 H648 M88 256 L176 96 H504 L592 256"
        stroke="currentColor"
        strokeWidth="1.3"
        className="bp-line-draw"
      />
      <path
        d="M176 96 V256 M285 96 V256 M395 96 V256 M504 96 V256"
        stroke="currentColor"
        strokeWidth="1"
        className="bp-line-draw"
        style={{ transitionDelay: '140ms' }}
      />
      <path
        d="M88 256 L176 96 L285 256 L395 96 L504 256 L592 256"
        stroke="currentColor"
        strokeWidth="1"
        className="bp-line-draw"
        style={{ transitionDelay: '240ms' }}
      />
      <line
        x1="88"
        y1="286"
        x2="592"
        y2="286"
        stroke="currentColor"
        strokeWidth="0.9"
        className="bp-line-draw"
        style={{ transitionDelay: '320ms' }}
      />
    </svg>
  );
}

export function BlueprintSection({
  id,
  sectionNumber,
  edgeLabel,
  bgImage,
  svgVariant = 'truss',
  isFirst = false,
  className = '',
  children,
}) {
  const sectionRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(prefersReduced || isFirst);

  useEffect(() => {
    if (prefersReduced || isFirst) {
      setInView(true);
      return undefined;
    }

    const node = sectionRef.current;
    if (!node) return undefined;

    let done = false;
    let observer;

    const trigger = () => {
      if (done) return;
      done = true;
      setInView(true);
      observer?.disconnect();
    };

    const checkViewport = () => {
      if (done) return;
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 120) {
        trigger();
      }
    };

    checkViewport();

    if (!done && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 120) {
              trigger();
              break;
            }
          }
        },
        { threshold: 0, rootMargin: '120px 0px 120px 0px' }
      );
      observer.observe(node);
    }

    window.addEventListener('scroll', checkViewport, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', checkViewport);
    };
  }, [prefersReduced, isFirst]);

  // Scrubbed subtle vertical parallax on edge section numbers and amber edge labels
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || prefersReduced) {
      if (node) node.style.setProperty('--bp-parallax', '0px');
      return undefined;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const rect = node.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      const centerProgress = (rect.top + rect.height * 0.5 - viewportH * 0.5) / viewportH;
      const clamped = Math.max(-1, Math.min(1, centerProgress));
      const shift = Math.round(clamped * 22);
      node.style.setProperty('--bp-parallax', `${shift}px`);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReduced]);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative overflow-clip bp-section-shell border-b bp-section-divider ${className}`}
    >
      {/* Low-opacity monochrome architectural background photograph */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          aria-hidden="true"
          loading={isFirst ? 'eager' : 'lazy'}
          className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 opacity-20 pointer-events-none select-none"
        />
      )}

      {/* Faint architectural blueprint grid lines */}
      <div
        className="absolute inset-0 bp-grid-overlay pointer-events-none"
        aria-hidden="true"
      />

      {/* Dark blueprint wash / left-to-right readability scrim behind narrative copy */}
      <div
        className="absolute inset-0 bp-readability-scrim pointer-events-none"
        aria-hidden="true"
      />

      {/* Animated structural SVG line-draw wireframe */}
      <div
        className="hidden sm:block absolute right-8 top-10 w-[520px] lg:w-[660px] h-[280px] lg:h-[340px] pointer-events-none text-white/60"
        aria-hidden="true"
      >
        <BlueprintSvgSketch variant={svgVariant} visible={inView} />
      </div>

      {/* Edge-bleed cropped white section number in top-right (subtler on phones so content breathes) */}
      {sectionNumber && (
        <span
          aria-hidden="true"
          className="bp-display-font bp-edge-number pointer-events-none select-none absolute top-2 right-3 sm:-top-6 sm:-right-3 text-[52px] sm:text-[132px] lg:text-[168px] font-black leading-none tracking-tighter opacity-20 sm:opacity-90 z-10"
        >
          {sectionNumber}
        </span>
      )}

      {/* Rotated vertical amber section label along right edge (tablet/desktop only so phones use full width) */}
      {edgeLabel && (
        <span
          aria-hidden="true"
          className="hidden sm:block bp-display-font bp-vertical-edge-label pointer-events-none select-none absolute right-3 bottom-10 text-3xl lg:text-4xl font-extrabold tracking-tight opacity-95 z-10"
        >
          {edgeLabel}
        </span>
      )}

      {/* Foreground container — balanced symmetrical margins on phones, right safe gutter on sm+ */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 sm:pr-16 lg:pr-24 py-10 sm:py-20">
        {typeof children === 'function' ? children(inView) : children}
      </div>
    </section>
  );
}

export function BlueprintHeading({
  kicker,
  title,
  as = 'h2',
  visible = true,
  className = '',
}) {
  const HeadingTag = as;
  return (
    <div className={`space-y-0.5 ${className}`}>
      {kicker && (
        <p className="bp-display-font bp-kicker text-lg sm:text-2xl font-extrabold tracking-tight leading-none">
          {kicker}
        </p>
      )}
      <HeadingTag
        className={`bp-display-font bp-clip-reveal ${
          visible ? 'bp-in' : ''
        } text-3xl sm:text-5xl lg:text-[54px] font-black uppercase tracking-tight leading-[0.98] text-white`}
      >
        {title}
      </HeadingTag>
    </div>
  );
}

export function BlueprintPillar({ visible = true, delayIndex = 0, className = '', children }) {
  const prefersReduced = usePrefersReducedMotion();
  const delayMs = prefersReduced ? 0 : Math.min(delayIndex, 6) * 80;

  return (
    <div
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`bp-pillar-card ${visible ? 'bp-in' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
