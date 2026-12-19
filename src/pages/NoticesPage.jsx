import { useEffect, useMemo, useState } from 'react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { ListSkeleton } from '../components/Skeleton';
import { NOTICE_CATEGORIES } from '../lib/constants';
import {
  fetchVisibleCollection,
  formatDate,
  isNoticeActive,
  toMillis,
} from '../lib/firestore';

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    let cancelled = false;
    async function loadNotices() {
      setLoading(true);
      setError('');
      try {
        const raw = await fetchVisibleCollection('portal_notices');
        if (cancelled) return;
        const active = raw
          .filter((n) => isNoticeActive(n))
          .sort(
            (a, b) =>
              toMillis(b.publishedAt || b.createdAt) -
              toMillis(a.publishedAt || a.createdAt)
          );
        setNotices(active);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load notices.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadNotices();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return notices;
    return notices.filter(
      (n) => (n.category || '').toLowerCase() === activeCategory.toLowerCase()
    );
  }, [notices, activeCategory]);

  const filterChips = ['All', ...NOTICE_CATEGORIES];

  return (
    <div>
      <PageHeader
        eyebrow="Announcements"
        title="Notice Board"
        subtitle="Circulars, exam schedules, meeting calls, and event deadlines from the Department of Civil Engineering."
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        {/* Category chips */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter notices by category">
          {filterChips.map((cat) => {
            const selected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors duration-150 ${
                  selected
                    ? 'bg-ink text-surface border-ink'
                    : 'bg-surface text-ink border-border shadow-soft hover:border-accent'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-xl bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <ListSkeleton count={4} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No active notices"
            description={
              activeCategory === 'All'
                ? 'No active announcements are posted right now'
                : `No active notices under ${activeCategory}`
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((notice, idx) => (
              <Reveal key={notice.id} delayIndex={idx}>
                <article className="rounded-2xl bg-surface border border-border shadow-soft p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.category && (
                        <span className="px-2.5 py-0.5 rounded bg-accent text-ink text-xs font-semibold">
                          {notice.category}
                        </span>
                      )}
                      <span className="text-xs text-muted font-mono tabular-nums">
                        Published {formatDate(notice.publishedAt || notice.createdAt)}
                      </span>
                    </div>
                    {notice.expiresAt && (
                      <span className="text-xs text-muted font-mono tabular-nums">
                        Valid until {formatDate(notice.expiresAt)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-medium text-ink">{notice.title}</h2>
                  {notice.body && (
                    <p className="mt-2 text-sm sm:text-base text-muted whitespace-pre-line">
                      {notice.body}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
