import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { usePrefersReducedMotion } from './Motion';
import { FEST_NAME } from '../lib/constants';

export const BEAVER_DISABLED_KEY = 'civista_beaver_disabled';
export const BEAVER_TOGGLE_EVENT = 'civista-beaver-visibility';

const CIVIL_TIPS = [
  'M20 concrete has a characteristic compressive strength of 20 N/mm².',
  'Cube strength of concrete is tested after 28 days of curing.',
  'The slump cone test measures the workability of fresh concrete.',
  'Concrete resists compression while steel handles tension.',
  'Cure OPC concrete for at least 7 days—longer in dry weather.',
  'Too much water reduces concrete strength and durability.',
  'Triangles never deform without changing side lengths—that is why trusses use them.',
  'Concrete cover protects steel bars from corrosion and fire.',
  'Steel and concrete expand with heat at nearly the same rate.',
  'Always cross-check backsight readings during field levelling!',
];

export function isBeaverLocallyDisabled() {
  try {
    return localStorage.getItem(BEAVER_DISABLED_KEY) === '1';
  } catch {
    return false;
  }
}

export function setBeaverLocallyDisabled(disabled) {
  try {
    if (disabled) {
      localStorage.setItem(BEAVER_DISABLED_KEY, '1');
    } else {
      localStorage.removeItem(BEAVER_DISABLED_KEY);
    }
    window.dispatchEvent(new CustomEvent(BEAVER_TOGGLE_EVENT, { detail: { disabled } }));
  } catch {
    // Ignore storage errors
  }
}

export default function BeaverMascot() {
  const prefersReduced = usePrefersReducedMotion();
  const [disabled, setDisabled] = useState(isBeaverLocallyDisabled);
  const [arrived, setArrived] = useState(prefersReduced);
  const [pose, setPose] = useState('idle'); // 'idle' | 'happy' | 'wink' | 'talk' | 'plead'
  const [hopping, setHopping] = useState(false);
  const [bubble, setBubble] = useState(null); // { tag, text, ctaTo, ctaLabel }
  const [hovered, setHovered] = useState(false);

  const rootRef = useRef(null);
  const lookRef = useRef(null);
  const closeTimerRef = useRef(null);
  const tipIdxRef = useRef(0);
  const clickStepRef = useRef(0);
  const idleStepRef = useRef(0);
  const hoveredRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  // Listen for restore / toggle updates from Footer
  useEffect(() => {
    const onToggle = (e) => {
      const nextDisabled = Boolean(e?.detail?.disabled ?? isBeaverLocallyDisabled());
      setDisabled(nextDisabled);
    };
    window.addEventListener(BEAVER_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(BEAVER_TOGGLE_EVENT, onToggle);
  }, []);

  const clearBubbleTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(
    (ms) => {
      clearBubbleTimer();
      closeTimerRef.current = window.setTimeout(() => {
        if (hoveredRef.current) {
          scheduleHide(1800);
          return;
        }
        setPose('idle');
        setBubble(null);
      }, ms);
    },
    [clearBubbleTimer]
  );

  const showMessage = useCallback(
    (nextPose, payload, durationMs = 5500) => {
      clearBubbleTimer();
      setArrived(true);
      setPose(nextPose);
      setBubble(payload);
      scheduleHide(durationMs);
    },
    [clearBubbleTimer, scheduleHide]
  );

  // Initial walk-in greeting
  useEffect(() => {
    if (disabled) return undefined;
    if (prefersReduced) {
      setArrived(true);
      return undefined;
    }

    const walkTimer = window.setTimeout(() => {
      setArrived(true);
      showMessage(
        'happy',
        {
          tag: 'WELCOME',
          text: 'Hi future engineer! Welcome to CIVISTA — GPTC Meenangadi.',
        },
        4400
      );
    }, 3200);

    return () => window.clearTimeout(walkTimer);
  }, [disabled, prefersReduced, showMessage]);

  // Cleanup timers on unmount
  useEffect(() => () => clearBubbleTimer(), [clearBubbleTimer]);

  // Eye pupil pointer tracking when standing
  useEffect(() => {
    if (disabled || prefersReduced) return undefined;
    const onPointerMove = (e) => {
      const btn = rootRef.current;
      const eyeGroup = lookRef.current;
      if (!btn || !eyeGroup) return;
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height * 0.35;
      const d = Math.hypot(x, y) || 1;
      const mag = Math.min(2.6, d / 35);
      eyeGroup.style.transform = `translate(${(x / d) * mag}px, ${(y / d) * mag}px)`;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [disabled, prefersReduced]);

  // Periodic idle tips, Tech Fest reminder, & association support request
  useEffect(() => {
    if (disabled) return undefined;
    const interval = window.setInterval(() => {
      if (document.hidden || !arrived || hoveredRef.current || bubble) return;
      const mode = idleStepRef.current % 4;
      idleStepRef.current += 1;

      if (mode === 1) {
        showMessage(
          'talk',
          {
            tag: `${FEST_NAME.toUpperCase()} TECH FEST`,
            text: `Explore ${FEST_NAME} — GPTC Meenangadi’s inter-polytechnic civil tech fest!`,
            ctaTo: '/techfest',
            ctaLabel: `View ${FEST_NAME}`,
          },
          6000
        );
      } else if (mode === 3) {
        showMessage(
          'plead',
          {
            tag: 'SUPPORT CIVISTA',
            text: 'Please support our association',
            subtext: 'Join workshops, events & community projects at GPTC Meenangadi.',
            ctaTo: '/about',
            ctaLabel: 'About CIVISTA',
          },
          6000
        );
      } else {
        const tip = CIVIL_TIPS[tipIdxRef.current % CIVIL_TIPS.length];
        tipIdxRef.current += 1;
        showMessage(
          'talk',
          {
            tag: 'CIVIL TIP',
            text: tip,
          },
          6000
        );
      }
    }, 15000);

    return () => window.clearInterval(interval);
  }, [disabled, arrived, bubble, showMessage]);

  const handleBeaverClick = () => {
    if (!prefersReduced) {
      setHopping(false);
      window.requestAnimationFrame(() => setHopping(true));
    }

    const step = clickStepRef.current % 4;
    clickStepRef.current += 1;

    if (step === 0) {
      const greetingPose = clickStepRef.current % 8 === 5 ? 'wink' : 'happy';
      showMessage(
        greetingPose,
        {
          tag: 'HELLO ENGINEER',
          text: 'Hello future engineer! Welcome to the Civil Engineering Association of GPTC Meenangadi.',
        },
        4800
      );
    } else if (step === 1) {
      const tip = CIVIL_TIPS[tipIdxRef.current % CIVIL_TIPS.length];
      tipIdxRef.current += 1;
      showMessage(
        'talk',
        {
          tag: 'CIVIL TIP',
          text: tip,
        },
        6200
      );
    } else if (step === 2) {
      showMessage(
        'talk',
        {
          tag: `${FEST_NAME.toUpperCase()} TECH FEST`,
          text: `Don't miss ${FEST_NAME} — our college's annual inter-polytechnic Civil Tech Fest with surveying, AutoCAD & bridge events!`,
          ctaTo: '/techfest',
          ctaLabel: `Explore ${FEST_NAME}`,
        },
        6500
      );
    } else {
      showMessage(
        'plead',
        {
          tag: 'SUPPORT US',
          text: 'Please support our association',
          subtext: 'CIVISTA — GPTC Meenangadi Civil Engineering Association',
          ctaTo: '/feedback',
          ctaLabel: 'Support / Connect',
        },
        6500
      );
    }
  };

  const handleDisable = (e) => {
    e.stopPropagation();
    clearBubbleTimer();
    setBubble(null);
    setPose('idle');
    setDisabled(true);
    setBeaverLocallyDisabled(true);
  };

  if (disabled) return null;

  const stateClasses = [
    arrived ? 'beaver-stand' : 'beaver-walk',
    pose === 'happy' ? 'beaver-happy' : '',
    pose === 'wink' ? 'beaver-happy beaver-wink' : '',
    pose === 'talk' ? 'beaver-talk' : '',
    pose === 'plead' ? 'beaver-plead' : '',
    hopping ? 'beaver-hop' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="fixed right-2.5 sm:right-5 bottom-2.5 sm:bottom-4 z-30 flex flex-col items-end gap-2 pointer-events-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Speech Bubble */}
      {bubble && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto relative w-[236px] sm:w-[272px] max-w-[calc(100vw-24px)] rounded-2xl bg-surface text-ink border-2 border-ink shadow-soft p-3.5 text-left"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-block px-2 py-0.5 rounded-full bg-accent text-ink text-[10px] font-bold tracking-wide">
              {bubble.tag}
            </span>
            <button
              type="button"
              onClick={() => {
                clearBubbleTimer();
                setBubble(null);
                setPose('idle');
              }}
              aria-label="Close beaver message"
              className="h-5 w-5 rounded-full text-muted hover:text-ink hover:bg-bg flex items-center justify-center transition-colors duration-150"
            >
              <X className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-ink leading-snug">
            {bubble.text}
          </p>

          {bubble.subtext && (
            <p className="mt-1 text-[11px] text-muted leading-snug">{bubble.subtext}</p>
          )}

          {bubble.ctaTo && (
            <Link
              to={bubble.ctaTo}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:text-ink transition-colors duration-150"
            >
              <span>{bubble.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            </Link>
          )}

          {/* Speech bubble pointer toward the beaver */}
          <span
            aria-hidden="true"
            className="absolute -bottom-2 right-8 h-3.5 w-3.5 rotate-45 bg-surface border-r-2 border-b-2 border-ink"
          />
        </div>
      )}

      {/* Compact Mascot Container + Disable Button */}
      <div className="pointer-events-auto relative beaver-root w-[92px] sm:w-[112px]">
        <button
          type="button"
          onClick={handleDisable}
          aria-label="Disable beaver mascot"
          title="Disable beaver"
          className="absolute -top-1 -right-1 z-20 h-6 w-6 rounded-full bg-surface border border-border text-muted hover:text-ink hover:border-accent shadow-soft flex items-center justify-center transition-colors duration-150"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
        </button>

        <button
          ref={rootRef}
          type="button"
          onClick={handleBeaverClick}
          onAnimationEnd={() => setHopping(false)}
          aria-label="CIVISTA engineering beaver mascot — click for greetings, tips, Karnak Tech Fest info, and support message"
          className={`block w-full p-0 border-0 bg-transparent cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl ${stateClasses}`}
        >
          <svg viewBox="0 0 180 164" className="beaver-svg block w-full overflow-visible">
            <defs>
              <radialGradient id="civista-beaver-fur" cx=".35" cy=".3" r=".8">
                <stop offset="0%" className="bv-stop-fur-hi" />
                <stop offset="100%" className="bv-stop-fur-lo" />
              </radialGradient>
              <linearGradient id="civista-beaver-scale" x2="0" y2="1">
                <stop offset="0%" className="bv-stop-scale-hi" />
                <stop offset="100%" className="bv-stop-scale-lo" />
              </linearGradient>
            </defs>

            {/* Subtle ground platform ellipse */}
            <ellipse cx="90" cy="153" rx="54" ry="7" className="bv-shadow" />

            {/* Side-view walking pose */}
            <g className="beaver-side bv-ink">
              <path className="bv-dark" d="M126 126Q170 122 178 140Q170 155 128 143z" />
              <path className="beaver-leg beaver-leg-b bv-fur" d="M62 128h13v24H58z" />
              <path className="beaver-leg bv-fur" d="M112 128h15v24h-19z" />
              <path className="bv-fur" d="M40 110Q52 72 100 76Q140 84 138 124Q132 148 92 144Q56 144 40 128z" />
              <path className="bv-vest" d="M64 84Q86 72 112 80L116 142Q90 148 70 142z" />
              <path className="bv-stripe" d="M68 122Q90 128 114 120" />
              <path className="beaver-leg bv-fur" d="M48 126h13v26H44z" />
              <path className="beaver-leg beaver-leg-b bv-fur" d="M96 128h15v24H92z" />
              <path className="bv-fur" d="M60 92Q50 74 32 80Q14 88 10 108Q10 122 28 124Q50 128 62 116z" />
              <circle className="bv-fur" cx="50" cy="82" r="6" />
              <circle cx="29" cy="97" r="3" className="bv-pupil" />
              <ellipse cx="11" cy="108" rx="5" ry="4" className="bv-nose" />
              <path className="bv-hat" d="M10 115h8v7h-8z" />
              <path className="bv-hat" d="M20 82Q24 58 43 62Q58 68 56 86z" />
              <path className="bv-hat" d="M13 83l49 5v5l-49-5z" />
            </g>

            {/* Front-facing standing, talking & pleading poses */}
            <g className="beaver-front bv-ink">
              {/* Tail & Torso */}
              <path className="bv-dark" d="M112 132Q150 116 168 132Q166 154 120 152z" />
              <path className="bv-fur" d="M90 68Q132 72 134 118Q136 152 90 152Q44 152 46 118Q48 72 90 68z" />
              <ellipse className="bv-pale" cx="90" cy="122" rx="25" ry="27" />
              <path
                className="bv-vest"
                d="M58 85L78 90L82 148Q62 148 49 134Q47 106 58 85zM122 85L102 90L98 148Q118 148 131 134Q133 106 122 85z"
              />
              <path className="bv-stripe" d="M50 126q14 6 30 6M130 126q-14 6-30 6" />
              <ellipse className="bv-dark" cx="66" cy="150" rx="16" ry="6" />
              <ellipse className="bv-dark" cx="114" cy="150" rx="16" ry="6" />

              {/* Head, Eyes & Expressions (sways gently during plead mode) */}
              <g className="beaver-plead-body">
                <circle className="bv-fur" cx="62" cy="36" r="8" />
                <circle className="bv-fur" cx="118" cy="36" r="8" />
                <ellipse className="bv-fur" cx="90" cy="60" rx="36" ry="31" />
                <ellipse className="bv-pale" cx="90" cy="73" rx="19" ry="13" />

                {/* Standard blinking eyes */}
                <g className="beaver-blink">
                  <g className="beaver-open bv-hat">
                    <circle cx="74" cy="56" r="8" />
                    <circle className="beaver-eye-r" cx="106" cy="56" r="8" />
                  </g>
                  <g ref={lookRef} className="beaver-open beaver-look bv-pupil">
                    <circle cx="74" cy="56" r="4" />
                    <circle className="beaver-eye-r" cx="106" cy="56" r="4" />
                  </g>
                </g>

                {/* Default / talk brows */}
                <g className="beaver-brows-default">
                  <path className="beaver-bl" fill="none" d="M68 47q6-3 12 0" />
                  <path className="beaver-br" fill="none" d="M100 47q6-3 12 0" />
                </g>

                {/* Happy / Wink / Hover face details */}
                <path className="beaver-winkeye" fill="none" d="M99 58q7-8 14 0" />
                <ellipse className="beaver-o bv-mouth" cx="90" cy="91" rx="5" ry="5" />
                <path className="beaver-joy" fill="none" d="M68 58q6-8 12 0M100 58q6-8 12 0" />

                {/* Pleading puppy-eyes & raised hopeful brows for "Please support our association" */}
                <g className="beaver-plead-face">
                  <circle cx="74" cy="56" r="8.5" className="bv-hat" />
                  <circle cx="106" cy="56" r="8.5" className="bv-hat" />
                  <circle cx="75" cy="56" r="5" className="bv-pupil" />
                  <circle cx="105" cy="56" r="5" className="bv-pupil" />
                  <circle cx="73" cy="54" r="2" className="bv-hat" stroke="none" />
                  <circle cx="103" cy="54" r="2" className="bv-hat" stroke="none" />
                  <path fill="none" d="M66 47q7-5 14-1M100 46q7-4 14 1" />
                  <path fill="none" d="M84 89q6 3 12 0" />
                </g>

                {/* Nose, Happy Smile & Buck Teeth */}
                <ellipse cx="90" cy="67" rx="8" ry="5" className="bv-nose" />
                <path className="beaver-joy beaver-mouth bv-mouth" d="M79 76q11 20 22 0z" />
                <path className="bv-hat" d="M84 76h12v10H84zM90 76v10" />

                {/* Engineer Hard Hat with CIVISTA Amber Stripe */}
                <path className="bv-hat" d="M60 38Q62 8 90 8T120 38z" />
                <path className="bv-hat-stripe" d="M85 9h10v28H85z" />
                <rect className="bv-hat-badge" x="85" y="19" width="10" height="8" rx="2" />
                <rect className="bv-hat" x="52" y="36" width="76" height="7" rx="3" />
              </g>

              {/* Floating hearts during requesting animation */}
              <g className="beaver-plead-hearts">
                <path
                  className="beaver-heart-float bv-heart"
                  d="M136 22c-3-4-9-2-9 3 0 4 9 10 9 10s9-6 9-10c0-5-6-7-9-3z"
                />
                <path
                  className="beaver-heart-float bv-heart"
                  style={{ animationDelay: '0.45s' }}
                  d="M44 26c-2-3-6-1.5-6 2 0 3 6 7 6 7s6-4 6-7c0-3.5-4-5-6-2z"
                />
              </g>

              {/* Open Blueprint Plan (talk mode: tips & Karnak Tech Fest) */}
              <g className="beaver-plan">
                <rect x="54" y="92" width="72" height="42" className="bv-blueprint" />
                <g className="bv-blueprint-lines">
                  <rect x="66" y="110" width="28" height="17" />
                  <polyline points="66,110 80,99 94,110" />
                  <line x1="102" y1="104" x2="117" y2="104" />
                  <line x1="102" y1="113" x2="117" y2="113" />
                  <line x1="102" y1="122" x2="117" y2="122" />
                </g>
              </g>

              {/* Rolled Blueprint Scroll (standing/happy mode) */}
              <g className="beaver-roll" transform="rotate(-35 126 112)">
                <rect x="98" y="104" width="58" height="15" rx="7" className="bv-blueprint" />
                <ellipse cx="150" cy="111.5" rx="4" ry="6" className="bv-blueprint-end" />
              </g>

              {/* Idle / Talk Arms */}
              <g className="beaver-arms-idle">
                <ellipse className="bv-fur" cx="54" cy="114" rx="9" ry="12" />
                <ellipse className="bv-fur" cx="126" cy="114" rx="9" ry="12" />
              </g>

              {/* Clasped Requesting Paws ("Please support our association") */}
              <g className="beaver-plead-hands">
                <ellipse className="bv-fur" cx="76" cy="113" rx="10" ry="12" transform="rotate(-22 76 113)" />
                <ellipse className="bv-fur" cx="104" cy="113" rx="10" ry="12" transform="rotate(22 104 113)" />
                <ellipse className="bv-pale" cx="90" cy="111" rx="9" ry="10" />
              </g>
            </g>
          </svg>
        </button>
      </div>
    </div>
  );
}
