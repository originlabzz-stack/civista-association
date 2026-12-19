import { Link } from 'react-router-dom';
import { ExternalLink, ArrowRight, FlaskConical, CheckCircle2, Award } from 'lucide-react';
import { PageHeader } from '../components/Layout';
import { Reveal } from '../components/Motion';
import {
  ASSOCIATION_NAME,
  COLLEGE_EMBLEM_URL,
  COLLEGE_NAME,
  COLLEGE_LOCATION,
  DEPARTMENT_LABS_DEFAULT,
  FEST_NAME,
  INFOSPHERE_URL,
  LENSFED_FULL_NAME,
} from '../lib/constants';
import { useVisibility } from '../lib/visibility';

const COLLEGE_ACHIEVEMENTS = [
  {
    title: 'Energy Conservation Citation (2017)',
    description:
      'Received the Kerala State Government citation award for promoting non-conventional energy (solar) sources from the Energy Management Centre Kerala in 2017.',
  },
  {
    title: 'IEDC Nodal Officer Award (2016–17)',
    description:
      'Recognised as one of the best IEDC chapters in the state under the Kerala Startup Mission; the Nodal Officer was awarded a ₹1 lakh cash prize by the Chief Minister of Kerala for 2016–17.',
  },
  {
    title: 'NSS & Inter-Polytechnic Excellence',
    description:
      'Home to one of the best NSS units in Kerala, with students consistently winning top honours in inter-polytechnic arts and sports competitions.',
  },
  {
    title: 'Community Development through Polytechnic (CDTP)',
    description:
      'Operates over 10 centres across Wayanad district to take technical education to the doorstep of the community and train unemployed youth across skill areas.',
  },
  {
    title: 'Continuing Education Cell (CEC)',
    description:
      'Dedicated to supporting dropouts and marginalised learners with vocational training, helping many secure skilled employment in India and abroad.',
  },
];

const SCOPE_AREAS = [
  'Building Technology',
  'Construction Management',
  'Environmental & Water Resources Engineering',
  'Geotechnical Engineering',
  'Structural Engineering',
  'Transportation Engineering',
];

const PILLARS = [
  {
    key: 'techfest',
    title: `${FEST_NAME} Tech Fest`,
    description:
      'Our flagship annual inter-polytechnic technical festival featuring surveying challenges, CAD drafting, concrete mix events, paper presentations, and civil engineering exhibitions.',
    to: '/techfest',
    cta: 'View Tech Fest',
  },
  {
    key: 'lensfed',
    title: 'LENSFED Student Chapter',
    description: `Operated in association with the ${LENSFED_FULL_NAME}, connecting diploma civil students with licensed engineers, supervisors, site workshops, and career guidance.`,
    to: '/lensfed',
    cta: 'Explore Chapter',
  },
  {
    key: 'infosphere',
    title: 'Civista Infosphere',
    description:
      'A dedicated study-material platform maintained for civil engineering students to access semester-wise notes, lab manuals, and previous SITTTR question papers.',
    href: INFOSPHERE_URL,
    cta: 'Open Infosphere',
  },
];

export default function AboutPage() {
  const { visibility } = useVisibility();
  const visiblePillars = PILLARS.filter((p) => {
    if (p.key === 'infosphere') return visibility.homeSections.infosphere !== false;
    return visibility.pages[p.key] !== false;
  });
  const pillarGridClass =
    visiblePillars.length === 1
      ? 'grid-cols-1 max-w-md'
      : visiblePillars.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-3';

  return (
    <div>
      <PageHeader
        eyebrow="Department & Association"
        title="About GPTC Meenangadi & CIVISTA"
        subtitle={`Established in 1983 in ${COLLEGE_LOCATION} · Approved by AICTE & State Board of Technical Education, Kerala.`}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* 1. About College */}
        <section className="space-y-6">
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
              <img
                src={COLLEGE_EMBLEM_URL}
                alt={`${COLLEGE_NAME} official emblem`}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl object-contain bg-surface border border-border p-1.5 shrink-0"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-bg border border-border text-xs font-mono tabular-nums text-accent-deep">
                    Est. 1983
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-bg border border-border text-xs font-mono tabular-nums text-muted">
                    20-acre campus
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-bg border border-border text-xs text-muted">
                    AICTE & SBTE Kerala
                  </span>
                </div>
                <h2 className="text-xl font-medium text-ink">
                  {COLLEGE_NAME}
                </h2>
                <p className="text-sm sm:text-base text-muted">
                  {COLLEGE_NAME} was established by the Government of Kerala in <strong className="text-ink font-medium">1983</strong> in Wayanad district and was inaugurated by the then Chief Minister of Kerala, Mr. A. K. Antony. Founded at a time when Wayanad was educationally underserved, the institution provides technical education in Engineering and Technology and serves as the nodal centre leading academic and technical initiatives across the district.
                </p>
                <p className="text-sm sm:text-base text-muted">
                  Situated in the central part of Wayanad across <strong className="text-ink font-medium">20 acres</strong> of lush green campus, the college functions as the nodal polytechnic of the region, fostering strong academic, industrial, and social communities. The college operates under the <strong className="text-ink font-medium">State Board of Technical Education, Kerala</strong> and is approved by <strong className="text-ink font-medium">AICTE</strong>.
                </p>
              </div>
            </div>
          </Reveal>

          {/* College Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Reveal delayIndex={1}>
              <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full space-y-2.5">
                <p className="text-xs font-medium text-accent-deep">College vision</p>
                <p className="text-base font-medium text-ink">
                  “To do better things for better living through innovative technology.”
                </p>
              </div>
            </Reveal>

            <Reveal delayIndex={2}>
              <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full space-y-2.5">
                <p className="text-xs font-medium text-accent-deep">College mission</p>
                <ul className="space-y-2 text-sm sm:text-base text-muted list-disc list-inside">
                  <li>
                    To create and disseminate technical knowledge for society with emphasis towards social engineering.
                  </li>
                  <li>
                    To impart high-quality education and training to students to provide human resources for local, national, and international needs and establish centres of excellence.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Significant Achievements */}
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-accent-deep">Milestones and outreach</p>
                <h3 className="text-lg sm:text-xl font-medium text-ink">
                  Significant achievements
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {COLLEGE_ACHIEVEMENTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg bg-bg border border-border p-4 flex items-start gap-3"
                  >
                    <Award className="h-4 w-4 text-muted shrink-0 mt-1" strokeWidth={1.5} aria-hidden="true" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium text-ink">{item.title}</h4>
                      <p className="text-xs sm:text-sm text-muted">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* 2. Department of Civil Engineering */}
        <section className="space-y-6 pt-6 border-t border-border">
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-bg border border-border text-xs font-mono tabular-nums text-accent-deep">
                  Est. 1983
                </span>
                <span className="px-2.5 py-0.5 rounded bg-bg border border-border text-xs font-mono tabular-nums text-muted">
                  11 faculty and staff
                </span>
              </div>
              <h2 className="text-xl font-medium text-ink">
                Department of Civil Engineering
              </h2>
              <p className="text-sm sm:text-base text-muted">
                The Department of Civil Engineering at {COLLEGE_NAME} was started in the year <strong className="text-ink font-medium">1983</strong>. The department aims at providing quality education to equip students to contribute meaningfully to nation building.
              </p>
              <p className="text-sm sm:text-base text-muted">
                There are <strong className="text-ink font-medium">11 faculty and staff members</strong> in the department: the <strong className="text-ink font-medium">Head of Department</strong>, <strong className="text-ink font-medium">4 lecturers</strong>, and <strong className="text-ink font-medium">6 laboratory staff members</strong>.
              </p>
            </div>
          </Reveal>

          {/* Department Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Reveal delayIndex={1}>
              <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full space-y-3">
                <p className="text-xs font-medium text-accent-deep">Department vision</p>
                <h3 className="text-lg font-medium text-ink">
                  Centre of excellence and readiness
                </h3>
                <p className="text-sm sm:text-base text-muted">
                  Create a centre of excellence in civil engineering education and industry outreach services for a continually changing societal necessity with credibility, integrity, and ethics.
                </p>
                <p className="text-sm sm:text-base text-muted">
                  Develop students with outstanding professional and entrepreneurial skills.
                </p>
              </div>
            </Reveal>

            <Reveal delayIndex={2}>
              <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full space-y-3">
                <p className="text-xs font-medium text-accent-deep">Department mission</p>
                <h3 className="text-lg font-medium text-ink">
                  Career-oriented technical education
                </h3>
                <p className="text-sm sm:text-base text-muted">
                  Provide career-oriented professional education to produce technically sound engineers and managers with moral and ethical values.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Scope of Civil Engineering Diploma Holders */}
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-accent-deep">Career scope</p>
                <h3 className="text-xl font-medium text-ink">
                  Scope of Civil Engineering Diploma Holders
                </h3>
              </div>

              <p className="text-sm sm:text-base text-muted">
                Civil engineering is one of the core engineering specializations and is highly rewarding in the planning, implementation, and design of a wide range of structural activities.
              </p>
              <p className="text-sm sm:text-base text-muted">
                Jobs involve supervision, construction, design, and analysis of private as well as public projects—such as dams, highways, canals, water supply and sewage systems, and bridges. The profession demands strong skills for both project administration and field supervision. Railways, defence forces, municipal corporations, and public works agencies offer strong career avenues across key disciplines:
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {SCOPE_AREAS.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg border border-border text-xs sm:text-sm font-medium text-ink"
                  >
                    <CheckCircle2 className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{area}</span>
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Department Laboratories Summary */}
          <Reveal>
            <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-accent-deep">Department facilities</p>
                  <h3 className="text-xl font-medium text-ink">List of laboratories</h3>
                </div>
                {visibility.pages.labs !== false && (
                  <Link
                    to="/labs"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-deep hover:text-ink transition-colors duration-150 ease-smooth shrink-0"
                  >
                    <span>View lab details</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DEPARTMENT_LABS_DEFAULT.map((lab) => (
                  <div
                    key={lab.id}
                    className="rounded-lg bg-bg border border-border p-4 flex items-center gap-2.5"
                  >
                    <FlaskConical className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span className="text-sm font-medium text-ink">{lab.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* 3. CIVISTA Student Association */}
        <section className="space-y-4 pt-6 border-t border-border">
          <div className="space-y-1">
            <p className="text-xs font-medium text-accent-deep">Student association</p>
            <h2 className="text-xl font-medium text-ink">About {ASSOCIATION_NAME}</h2>
            <p className="pt-1 text-sm sm:text-base text-muted">
              {ASSOCIATION_NAME} is the Civil Engineering Association of {COLLEGE_NAME}, bringing students, faculty, alumni, and practising engineers together through technical fests, industry chapters, and shared academic tools.
            </p>
          </div>

          {visiblePillars.length > 0 && (
            <div className={`grid gap-5 ${pillarGridClass}`}>
              {visiblePillars.map((item, idx) => (
              <Reveal key={item.title} delayIndex={idx}>
                <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-medium text-ink">{item.title}</h3>
                    <p className="text-sm text-muted">{item.description}</p>
                  </div>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-deep hover:text-ink transition-colors duration-150 ease-smooth"
                    >
                      <span>{item.cta}</span>
                      <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-deep hover:text-ink transition-colors duration-150 ease-smooth"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Reveal>
            ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
