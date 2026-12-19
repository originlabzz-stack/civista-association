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

function MarqueeItem({ item }) {
  const Icon = ICON_MAP[item.icon] || Building2;

  return (
    <div className="inline-flex items-center gap-4 rounded-2xl bg-surface border border-border shadow-soft px-5 py-4 shrink-0 min-w-[260px] hover:border-accent transition-colors duration-150">
      {item.logoUrl ? (
        <img
          src={item.logoUrl}
          alt={item.name}
          loading="lazy"
          className="h-10 w-10 object-contain shrink-0"
        />
      ) : (
        <span className="h-11 w-11 rounded-full bg-accent/15 text-accent-deep flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <div className="leading-tight">
        <p className="text-sm font-bold text-ink whitespace-nowrap">{item.name}</p>
        {item.sector && (
          <p className="text-xs text-muted whitespace-nowrap mt-0.5">{item.sector}</p>
        )}
      </div>
    </div>
  );
}

export default function RecruiterMarquee({
  recruiters = [],
  eyebrow = 'Industry Network',
  title = 'Recruiters & Engineering Sectors',
}) {
  const { visibility } = useVisibility();

  const effectiveRecruiters =
    recruiters.length > 0
      ? recruiters.map((r, idx) => ({
          id: r.id || `rec-${idx}`,
          name: r.name,
          logoUrl: r.logoUrl,
          sector: r.sector || (r.isSample ? 'Sample partner' : 'Recruiting partner'),
          icon: r.icon || Object.keys(ICON_MAP)[idx % Object.keys(ICON_MAP).length],
        }))
      : visibility.showSampleRecruiters
      ? SAMPLE_RECRUITER_MARQUEE
      : [];

  if (effectiveRecruiters.length === 0) {
    return null;
  }

  return (
    <section aria-label="Recruiting companies strip" className="py-14 bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8 text-center space-y-1.5">
        <p className="text-sm font-semibold text-accent-deep">{eyebrow}</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink">{title}</h2>
      </div>

      <div className="marquee-wrapper marquee-fade overflow-hidden py-2">
        <div className="animate-marquee flex items-center gap-5 w-max px-2">
          {effectiveRecruiters.map((item) => (
            <MarqueeItem key={`a-${item.id}`} item={item} />
          ))}
          <div className="marquee-duplicate flex items-center gap-5" aria-hidden="true">
            {effectiveRecruiters.map((item) => (
              <MarqueeItem key={`b-${item.id}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
