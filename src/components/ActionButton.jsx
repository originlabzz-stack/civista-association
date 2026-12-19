import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Primary solid CTA button matching AcadeMind's `.btn-2`:
 * Deep Navy fill with crisp white text, transitioning smoothly to Amber on hover.
 */
export function PrimaryButton({
  to,
  href,
  children,
  className = '',
  type = 'button',
  disabled = false,
  onClick,
}) {
  const baseClasses = `inline-flex items-center justify-center gap-2 h-12 px-7 rounded-xl bg-ink text-surface hover:bg-accent hover:text-ink font-semibold text-sm active:scale-[0.98] transition-[background-color,color,transform] duration-200 ease-smooth disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={baseClasses}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} onClick={onClick} className={baseClasses}>
      {children}
    </button>
  );
}

/**
 * Signature dual-part CTA button matching AcadeMind's `.button-vip`:
 * Bold amber outline with label on the left and solid amber arrow block on the right;
 * on hover, the amber fill sweeps smoothly across the button.
 */
export function ArrowButton({ to, href, children, className = '', onClick }) {
  const classes = `group relative inline-flex items-center justify-between h-12 sm:h-[52px] rounded-xl border-[3px] border-accent bg-surface overflow-hidden font-semibold text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] transition-transform duration-150 ease-smooth ${className}`;

  const inner = (
    <>
      {/* Smooth GPU sweep overlay */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-accent origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-smooth"
      />
      <span className="relative z-10 px-5 text-accent-deep group-hover:text-ink transition-colors duration-200 whitespace-nowrap">
        {children}
      </span>
      <span className="relative z-10 w-12 h-full bg-accent text-ink flex items-center justify-center shrink-0 rounded-l-lg">
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 ease-smooth group-hover:translate-x-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {inner}
    </button>
  );
}
