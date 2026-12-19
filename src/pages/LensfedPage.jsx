import { ExternalLink, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { LENSFED_FULL_NAME, LENSFED_URL, COLLEGE_NAME } from '../lib/constants';

const STUDENT_BENEFITS = [
  {
    title: 'Mentorship from Practising Engineers',
    description:
      'Direct interaction with licensed civil engineers, site supervisors, and structural practitioners active across Kerala.',
  },
  {
    title: 'Industry & Licensing Awareness',
    description:
      'Guidance on Kerala Municipality Building Rules (KMBR), KPBR, municipal registration tiers, and professional practice standards.',
  },
  {
    title: 'Technical Workshops & Site Visits',
    description:
      'Practical exposure to quantity surveying, estimation, structural detailing, and active field engineering workflows.',
  },
  {
    title: 'Career & Internship Networking',
    description:
      'Bridges final-year diploma students with local consultancies, contractors, and engineering employers.',
  },
];

export default function LensfedPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Professional Chapter"
        title="LENSFED Student Chapter"
        subtitle={`Academic–industry partnership with the ${LENSFED_FULL_NAME}.`}
        action={
          <a
            href={LENSFED_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-ink text-surface hover:bg-accent hover:text-ink text-sm font-semibold transition-colors duration-200"
          >
            <span>Visit LENSFED</span>
            <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Reveal>
          <section className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-medium text-ink">About the chapter</h2>
            <p className="text-sm sm:text-base text-muted">
              The LENSFED Student Chapter at {COLLEGE_NAME} is an academic–industry initiative supported by the{' '}
              <strong className="font-medium text-ink">{LENSFED_FULL_NAME}</strong>. It connects diploma civil engineering students directly with licensed engineers and supervisors practising across Kerala’s building and infrastructure sector.
            </p>
            <p className="text-sm sm:text-base text-muted">
              Through invited lectures, skill-oriented training sessions, and field orientation, the chapter helps students transition from polytechnic laboratories to active construction sites and design offices.
            </p>
            <div className="pt-2">
              <a
                href={LENSFED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-ink text-surface hover:bg-accent hover:text-ink text-sm font-semibold transition-colors duration-200"
              >
                <span>Visit LENSFED</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </section>
        </Reveal>

        <section className="space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 bg-accent inline-block shrink-0" aria-hidden="true" />
              <p className="text-xs font-semibold text-accent-deep">Chapter benefits</p>
            </div>
            <h2 className="text-xl font-medium text-ink">Student benefits</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STUDENT_BENEFITS.map((benefit, idx) => (
              <Reveal key={benefit.title} delayIndex={idx}>
                <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 h-full flex items-start gap-3">
                  <CheckCircle2
                    className="h-4 w-4 text-muted shrink-0 mt-1"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="text-base font-medium text-ink">{benefit.title}</h3>
                    <p className="text-sm text-muted">{benefit.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
