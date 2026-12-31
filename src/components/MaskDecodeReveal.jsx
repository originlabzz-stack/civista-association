import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './Motion';

const CIPHER_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+';

function cubicOut(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/**
 * EffectAtlas-inspired Mask Decode headline reveal:
 * An ink-colored mask sweeps left-to-right across each wrapped line then clears right,
 * leaving clean text revealed without shifting layout.
 */
export function MaskLineReveal({
  text = '',
  as: Tag = 'h1',
  className = '',
  accentMask = false,
  delay = 0,
}) {
  const prefersReduced = usePrefersReducedMotion();
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const maskRefs = useRef([]);
  const innerRefs = useRef([]);
  const rafRef = useRef(0);

  const [lines, setLines] = useState([text]);
  const [inView, setInView] = useState(prefersReduced);

  const measureWrappedLines = useCallback(() => {
    const el = measureRef.current;
    if (!el || !text) {
      setLines([text]);
      return;
    }

    const words = String(text).split(/\s+/).filter(Boolean);
    if (words.length <= 1) {
      setLines([text]);
      return;
    }

    el.innerHTML = words
      .map((w) => `<span style="display:inline-block;white-space:nowrap">${w}</span>`)
      .join(' ');

    const spans = Array.from(el.children);
    const grouped = [];
    let currentTop = null;
    let bucket = [];

    for (let i = 0; i < spans.length; i += 1) {
      const top = Math.round(spans[i].getBoundingClientRect().top);
      if (currentTop === null || Math.abs(top - currentTop) <= 4) {
        currentTop = currentTop ?? top;
        bucket.push(words[i]);
      } else {
        grouped.push(bucket.join(' '));
        currentTop = top;
        bucket = [words[i]];
      }
    }
    if (bucket.length > 0) grouped.push(bucket.join(' '));
    setLines(grouped.length > 0 ? grouped : [text]);
  }, [text]);

  useLayoutEffect(() => {
    if (prefersReduced) {
      setLines([text]);
      return undefined;
    }
    measureWrappedLines();
    let mounted = true;
    document.fonts?.ready?.then(() => {
      if (mounted) measureWrappedLines();
    });

    const ro =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(() => measureWrappedLines())
        : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);

    return () => {
      mounted = false;
      ro?.disconnect();
    };
  }, [text, prefersReduced, measureWrappedLines]);

  useEffect(() => {
    if (prefersReduced) {
      setInView(true);
      return undefined;
    }
    const node = containerRef.current;
    if (!node) return undefined;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  setInView(true);
                  io.disconnect();
                  break;
                }
              }
            },
            { threshold: 0.05 }
          )
        : null;

    if (io) {
      io.observe(node);
    } else {
      setInView(true);
    }
    return () => io?.disconnect();
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !inView) return undefined;

    const duration = 760;
    const stagger = 65;
    const startAt = performance.now() + delay;

    const frame = (now) => {
      let allDone = true;

      for (let i = 0; i < lines.length; i += 1) {
        const maskEl = maskRefs.current[i];
        const innerEl = innerRefs.current[i];
        if (!maskEl || !innerEl) continue;

        const progress = Math.max(0, Math.min(1, (now - startAt - i * stagger) / duration));
        if (progress < 1) allDone = false;

        if (progress <= 0) {
          innerEl.style.opacity = '0';
          maskEl.style.transform = 'scaleX(0)';
        } else if (progress < 0.34) {
          const grow = cubicOut(progress / 0.34);
          innerEl.style.opacity = '0';
          maskEl.style.transformOrigin = 'left center';
          maskEl.style.transform = `translate3d(0,0,0) scaleX(${grow})`;
        } else if (progress < 0.42) {
          innerEl.style.opacity = '1';
          maskEl.style.transformOrigin = 'left center';
          maskEl.style.transform = 'translate3d(0,0,0) scaleX(1)';
        } else {
          const exitT = cubicOut((progress - 0.42) / 0.58);
          innerEl.style.opacity = '1';
          maskEl.style.transform = `translate3d(${exitT * 103}%, 0, 0) scaleX(1)`;
        }
      }

      if (!allDone) {
        rafRef.current = requestAnimationFrame(frame);
      }
    };

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [inView, lines, prefersReduced, delay]);

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={containerRef} aria-label={text} className={`ts-wrap ${className}`}>
      <span className="ts-sr">{text}</span>
      {/* Hidden mirror node for exact font-wrapped line detection */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-x-0 top-0"
      />
      <span aria-hidden="true" className="block">
        {lines.map((lineText, idx) => (
          <span key={`${lineText}-${idx}`} className="ts-line">
            <span
              ref={(el) => {
                innerRefs.current[idx] = el;
              }}
              className="ts-inner"
              style={{ opacity: inView ? 1 : 0 }}
            >
              {lineText}
            </span>
            <span
              ref={(el) => {
                maskRefs.current[idx] = el;
              }}
              className={`ts-mask ${accentMask ? 'ts-mask--accent' : ''}`}
            />
          </span>
        ))}
      </span>
    </Tag>
  );
}

/**
 * EffectAtlas-inspired deterministic letter-by-letter cipher decode for short monospace labels & eyebrows.
 */
export function DecodeLabelReveal({ text = '', className = '' }) {
  const prefersReduced = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const rafRef = useRef(0);
  const playingRef = useRef(false);

  const [chars, setChars] = useState(() =>
    Array.from(String(text)).map((ch) => ({ char: ch, block: false }))
  );

  const runDecode = useCallback(() => {
    const raw = String(text);
    if (prefersReduced || !raw || playingRef.current) return;

    playingRef.current = true;
    const startAt = performance.now();
    const charStagger = 32;
    const flickMs = 150;
    const roundMs = 50;

    const frame = (now) => {
      const elapsed = now - startAt;
      let done = true;

      const next = Array.from(raw).map((realChar, i) => {
        if (realChar === ' ') return { char: ' ', block: false };

        const local = elapsed - i * charStagger;
        if (local < 0) {
          done = false;
          return { char: realChar, block: true };
        }
        if (local < flickMs) {
          done = false;
          const round = Math.floor(local / roundMs);
          if (round === 0) {
            return { char: realChar, block: true };
          }
          const idx = (i * 11 + round * 7 + 3) % CIPHER_POOL.length;
          return { char: CIPHER_POOL[idx], block: false };
        }
        return { char: realChar, block: false };
      });

      setChars(next);

      if (!done) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        playingRef.current = false;
      }
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(frame);
  }, [text, prefersReduced]);

  useEffect(() => {
    setChars(Array.from(String(text)).map((ch) => ({ char: ch, block: false })));
  }, [text]);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const node = rootRef.current;
    if (!node) return undefined;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  runDecode();
                  io.disconnect();
                  break;
                }
              }
            },
            { threshold: 0.1 }
          )
        : null;

    if (io) {
      io.observe(node);
    } else {
      runDecode();
    }

    return () => {
      io?.disconnect();
      cancelAnimationFrame(rafRef.current);
      playingRef.current = false;
    };
  }, [prefersReduced, runDecode]);

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={rootRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') runDecode();
      }}
      className={className}
    >
      <span className="ts-sr">{text}</span>
      <span aria-hidden="true">
        {chars.map((item, idx) => (
          <span
            key={idx}
            className={`ts-char ${item.block ? 'ts-char--block' : ''}`}
          >
            {item.char === ' ' ? '\u00A0' : item.char}
          </span>
        ))}
      </span>
    </span>
  );
}
