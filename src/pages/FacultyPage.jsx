import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { CardSkeleton } from '../components/Skeleton';
import { fetchVisibleCollection } from '../lib/firestore';

function FacultyAvatar({ src, name }) {
  const [imgError, setImgError] = useState(false);
  const initials = (name || 'F')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (!src || imgError) {
    return (
      <div className="h-52 w-full bg-bg border-b border-border flex items-center justify-center">
        <span className="h-16 w-16 rounded-full bg-surface border border-border flex items-center justify-center text-xl font-semibold text-accent-deep">
          {initials || 'F'}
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
      className="h-52 w-full object-cover border-b border-border"
    />
  );
}

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleCollection('portal_faculty');
        if (!cancelled) setFaculty(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load faculty directory.');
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
        eyebrow="Department of Civil Engineering"
        title="Faculty"
        subtitle="Teaching staff and mentors guiding diploma civil engineering studies and laboratory instruction."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {error && (
          <div className="mb-6 rounded-lg bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={6} withImage />
        ) : faculty.length === 0 ? (
          <EmptyState
            title="Faculty directory is empty"
            description="Faculty profiles will appear here once added from the admin panel."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {faculty.map((person, idx) => (
              <Reveal key={person.id} delayIndex={idx}>
                <article className="rounded-2xl bg-surface border border-border shadow-soft overflow-hidden h-full flex flex-col">
                  <FacultyAvatar src={person.photoUrl} name={person.name} />
                  <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      {person.designation && (
                        <p className="text-xs font-semibold text-accent-deep">
                          {person.designation}
                        </p>
                      )}
                      <h2 className="text-lg font-medium text-ink">{person.name}</h2>
                      {person.qualification && (
                        <p className="text-sm text-muted">{person.qualification}</p>
                      )}
                    </div>

                    {person.email && (
                      <a
                        href={`mailto:${person.email}`}
                        className="inline-flex items-center gap-2 text-sm text-ink hover:text-accent-deep pt-3 border-t border-border transition-colors duration-150 break-all"
                      >
                        <Mail className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span>{person.email}</span>
                      </a>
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
