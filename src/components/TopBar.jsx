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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-9 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
        <div className="flex items-center gap-x-2.5 sm:gap-x-4 min-w-0 flex-1">
          {email && (
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1 hover:underline underline-offset-2 min-w-0 truncate max-w-[148px] sm:max-w-none"
            >
              <Mail className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{email}</span>
            </a>
          )}
          {phone && (
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1 hover:underline underline-offset-2 tabular-nums shrink-0 whitespace-nowrap"
            >
              <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{phone}</span>
            </a>
          )}
        </div>

        <SocialButtons variant="topbar" showInfosphere={visibility.homeSections.infosphere !== false} />
      </div>
    </div>
  );
}
