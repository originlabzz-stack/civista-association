import { Mail, Phone } from 'lucide-react';
import SocialButtons from './SocialIcons';
import { useSiteConfig } from '../lib/siteConfig';
import { useVisibility } from '../lib/visibility';

/**
 * Top yellow/amber utility strip positioned above the sticky navigation bar.
 * Scrolls away naturally so the white CIVISTA menu bar below locks cleanly at top:0.
 */
export default function TopBar() {
  const { contactConfig } = useSiteConfig();
  const { visibility } = useVisibility();

  const email = (contactConfig.email || '').trim();
  const phone = (contactConfig.phone || '').trim();
  const phoneHref = phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : '';

  return (
    <div className="bg-accent text-ink border-b border-ink/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-10 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
          {email && (
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-2 truncate"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{email}</span>
            </a>
          )}
          {phone && (
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-2 tabular-nums shrink-0"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{phone}</span>
            </a>
          )}
        </div>

        <SocialButtons variant="topbar" showInfosphere={visibility.homeSections.infosphere !== false} />
      </div>
    </div>
  );
}
