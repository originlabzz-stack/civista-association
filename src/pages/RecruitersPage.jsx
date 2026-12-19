import { useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  DraftingCompass,
  Hammer,
  HardHat,
  Landmark,
  Layers,
  Ruler,
  Truck,
  Waves,
} from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import RecruiterMarquee from '../components/RecruiterMarquee';
import { Reveal } from '../components/Motion';
import { CardSkeleton } from '../components/Skeleton';
import { fetchVisibleCollection } from '../lib/firestore';
import { SAMPLE_RECRUITER_MARQUEE } from '../lib/constants';
import { useVisibility } from '../lib/visibility';

const ICON_MAP = {
  building: Building2,
  compass: Compass,
  drafting: DraftingCompass,
  hammer: Hammer,
  hardhat: HardHat,
  landmark: Landmark,
  layers: Layers,
  ruler: Ruler,
  truck: Truck,
  waves: Waves,
};

function RecruiterVisual({ src, name, icon }) {
  const [failed, setFailed] = useState(false);
  const Icon = ICON_MAP[icon] || Building2;

  if (!src || failed) {
    return (
      <div className="h-14 w-14 rounded-lg bg-bg border border-border flex items-center justify-center text-muted">
        <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="max-h-16 w-auto mx-auto object-contain"
    />
  );
}

export default function RecruitersPage() {
  const { visibility } = useVisibility();
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleCollection('portal_recruiters');
        if (!cancelled) setRecruiters(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load recruiters.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayList =
    recruiters.length > 0
      ? recruiters
      : visibility.showSampleRecruiters
      ? SAMPLE_RECRUITER_MARQUEE
      : [];

  return (
    <div>
      <PageHeader
        eyebrow="Industry & Placements"
        title="Recruiters"
        subtitle="Construction firms, engineering consultancies, and infrastructure organisations recruiting GPTC Meenangadi Civil Engineering graduates."
      />

      {/* Continuous horizontal moving company strip */}
      <RecruiterMarquee
        recruiters={recruiters}
        eyebrow={recruiters.length > 0 ? 'Campus Partners' : 'Representative Civil Sectors'}
        title={recruiters.length > 0 ? 'Recruiting Organisations' : 'Infrastructure & Construction Partners'}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {error && (
          <div className="mb-6 rounded-lg bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={6} withImage={false} />
        ) : displayList.length === 0 ? (
          <EmptyState
            title="No recruiters listed"
            description="Recruiting companies can be added or unhidden from Admin → Recruiters."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayList.map((company, idx) => (
              <Reveal key={company.id} delayIndex={idx}>
                <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full flex flex-col items-center justify-between gap-4 text-center hover:border-accent transition-colors duration-150">
                  <div className="w-full flex items-center justify-center min-h-[64px]">
                    <RecruiterVisual
                      src={company.logoUrl}
                      name={company.name}
                      icon={company.icon}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-ink">{company.name}</p>
                    {company.sector && (
                      <p className="text-xs text-muted">{company.sector}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
