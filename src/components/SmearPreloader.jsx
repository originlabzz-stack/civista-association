import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from './Motion';

const SESSION_KEY = 'civista_preloader_seen';

const PRELOADER_LINES = [
  'CIVISTA · EST 1983',
  'GPTC MEENANGADI',
  'CIVIL ENGINEERING',
];

function quinticTurn(t, k = 0.38) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < k) return k * Math.pow(t / k, 5);
  return 1 - (1 - k) * Math.pow((1 - t) / (1 - k), 5);
}

function cubicLift(t, k = 0.42) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < k) return k * Math.pow(t / k, 3);
  return 1 - (1 - k) * Math.pow((1 - t) / (1 - k), 3);
}

function buildSmearShadow(offsetPx, maxStamps, dir) {
  if (Math.abs(offsetPx) < 1) return 'none';
  const stops = [];
  for (let i = 1; i <= maxStamps; i += 1) {
    const ratio = i / maxStamps;
    const dist = Math.round(dir * Math.pow(ratio, 1.7) * offsetPx * 10) / 10;
    const alpha = Math.round(Math.pow(1 - ratio, 1.5) * 42);
    if (alpha < 2) continue;
    stops.push(`${dist}px 0 rgb(248 246 246 / ${alpha}%)`);
  }
  return stops.length > 0 ? stops.join(', ') : 'none';
}

export default function SmearPreloader() {
  const { pathname } = useLocation();
  const prefersReduced = usePrefersReducedMotion();

  const [active, setActive] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  const coverRef = useRef(null);
  const wordRefs = useRef([]);
  const firstLetterRefs = useRef([]);
  const lastLetterRefs = useRef([]);
  const rafRef = useRef(0);

  const dismiss = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage
    }
    setActive(false);
  }, []);

  useEffect(() => {
    if (pathname.startsWith('/admin') || prefersReduced) {
      dismiss();
    }
  }, [pathname, prefersReduced, dismiss]);

  useEffect(() => {
    if (!active || prefersReduced) return undefined;

    const coverEl = coverRef.current;
    if (!coverEl) return undefined;

    const startTime = performance.now();
    const sweepMs = 1180;
    const holdMs = 340;
    const coverDelay = 120;
    const coverDur = 760;
    const staggers = [60, 140, 220];
    const settleOffsets = [0.06, -0.04, 0.03];

    const step = (now) => {
      const elapsed = now - startTime;
      const vw = window.innerWidth || 1024;
      let latestDone = 0;

      for (let i = 0; i < PRELOADER_LINES.length; i += 1) {
        const wordEl = wordRefs.current[i];
        if (!wordEl) continue;

        const w = wordEl.offsetWidth || 320;
        const centerX = (vw - w) * 0.5 + settleOffsets[i] * vw;
        const startX = -w - vw * 0.14;
        const localT = (elapsed - staggers[i]) / sweepMs;
        const clamped = Math.max(0, Math.min(1, localT));
        const eased = quinticTurn(clamped, 0.38);
        const x = startX + (centerX - startX) * eased;

        wordEl.style.transform = `translate3d(${x}px, -50%, 0)`;

        const prevT = Math.max(0, Math.min(1, (elapsed - staggers[i] - 90) / sweepMs));
        const prevEased = quinticTurn(prevT, 0.38);
        const prevX = startX + (centerX - startX) * prevEased;
        const smearSpan = Math.min(96, Math.max(0, x - prevX));
        const settleFade = clamped > 0.9 ? Math.max(0, (1 - clamped) / 0.1) : 1;
        const effectiveSmear = smearSpan * settleFade;

        const leadEl = firstLetterRefs.current[i];
        const tailEl = lastLetterRefs.current[i];
        if (leadEl) leadEl.style.textShadow = buildSmearShadow(effectiveSmear * 0.72, 16, -1);
        if (tailEl) tailEl.style.textShadow = buildSmearShadow(effectiveSmear * 1.15, 22, -1);

        latestDone = Math.max(latestDone, staggers[i] + sweepMs);
      }

      const liftStart = latestDone + holdMs + coverDelay;
      if (elapsed >= liftStart) {
        const liftT = Math.max(0, Math.min(1, (elapsed - liftStart) / coverDur));
        const liftEase = cubicLift(liftT, 0.42);
        coverEl.style.transform = `translate3d(0, ${-liftEase * 100}%, 0)`;
        if (liftT >= 1) {
          dismiss();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(rafRef.current);
  }, [active, prefersReduced, dismiss]);

  if (!active || prefersReduced) return null;

  return (
    <div
      ref={coverRef}
      onClick={dismiss}
      role="status"
      aria-label="Loading CIVISTA Portal"
      className="sm-cover"
    >
      <div className="w-full space-y-2 sm:space-y-3">
        {PRELOADER_LINES.map((line, idx) => {
          const firstChar = line.slice(0, 1);
          const middleChars = line.slice(1, -1);
          const lastChar = line.slice(-1);
          return (
            <div key={line} className="sm-row">
              <p
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className="sm-word"
              >
                <span
                  ref={(el) => {
                    firstLetterRefs.current[idx] = el;
                  }}
                >
                  {firstChar}
                </span>
                <span>{middleChars}</span>
                <span
                  ref={(el) => {
                    lastLetterRefs.current[idx] = el;
                  }}
                  className={idx === 0 ? 'sm-accent-dot' : ''}
                >
                  {lastChar}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border border-surface/25 text-[11px] font-mono uppercase tracking-wider text-surface/75">
        Tap anywhere to enter
      </span>
    </div>
  );
}
