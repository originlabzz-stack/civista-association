import { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReduced(e.matches);
    setPrefersReduced(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return prefersReduced;
}

export function Reveal({ children, delayIndex = 0, className = '' }) {
  const ref = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(true);
      return undefined;
    }

    const node = ref.current;
    if (!node) return undefined;

    let done = false;
    let observer;

    const reveal = () => {
      if (done) return;
      done = true;
      setVisible(true);
      observer?.disconnect();
      window.removeEventListener('scroll', checkViewport);
      window.removeEventListener('resize', checkViewport);
    };

    const checkViewport = () => {
      if (done) return;
      const rect = node.getBoundingClientRect();
      // Reveal if in viewport, within 140px below fold, or already scrolled past above fold
      if (rect.top <= window.innerHeight + 140) {
        reveal();
      }
    };

    checkViewport();
    if (done) return undefined;

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 140) {
              reveal();
              break;
            }
          }
        },
        { threshold: 0, rootMargin: '200px 0px 140px 0px' }
      );
      observer.observe(node);
    }

    window.addEventListener('scroll', checkViewport, { passive: true });
    window.addEventListener('resize', checkViewport, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', checkViewport);
      window.removeEventListener('resize', checkViewport);
    };
  }, [prefersReduced]);

  const delayMs = prefersReduced ? 0 : Math.min(delayIndex, 3) * 45;

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-base ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
