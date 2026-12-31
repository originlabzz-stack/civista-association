import { useLocation } from 'react-router-dom';
import TopBar from './TopBar';
import Header from './Header';
import Footer from './Footer';
import BeaverMascot from './BeaverMascot';
import { DecodeLabelReveal, MaskLineReveal } from './MaskDecodeReveal';
import { useVisibility } from '../lib/visibility';

export function PageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="bg-surface border-b-2 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2 max-w-3xl">
          {eyebrow && (
            <p className="text-xs sm:text-sm font-semibold text-accent-deep font-mono uppercase tracking-wider">
              <DecodeLabelReveal text={eyebrow} />
            </p>
          )}
          <MaskLineReveal
            as="h1"
            text={title}
            className="text-2xl sm:text-4xl font-bold text-ink tracking-tight leading-tight"
          />
          {subtitle && <p className="text-sm sm:text-base text-muted">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl bg-surface border border-border shadow-soft p-8 text-center max-w-xl mx-auto">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default function Layout({ children }) {
  const { visibility } = useVisibility();
  const { pathname } = useLocation();
  const showMascot =
    visibility.homeSections.mascot !== false && !pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      {visibility.homeSections.topBar !== false && <TopBar />}
      <Header />
      <main className="flex-1 bg-bg pb-10 sm:pb-0">{children}</main>
      <Footer />
      {showMascot && <BeaverMascot />}
    </div>
  );
}
