import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import SocialButtons from './SocialIcons';
import {
  BEAVER_TOGGLE_EVENT,
  isBeaverLocallyDisabled,
  setBeaverLocallyDisabled,
} from './BeaverMascot';
import {
  ASSOCIATION_FULL_NAME,
  COLLEGE_EMBLEM_URL,
  COLLEGE_LOCATION,
  COLLEGE_NAME,
  INFOSPHERE_URL,
  LENSFED_URL,
} from '../lib/constants';
import { useVisibility } from '../lib/visibility';
import { useSiteConfig } from '../lib/siteConfig';

const PAGE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/labs', label: 'Labs', pageKey: 'labs' },
  { to: '/techfest', label: 'Tech Fest', pageKey: 'techfest' },
  { to: '/gallery', label: 'Gallery', pageKey: 'gallery' },
  { to: '/notices', label: 'Notices', pageKey: 'notices' },
  { to: '/committee', label: 'Office Bearers (Members)', pageKey: 'committee' },
  { to: '/faculty', label: 'Faculty', pageKey: 'faculty' },
  { to: '/lensfed', label: 'LENSFED Chapter', pageKey: 'lensfed' },
  { to: '/recruiters', label: 'Recruiters', pageKey: 'recruiters' },
  { to: '/about', label: 'About Us', pageKey: 'about' },
];

const EXTERNAL_USEFUL_LINKS = [
  {
    href: INFOSPHERE_URL,
    label: 'Civista Infosphere (Study Materials)',
    infosphere: true,
  },
  {
    href: 'https://sitttrkerala.ac.in/index.php?r=site%2Fhome',
    label: 'SITTTR Kalamassery',
  },
  {
    href: 'https://spc.gptcpalakkad.ac.in/login',
    label: 'State Placement Cell — Kerala Polytechnics',
  },
  {
    href: 'https://www.lensfedkerala.com/student/',
    label: 'LENSFED Kerala Student Portal',
  },
  {
    href: LENSFED_URL,
    label: 'LENSFED Official',
  },
  {
    href: 'https://www.vlab.co.in/broad-area-civil-engineering',
    label: 'Virtual Labs — Civil Engineering',
  },
];

export default function Footer() {
  const { visibility } = useVisibility();
  const { contactConfig } = useSiteConfig();
  const [beaverDisabled, setBeaverDisabled] = useState(isBeaverLocallyDisabled);

  useEffect(() => {
    const sync = (e) => {
      setBeaverDisabled(Boolean(e?.detail?.disabled ?? isBeaverLocallyDisabled()));
    };
    window.addEventListener(BEAVER_TOGGLE_EVENT, sync);
    return () => window.removeEventListener(BEAVER_TOGGLE_EVENT, sync);
  }, []);

  const visiblePages = PAGE_LINKS.filter(
    (link) => !link.pageKey || visibility.pages[link.pageKey] !== false
  );

  const visibleExternalLinks = EXTERNAL_USEFUL_LINKS.filter(
    (item) => !item.infosphere || visibility.homeSections.infosphere !== false
  );

  const email = (contactConfig.email || '').trim();
  const phone = (contactConfig.phone || '').trim();
  const phoneHref = phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : '';

  return (
    <footer className="bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-9 pb-16 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
          {/* Identity, contact & social media icons */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-11 w-11 rounded-xl" />
              <img
                src={COLLEGE_EMBLEM_URL}
                alt={`${COLLEGE_NAME} emblem`}
                className="h-11 w-11 rounded-xl object-contain bg-surface border border-border p-1 shrink-0"
              />
              <div>
                <p className="text-base font-bold text-ink">{ASSOCIATION_FULL_NAME}</p>
                <p className="text-xs font-medium text-muted">{COLLEGE_NAME}</p>
              </div>
            </div>

            <p className="text-sm text-muted max-w-md">
              Department of Civil Engineering (Est. 1983), {COLLEGE_NAME}, {COLLEGE_LOCATION}.
            </p>

            {(email || phone) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1.5 hover:text-ink transition-colors duration-150"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{email}</span>
                  </a>
                )}
                {phone && (
                  <a
                    href={phoneHref}
                    className="inline-flex items-center gap-1.5 hover:text-ink transition-colors duration-150 tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                )}
              </div>
            )}

            <div className="pt-1">
              <SocialButtons variant="footer" showInfosphere={visibility.homeSections.infosphere !== false} />
            </div>
          </div>

          {/* Useful Links column */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-sm font-bold text-ink">Useful Links</h2>
            <ul className="space-y-2 text-sm">
              {visibleExternalLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-muted hover:text-accent-deep transition-colors duration-150"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
              ))}
              {visibility.pages.links !== false && (
                <li>
                  <Link
                    to="/links"
                    className="text-accent-deep font-semibold hover:text-ink transition-colors duration-150"
                  >
                    View All Useful Links
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Pages column — compact 2-column grid on mobile */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-ink">Pages</h2>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2 text-sm">
              {visiblePages.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-muted hover:text-accent-deep transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar + quiet Admin link */}
        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-border pr-16 sm:pr-0 md:pr-36 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted">
          <p className="tabular-nums">
            © {new Date().getFullYear()} CIVISTA — {COLLEGE_NAME}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {visibility.homeSections.mascot !== false && beaverDisabled && (
              <button
                type="button"
                onClick={() => setBeaverLocallyDisabled(false)}
                className="hover:text-ink text-accent-deep font-medium transition-colors duration-150"
              >
                Enable Mascot
              </button>
            )}
            {visibility.pages.feedback !== false && (
              <Link to="/feedback" className="hover:text-ink transition-colors duration-150">
                Feedback
              </Link>
            )}
            <Link to="/admin" className="hover:text-ink transition-colors duration-150">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
