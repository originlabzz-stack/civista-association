import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

export const BEAVER_DISABLED_KEY = 'civista_beaver_disabled';
export const BEAVER_TOGGLE_EVENT = 'civista-beaver-visibility';

const CIVIL_TIPS = [
  'Tip: Cure ordinary concrete for at least 7–14 days to prevent surface shrinkage cracks and boost durability.',
  'Tip: Keeping the water–cement ratio low (around 0.40–0.50) gives far stronger concrete than adding extra cement.',
  'Tip: IS 456 recommends minimum nominal cover of 20 mm for beams and slabs in mild exposure, and 45–50 mm for footings.',
  'Tip: Always inspect slump test before pouring RCC — overly wet mixes segregate aggregate and weaken columns.',
  'Tip: Proper compaction removes entrapped air voids — just 5% voids can cut concrete strength by nearly 30%.',
  'Tip: Cross-check survey closing errors early on the traverse sheet so total station coordinates stay tight.',
  'Tip: In bar bending schedules, account for 90-degree and 135-degree hook deductions to avoid steel wastage on site.',
  'Tip: Soak clay bricks in clean water before masonry so dry bricks never steal hydration water from fresh mortar.',
  'Tip: Never backfill behind a retaining wall before concrete reaches safe design strength or without proper weep holes.',
  'Tip: Standard Proctor compaction helps pinpoint optimum moisture content so subgrade layers hit maximum dry density.',
];

export function isBeaverLocallyDisabled() {
  try {
    return localStorage.getItem(BEAVER_DISABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setBeaverLocallyDisabled(disabled) {
  try {
    if (disabled) {
      localStorage.setItem(BEAVER_DISABLED_KEY, 'true');
    } else {
      localStorage.removeItem(BEAVER_DISABLED_KEY);
    }
    window.dispatchEvent(new Event(BEAVER_TOGGLE_EVENT));
  } catch {
    // Ignore storage restriction errors
  }
}

export default function BeaverMascot({ enabled = true }) {
  const [locallyDisabled, setLocallyDisabled] = useState(isBeaverLocallyDisabled);
  const [arrived, setArrived] = useState(false);
  const [hopping, setHopping] = useState(false);
  const [pose, setPose] = useState('idle'); // 'idle' | 'talk' | 'happy' | 'wink' | 'plead'
  const [bubble, setBubble] = useState(null); // { tag, text, ctaLabel?, ctaTo? }
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const svgRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const hopTimerRef = useRef(null);
  const autoResumeTimerRef = useRef(null);
  const clickSeqRef = useRef(0);
  const autoSeqRef = useRef(0);
  const tipIndexRef = useRef(0);
  const bubbleOpenRef = useRef(false);

  useEffect(() => {
    bubbleOpenRef.current = Boolean(bubble);
  }, [bubble]);

  useEffect(() => {
    const syncDisabled = () => setLocallyDisabled(isBeaverLocallyDisabled());
    window.addEventListener(BEAVER_TOGGLE_EVENT, syncDisabled);
    window.addEventListener('storage', syncDisabled);
    return () => {
      window.removeEventListener(BEAVER_TOGGLE_EVENT, syncDisabled);
      window.removeEventListener('storage', syncDisabled);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const clearTimers = useCallback(() => {
    clearTimeout(bubbleTimerRef.current);
    clearTimeout(hopTimerRef.current);
    clearTimeout(autoResumeTimerRef.current);
  }, []);

  const triggerNextTipText = useCallback(() => {
    const idx = tipIndexRef.current % CIVIL_TIPS.length;
    tipIndexRef.current = (idx + 1) % CIVIL_TIPS.length;
    return CIVIL_TIPS[idx];
  }, []);

  const showBubble = useCallback((nextPose, nextBubble, duration = 6800) => {
    clearTimeout(bubbleTimerRef.current);
    setPose(nextPose);
    setBubble(nextBubble);
    bubbleTimerRef.current = setTimeout(() => {
      setBubble(null);
      setPose('idle');
    }, duration);
  }, []);

  // Entrance walk-in + greeting + prompt first automatic tip
  useEffect(() => {
    if (!enabled || locallyDisabled) return undefined;

    if (prefersReducedMotion) {
      setArrived(true);
      showBubble(
        'talk',
        {
          tag: 'HELLO ENGINEER',
          text: "Hi! I'm the CIVISTA Beaver — click me anytime for Civil Engineering tips & Karnak Tech Fest updates.",
        },
        4500
      );
      return clearTimers;
    }

    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 640;

    const arriveTimer = setTimeout(() => {
      setArrived(true);

      // On compact phones, keep initial above-the-fold controls uncluttered until settled
      if (!isCompactViewport) {
        showBubble(
          'wink',
          {
            tag: 'HELLO ENGINEER',
            text: "Hi! I'm the CIVISTA Beaver — click me anytime for Civil Engineering tips & Karnak updates!",
          },
          4600
        );
      }

      autoResumeTimerRef.current = setTimeout(() => {
        if (!bubbleOpenRef.current) {
          showBubble(
            'talk',
            {
              tag: 'CIVIL TIP',
              text: triggerNextTipText(),
            },
            isCompactViewport ? 5200 : 7200
          );
        }
      }, isCompactViewport ? 8500 : 6600);
    }, 2200);

    return () => {
      clearTimeout(arriveTimer);
      clearTimers();
    };
  }, [enabled, locallyDisabled, prefersReducedMotion, showBubble, triggerNextTipText, clearTimers]);

  // Automatic periodic tips, Karnak invite & association support reminder
  useEffect(() => {
    if (!enabled || locallyDisabled || !arrived) return undefined;

    const interval = setInterval(() => {
      if (bubbleOpenRef.current || document.visibilityState !== 'visible') return;

      const step = autoSeqRef.current % 4;
      autoSeqRef.current += 1;

      if (step === 0 || step === 2) {
        showBubble(
          'talk',
          {
            tag: 'CIVIL TIP',
            text: triggerNextTipText(),
          },
          7200
        );
      } else if (step === 1) {
        showBubble(
          'happy',
          {
            tag: 'KARNAK TECH FEST',
            text: 'Don’t miss Karnak — GPTC Meenangadi’s annual Civil Tech Fest! Solo & college team events open.',
            ctaLabel: 'Explore Karnak',
            ctaTo: '/techfest',
          },
          7500
        );
      } else {
        showBubble(
          'plead',
          {
            tag: 'SUPPORT US',
            text: 'Please support our association',
            ctaLabel: 'Support / Connect',
            ctaTo: '/feedback',
          },
          7200
        );
      }
    }, 10500);

    return () => clearInterval(interval);
  }, [enabled, locallyDisabled, arrived, showBubble, triggerNextTipText]);

  // Pointer pupil tracking
  useEffect(() => {
    if (!enabled || locallyDisabled || prefersReducedMotion) return undefined;
    const handleMove = (event) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const angle = Math.atan2(
        event.clientY - (rect.top + rect.height * 0.38),
        event.clientX - (rect.left + rect.width * 0.5)
      );
      setLook({
        x: Math.cos(angle) * 2,
        y: Math.sin(angle) * 1.5,
      });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [enabled, locallyDisabled, prefersReducedMotion]);

  const handleBeaverClick = () => {
    if (!arrived) setArrived(true);

    clearTimeout(autoResumeTimerRef.current);
    clearTimeout(hopTimerRef.current);
    if (!prefersReducedMotion) {
      setHopping(true);
      hopTimerRef.current = setTimeout(() => setHopping(false), 480);
    }

    const mode = clickSeqRef.current % 4;
    clickSeqRef.current += 1;

    if (mode === 0) {
      showBubble(
        'wink',
        {
          tag: 'HELLO ENGINEER',
          text: 'Welcome to CIVISTA! Explore Civil laboratories, faculty, live notices, and Karnak Tech Fest here.',
        },
        6200
      );
    } else if (mode === 1) {
      showBubble(
        'talk',
        {
          tag: 'CIVIL TIP',
          text: triggerNextTipText(),
        },
        7400
      );
    } else if (mode === 2) {
      showBubble(
        'happy',
        {
          tag: 'KARNAK TECH FEST',
          text: 'Join Karnak — our annual Civil Engineering Tech Fest at GPTC Meenangadi! Bring your college team.',
          ctaLabel: 'Explore Karnak',
          ctaTo: '/techfest',
        },
        7600
      );
    } else {
      showBubble(
        'plead',
        {
          tag: 'SUPPORT US',
          text: 'Please support our association',
          ctaLabel: 'Support / Connect',
          ctaTo: '/feedback',
        },
        7400
      );
    }
  };

  const handleDisable = (event) => {
    event.stopPropagation();
    clearTimers();
    setBeaverLocallyDisabled(true);
  };

  if (!enabled || locallyDisabled) return null;

  // Whenever he is talking (and not pleading), unroll the CAD blueprint
  const isTalking = Boolean(bubble) && pose !== 'plead';

  const rootClasses = [
    'beaver-root',
    arrived ? 'beaver-stand' : 'beaver-walk',
    hopping ? 'beaver-hop' : '',
    isTalking ? 'beaver-talk' : '',
    pose === 'happy' ? 'beaver-happy' : '',
    pose === 'wink' ? 'beaver-wink' : '',
    pose === 'plead' ? 'beaver-plead' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <aside
      aria-label="CIVISTA Engineer Beaver Mascot"
      className="fixed bottom-2 right-2 sm:bottom-4 sm:right-5 z-40 pointer-events-none flex flex-col items-end gap-1.5 select-none"
    >
      {/* Speech Bubble */}
      {bubble && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto relative max-w-[190px] sm:max-w-[258px] rounded-lg border border-border bg-surface/95 backdrop-blur-md px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-lg text-ink transition-all duration-200"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-deep">
              {bubble.tag}
            </span>
            <button
              type="button"
              onClick={() => {
                clearTimeout(bubbleTimerRef.current);
                setBubble(null);
                setPose('idle');
              }}
              aria-label="Dismiss tip"
              className="text-muted hover:text-ink transition-colors p-0.5 rounded focus:outline-none"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-[11.5px] sm:text-[12.5px] leading-snug font-medium text-ink">{bubble.text}</p>
          {bubble.ctaTo && (
            <Link
              to={bubble.ctaTo}
              className="mt-1.5 sm:mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-accent-deep hover:underline"
            >
              {bubble.ctaLabel} →
            </Link>
          )}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-6 sm:right-8 w-3 h-3 rotate-45 bg-surface border-r border-b border-border"
          />
        </div>
      )}

      {/* Small Low-Poly Civil Engineer Beaver Container */}
      <div className={`pointer-events-auto relative w-[58px] h-[62px] sm:w-[96px] sm:h-[102px] ${rootClasses}`}>
        {/* Disable Mascot Button */}
        <button
          type="button"
          onClick={handleDisable}
          aria-label="Disable beaver mascot"
          title="Disable beaver"
          className="absolute -top-1.5 -right-0.5 z-10 w-5 h-5 rounded-full border border-border bg-surface/95 text-muted hover:text-ink hover:bg-bg shadow-sm flex items-center justify-center transition-colors focus:outline-none"
        >
          <X className="w-3 h-3" />
        </button>

        <button
          type="button"
          onClick={handleBeaverClick}
          aria-label="Click CIVISTA Beaver for Civil Engineering tips, Karnak Tech Fest info, and association support"
          className="w-full h-full cursor-pointer bg-transparent border-0 p-0 focus:outline-none rounded-lg"
        >
          <svg
            ref={svgRef}
            className="beaver-svg w-full h-full overflow-visible"
            viewBox="0 0 160 168"
            aria-hidden="true"
          >
            <ellipse cx="80" cy="156" rx="38" ry="6.5" className="lp-shadow" />

            {/* SIDE WALK-IN POSE (2.2s Entrance) */}
            <g className="beaver-side">
              {/* Swinging back leg */}
              <g className="beaver-leg beaver-leg-b">
                <polygon points="82,126 95,126 96,144 82,144" className="lp-fur-lo lp-outline" />
                <polygon points="76,144 96,144 92,151 74,151" className="lp-paw lp-outline" />
              </g>

              {/* Faceted paddle tail behind */}
              <polygon points="94,116 125,110 133,124 119,137 94,132" className="lp-tail lp-outline" />
              <polygon points="96,118 124,111 124,123 102,126" className="lp-tail-hi" />

              {/* Body + Vest side profile */}
              <polygon points="59,90 96,90 104,128 58,130" className="lp-fur-mid lp-outline" />
              <polygon points="60,92 94,92 100,126 60,126" className="lp-vest-mid" />
              <polygon points="60,92 78,92 78,113 60,113" className="lp-vest-hi" />
              <polygon points="59,113 98,113 99,118 59,118" className="lp-stripe" />

              {/* Swinging front leg */}
              <g className="beaver-leg">
                <polygon points="64,126 78,126 78,145 64,145" className="lp-fur-mid lp-outline" />
                <polygon points="55,145 78,145 75,152 53,152" className="lp-paw lp-outline" />
              </g>

              {/* Side arm holding tiny rolled blueprint */}
              <polygon points="66,98 76,98 69,117 59,115" className="lp-fur-hi lp-outline" />
              <g transform="rotate(-18 57 118)">
                <rect x="44" y="113" width="22" height="9" rx="2" className="lp-bp-mid lp-outline" />
                <ellipse cx="44" cy="117.5" rx="2.5" ry="4.5" className="lp-bp-curl lp-outline" />
              </g>

              {/* Side faceted head */}
              <polygon points="79,43 89,38 87,51" className="lp-paw lp-outline" />
              <polygon points="52,48 94,48 98,86 52,88" className="lp-fur-mid lp-outline" />
              <polygon points="52,48 76,48 72,68 50,68" className="lp-fur-hi" />
              <polygon points="39,69 54,66 56,82 40,80" className="lp-muzzle lp-outline" />
              <polygon points="36,68 44,67 43,74 37,73" className="lp-nose lp-outline" />
              <polygon points="44,80 51,80 50,87 45,87" className="lp-teeth lp-outline" />
              <circle cx="59" cy="61" r="4" className="lp-eye" />
              <circle cx="60.3" cy="59.6" r="1.4" className="lp-shine" />

              {/* Side white low-poly hard hat */}
              <polygon points="46,47 58,28 83,27 96,47" className="lp-hat-mid lp-outline" />
              <polygon points="46,47 58,28 73,27 69,47" className="lp-hat-hi" />
              <polygon points="62,27 72,27 74,47 64,47" className="lp-hat-crest" />
              <polygon points="36,46 97,46 94,51 39,51" className="lp-hat-hi lp-outline" />
            </g>

            {/* FRONT STANDING & TALKING POSE */}
            <g className="beaver-front">
              <g className="beaver-plead-body">
                {/* Floating Hearts on "Please support our association" */}
                <g className="beaver-plead-hearts">
                  <g className="beaver-heart-float">
                    <path
                      d="M22 68 C22 64 28 63 29 68 C30 63 36 64 36 68 C36 73 29 77 29 77 C29 77 22 73 22 68 Z"
                      className="lp-heart"
                    />
                  </g>
                  <g className="beaver-heart-float" style={{ animationDelay: '-0.75s' }}>
                    <path
                      d="M124 62 C124 58 130 57 131 62 C132 57 138 58 138 62 C138 67 131 71 131 71 C131 71 124 67 124 62 Z"
                      className="lp-heart"
                    />
                  </g>
                </g>

                {/* Low-Poly Paddle Tail behind right hip */}
                <polygon points="103,125 130,113 141,126 131,143 105,141" className="lp-tail lp-outline" />
                <polygon points="105,126 129,115 133,126 115,132" className="lp-tail-hi" />
                <path d="M113 124 L127 132 M119 119 L133 128 M126 120 L114 134" className="lp-tail-grid" />

                {/* Chunky Faceted Feet */}
                <polygon points="50,141 72,141 74,152 44,151" className="lp-paw lp-outline" />
                <polygon points="51,142 70,142 66,147 47,147" className="lp-paw-hi" />
                <polygon points="88,141 110,141 116,151 86,152" className="lp-paw lp-outline" />
                <polygon points="90,142 109,142 113,147 94,147" className="lp-paw-hi" />

                {/* Faceted Torso Base */}
                <polygon points="49,92 111,92 114,142 46,142" className="lp-fur-mid lp-outline" />
                {/* Cream Low-Poly Belly Diamond */}
                <polygon points="67,93 93,93 96,128 80,141 64,128" className="lp-belly-hi" />
                <polygon points="64,128 96,128 80,141" className="lp-belly-lo" />

                {/* Faceted High-Vis Amber Safety Vest Panels */}
                <polygon points="51,92 68,93 66,135 48,133" className="lp-vest-mid" />
                <polygon points="51,92 68,93 60,113" className="lp-vest-hi" />
                <polygon points="48,133 66,135 65,139 49,137" className="lp-vest-lo" />
                <polygon points="50,118 67,118 67,123 49,123" className="lp-stripe" />

                <polygon points="92,93 109,92 112,133 94,135" className="lp-vest-mid" />
                <polygon points="92,93 109,92 100,113" className="lp-vest-hi" />
                <polygon points="94,135 112,133 111,137 95,139" className="lp-vest-lo" />
                <polygon points="93,118 110,118 111,123 93,123" className="lp-stripe" />

                {/* Re-stroke vest inner V-lapels crisply */}
                <path d="M51 92 L68 93 L66 138 M109 92 L92 93 L94 138" fill="none" className="lp-outline" />

                {/* Idle Arms + Rolled Blueprint Cylinder (hidden whenever talking or pleading) */}
                <g className="beaver-arms-idle">
                  <polygon points="49,95 40,118 48,121 53,99" className="lp-fur-mid lp-outline" />
                  <polygon points="37,116 48,118 46,125 36,123" className="lp-paw lp-outline" />

                  <polygon points="111,95 120,117 112,120 107,99" className="lp-fur-mid lp-outline" />
                  <polygon points="112,116 123,115 124,122 114,123" className="lp-paw lp-outline" />
                </g>

                <g className="beaver-roll" transform="rotate(-16 125 112)">
                  <rect x="114" y="92" width="12" height="34" rx="3" className="lp-bp-mid lp-outline" />
                  <polygon points="114,93 120,93 120,125 114,125" className="lp-bp-hi" />
                  <ellipse cx="120" cy="92.5" rx="6" ry="2.5" className="lp-bp-curl lp-outline" />
                  <rect x="113.5" y="106" width="13" height="3.5" rx="1" className="lp-hat-crest" />
                </g>

                {/* FACETED LOW-POLY HEAD */}
                {/* Left & Right Faceted Ears */}
                <polygon points="47,49 38,43 42,58" className="lp-paw lp-outline" />
                <polygon points="45,50 40,46 43,55" className="lp-paw-hi" />
                <polygon points="113,49 122,43 118,58" className="lp-paw lp-outline" />
                <polygon points="115,50 120,46 117,55" className="lp-paw-hi" />

                {/* Octagonal Chestnut Head Base + Geometric Shading Facets */}
                <polygon points="46,51 114,51 120,73 105,94 55,94 40,73" className="lp-fur-mid lp-outline" />
                <polygon points="46,51 80,51 80,68 42,66" className="lp-fur-hi" />
                <polygon points="80,51 114,51 118,66 80,68" className="lp-fur-hi" />
                <polygon points="40,73 53,66 56,88 55,94" className="lp-fur-lo" />
                <polygon points="120,73 107,66 104,88 105,94" className="lp-fur-lo" />
                <polygon points="56,87 104,87 95,94 65,94" className="lp-fur-deep" />

                {/* Extra Happy/Talk Mouth Shadow */}
                <polygon points="69,79 91,79 87,88 73,88" className="lp-mouth lp-outline beaver-smile-open" />

                {/* Twin White Chisel Buck Teeth */}
                <polygon points="73,81 80,81 80,91 74,90" className="lp-teeth lp-outline" />
                <polygon points="80,81 87,81 86,90 80,91" className="lp-teeth-shade lp-outline" />

                {/* Plump Cream-Tan Low-Poly Split Muzzle + Dark Nose */}
                <polygon points="58,72 80,69 80,82 62,84 55,77" className="lp-muzzle lp-outline" />
                <polygon points="59,72 80,69 78,76 62,76" className="lp-muzzle-hi" />
                <polygon points="80,69 102,72 105,77 98,84 80,82" className="lp-muzzle lp-outline" />
                <polygon points="80,69 101,72 98,76 82,76" className="lp-muzzle-hi" />

                <polygon points="71,65 89,65 86,73 80,76 74,73" className="lp-nose lp-outline" />
                <polygon points="73,65 87,65 84,68 76,68" className="lp-nose-hi" />

                {/* Default Brows */}
                <g className="beaver-brows-default">
                  <path d="M58 54 L68 53" className="lp-eye-arc beaver-bl" />
                  <path d="M92 53 L102 54" className="lp-eye-arc beaver-br" />
                </g>

                {/* Open Glossy Eyes (Cursor-tracking + Natural Blink) */}
                <g className="beaver-open beaver-blink beaver-look" style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>
                  <circle cx="64" cy="61" r="4.6" className="lp-eye" />
                  <circle cx="65.6" cy="59.3" r="1.6" className="lp-shine" />
                  <circle cx="62.7" cy="62.5" r="0.8" className="lp-shine" />

                  <g className="beaver-eye-r">
                    <circle cx="96" cy="61" r="4.6" className="lp-eye" />
                    <circle cx="97.6" cy="59.3" r="1.6" className="lp-shine" />
                    <circle cx="94.7" cy="62.5" r="0.8" className="lp-shine" />
                  </g>
                </g>

                {/* Friendly Wink */}
                <path d="M91 61 Q96 56 101 61" className="lp-eye-arc beaver-winkeye" />

                {/* Joyful Happy Eyes */}
                <g className="beaver-joy">
                  <path d="M58 62 Q64 55 70 62" className="lp-eye-arc" />
                  <path d="M90 62 Q96 55 102 62" className="lp-eye-arc" />
                </g>

                {/* Soulful Pleading Puppy Eyes ("Please support our association") */}
                <g className="beaver-plead-face">
                  <path d="M57 52 L69 55" className="lp-plead-brow" />
                  <path d="M103 52 L91 55" className="lp-plead-brow" />
                  <circle cx="64" cy="62" r="5.5" className="lp-eye" />
                  <circle cx="65.8" cy="59.8" r="2" className="lp-shine" />
                  <circle cx="62.5" cy="64" r="1" className="lp-shine" />
                  <circle cx="96" cy="62" r="5.5" className="lp-eye" />
                  <circle cx="97.8" cy="59.8" r="2" className="lp-shine" />
                  <circle cx="94.5" cy="64" r="1" className="lp-shine" />
                </g>

                {/* FACETED LOW-POLY WHITE SAFETY HARD HAT */}
                <polygon points="45,48 54,27 80,22 106,27 115,48" className="lp-hat-mid lp-outline" />
                <polygon points="46,48 54,27 72,24 68,48" className="lp-hat-hi" />
                <polygon points="92,48 88,24 106,27 114,48" className="lp-hat-lo" />
                {/* Amber Center Ridge */}
                <polygon points="71,23 80,21 89,23 91,48 69,48" className="lp-hat-crest" />
                <polygon points="80,21 89,23 91,48 80,48" className="lp-hat-crest-lo" />
                {/* Badge & Brim */}
                <rect x="75" y="34" width="10" height="7" rx="1.5" className="lp-hat-badge" />
                <polygon points="39,48 80,44 121,48 114,53 80,49 46,53" className="lp-hat-hi lp-outline" />

                {/* UNROLLED ARCHITECTURAL BLUEPRINT — SHOWN WHENEVER HE TALKS */}
                <g className="beaver-plan">
                  <polygon points="30,101 130,101 130,143 30,143" className="lp-bp-mid lp-outline" />
                  <polygon points="30,101 130,101 92,126 30,124" className="lp-bp-hi" />
                  <polygon points="27,98 133,98 133,103 27,103" className="lp-bp-curl lp-outline" />
                  <polygon points="27,140 133,140 133,146 27,146" className="lp-bp-curl lp-outline" />

                  {/* White Structural Engineering Truss & Plan Lines */}
                  <path
                    d="M42 132 L54 114 L66 132 L78 114 L90 132 M42 132 H90 M54 114 H78 M100 112 H118 V132 H100 Z M100 122 H118"
                    className="lp-bp-ink"
                  />

                  {/* Cute Faceted Paws Holding Open Blueprint Edges */}
                  <polygon points="27,113 38,113 39,125 28,125" className="lp-paw lp-outline" />
                  <polygon points="29,115 36,115 37,121 29,121" className="lp-paw-hi" />
                  <polygon points="122,113 133,113 132,125 121,125" className="lp-paw lp-outline" />
                  <polygon points="124,115 131,115 131,121 123,121" className="lp-paw-hi" />
                </g>

                {/* CLASPED PLEADING PAWS — SHOWN ON "Please support our association" */}
                <g className="beaver-plead-hands">
                  <polygon points="52,96 69,114 63,122 47,104" className="lp-fur-mid lp-outline" />
                  <polygon points="108,96 91,114 97,122 113,104" className="lp-fur-mid lp-outline" />
                  <polygon points="67,112 80,108 93,112 91,125 80,128 69,125" className="lp-paw lp-outline" />
                  <polygon points="69,114 80,111 91,114 88,121 80,123 72,121" className="lp-paw-hi" />
                  <line x1="80" y1="109" x2="80" y2="127" stroke="var(--lp-outline)" strokeWidth="1.3" />
                </g>
              </g>
            </g>
          </svg>
        </button>
      </div>
    </aside>
  );
}
