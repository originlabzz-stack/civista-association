import { useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { ListSkeleton } from '../components/Skeleton';
import { USEFUL_LINK_CATEGORIES, USEFUL_LINKS_DEFAULT } from '../lib/constants';
import { fetchVisibleWithDefaults } from '../lib/firestore';

function sanitizeExternalUrl(url) {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function UsefulLinksPage() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleWithDefaults('portal_useful_links', USEFUL_LINKS_DEFAULT);
        if (!cancelled) {
          setLinks(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load links.');
          setLinks(USEFUL_LINKS_DEFAULT);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Group strictly with SITTTR and Results first, then Infosphere, External, and any custom categories
  const grouped = useMemo(() => {
    const map = new Map();
    for (const cat of USEFUL_LINK_CATEGORIES) {
      map.set(cat, []);
    }

    for (const item of links) {
      const rawCat = (item.category || 'External').trim();
      const matchedKnown = USEFUL_LINK_CATEGORIES.find(
        (k) => k.toLowerCase() === rawCat.toLowerCase()
      );
      const key = matchedKnown || rawCat || 'External';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }

    return Array.from(map.entries()).filter(([, items]) => items.length > 0);
  }, [links]);

  return (
    <div>
      <PageHeader
        eyebrow="Academic Portals & Resources"
        title="Useful Links"
        subtitle="Direct access to SITTTR portals, diploma examination results, study materials, and external civil engineering references."
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {error && (
          <div className="rounded-lg bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <ListSkeleton count={4} />
        ) : grouped.length === 0 ? (
          <EmptyState
            title="No links added yet"
            description="Official academic, SITTTR, and result links will appear here once published from the admin panel."
          />
        ) : (
          grouped.map(([category, items], gIdx) => (
            <Reveal key={category} delayIndex={gIdx}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="h-0.5 w-6 bg-accent inline-block shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-accent-deep">{category}</h2>
                </div>
                <div className="rounded-2xl bg-surface border border-border shadow-soft divide-y divide-border overflow-hidden">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-bg/50 transition-colors duration-150"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="text-base font-medium text-ink">{item.label}</h3>
                        {item.description && (
                          <p className="text-sm text-muted">{item.description}</p>
                        )}
                      </div>
                      <a
                        href={sanitizeExternalUrl(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-border bg-surface hover:border-accent hover:text-accent-deep text-ink text-sm font-medium transition-colors duration-150 shrink-0 self-start sm:self-center"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-4 w-4 text-muted" strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))
        )}
      </section>
    </div>
  );
}
