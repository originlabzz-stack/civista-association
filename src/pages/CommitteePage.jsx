import { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { CardSkeleton } from '../components/Skeleton';
import { fetchVisibleCollection } from '../lib/firestore';

function PersonAvatar({ src, name }) {
  const [imgError, setImgError] = useState(false);
  const initials = (name || 'C')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (!src || imgError) {
    return (
      <div className="h-48 w-full bg-bg border-b border-border flex items-center justify-center">
        <span className="h-16 w-16 rounded-full bg-surface border border-border flex items-center justify-center text-xl font-semibold text-accent-deep">
          {initials || 'C'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setImgError(true)}
      className="h-48 w-full object-cover border-b border-border"
    />
  );
}

export default function CommitteePage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleCollection('portal_committee');
        if (!cancelled) setMembers(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load office bearers.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Leadership"
        title="Office Bearers"
        subtitle="Student executive committee leading CIVISTA activities, workshops, and events for the current academic year."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {error && (
          <div className="mb-6 rounded-lg bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={6} withImage />
        ) : members.length === 0 ? (
          <EmptyState
            title="Committee list not published yet"
            description="Office bearers for the current academic year will appear here once updated by the association coordinator."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member, idx) => (
              <Reveal key={member.id} delayIndex={idx}>
                <article className="rounded-2xl bg-surface border border-border shadow-soft overflow-hidden h-full flex flex-col">
                  <PersonAvatar src={member.photoUrl} name={member.name} />
                  <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        {member.role && (
                          <span className="text-xs font-semibold text-accent-deep">
                            {member.role}
                          </span>
                        )}
                        {member.year && (
                          <span className="px-2 py-0.5 rounded bg-bg border border-border text-xs text-muted font-mono tabular-nums">
                            {member.year}
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-medium text-ink">{member.name}</h2>
                    </div>

                    {member.contact && (
                      <p className="inline-flex items-center gap-2 text-sm text-muted pt-3 border-t border-border">
                        <Phone className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span className="break-all">{member.contact}</span>
                      </p>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
