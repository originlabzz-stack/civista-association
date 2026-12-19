import { useEffect, useState } from 'react';
import { FlaskConical, Wrench } from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { CardSkeleton } from '../components/Skeleton';
import { DEPARTMENT_LABS_DEFAULT, resolveLabImage } from '../lib/constants';
import { fetchVisibleWithDefaults } from '../lib/firestore';

export default function LabsPage() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleWithDefaults('portal_labs', DEPARTMENT_LABS_DEFAULT);
        if (!cancelled) {
          setLabs(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load laboratories.');
          setLabs(DEPARTMENT_LABS_DEFAULT);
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

  return (
    <div>
      <PageHeader
        eyebrow="Department Facilities"
        title="Civil Engineering Laboratories"
        subtitle="Detailed test capabilities, drafting studios, surveying equipment, and instructional facilities at GPTC Meenangadi."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Curriculum Overview Strip */}
        <div className="rounded-2xl bg-surface border border-border border-l-8 border-l-accent shadow-soft p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-ink">
              Hands-On Practicals & Testing Infrastructure
            </h2>
            <p className="text-sm text-muted">
              Supervised by faculty and laboratory instructors across six specialized civil engineering facilities aligned with SITTTR Kerala diploma curriculum.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accent/20 text-ink text-xs font-bold shrink-0 tabular-nums self-start sm:self-center">
            <Wrench className="h-4 w-4 text-accent-deep" strokeWidth={1.75} aria-hidden="true" />
            <span>{labs.length || 6} Core Laboratories</span>
          </span>
        </div>

        {error && (
          <div className="rounded-xl bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={6} withImage />
        ) : labs.length === 0 ? (
          <EmptyState
            title="Laboratories will be listed soon"
            description="Department lab profiles and equipment lists have not been published yet."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {labs.map((lab, idx) => {
              const equipmentList = Array.isArray(lab.equipment) ? lab.equipment : [];
              const imgSrc = resolveLabImage(lab);
              return (
                <Reveal key={lab.id || lab.name} delayIndex={idx}>
                  <article className="rounded-2xl bg-surface border border-border shadow-soft overflow-hidden h-full flex flex-col hover:border-accent transition-colors duration-200">
                    {imgSrc ? (
                      <div className="relative border-b border-border bg-bg">
                        <img
                          src={imgSrc}
                          alt={lab.name}
                          loading="lazy"
                          className="h-52 w-full object-cover"
                        />
                        {equipmentList.length > 0 && (
                          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-accent text-ink text-xs font-bold tabular-nums shadow-soft">
                            {equipmentList.length} Key Items
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="relative h-40 w-full bg-bg border-b border-border flex items-center justify-center text-accent-deep">
                        <FlaskConical className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                        {equipmentList.length > 0 && (
                          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-accent text-ink text-xs font-bold tabular-nums">
                            {equipmentList.length} Key Items
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <h2 className="text-lg font-bold text-ink leading-snug">{lab.name}</h2>
                        {lab.description && (
                          <p className="text-sm text-muted whitespace-pre-line leading-relaxed">
                            {lab.description}
                          </p>
                        )}
                      </div>

                      {equipmentList.length > 0 && (
                        <div className="pt-4 border-t border-border space-y-2">
                          <p className="text-xs font-semibold text-accent-deep">
                            Key Tests & Equipment
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {equipmentList.map((eq, i) => (
                              <span
                                key={`${eq}-${i}`}
                                className="px-2.5 py-1 rounded-md bg-bg border border-border text-xs font-medium text-ink"
                              >
                                {eq}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
