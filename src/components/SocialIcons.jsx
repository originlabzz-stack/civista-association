import { Instagram, Youtube, Linkedin, Globe } from 'lucide-react';
import { useSiteConfig } from '../lib/siteConfig';

function normalizeExternalHref(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Shared social-media / app icon redirection buttons for both the top amber bar and footer.
 * Reads live URLs configured in Admin → Contact & Social.
 */
export default function SocialButtons({ variant = 'topbar', showInfosphere = true }) {
  const { contactConfig } = useSiteConfig();

  const items = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: normalizeExternalHref(contactConfig.instagramUrl),
      Icon: Instagram,
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: normalizeExternalHref(contactConfig.youtubeUrl),
      Icon: Youtube,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: normalizeExternalHref(contactConfig.linkedinUrl),
      Icon: Linkedin,
    },
    ...(showInfosphere
      ? [
          {
            id: 'website',
            label: 'Civista Infosphere',
            href: normalizeExternalHref(contactConfig.websiteUrl),
            Icon: Globe,
          },
        ]
      : []),
  ].filter((item) => Boolean(item.href));

  if (items.length === 0) return null;

  const linkClass =
    variant === 'topbar'
      ? 'inline-flex items-center justify-center h-6 w-6 sm:h-7 sm:w-7 rounded-md bg-ink/10 text-ink hover:bg-ink hover:text-surface transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink'
      : 'inline-flex items-center justify-center h-9 w-9 rounded-lg bg-accent/20 text-ink hover:bg-accent hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  const iconSize = variant === 'topbar' ? 'h-3 w-3 sm:h-3.5 sm:w-3.5' : 'h-4 w-4';

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {items.map(({ id, label, href, Icon }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={label}
          aria-label={label}
          className={linkClass}
        >
          <Icon className={iconSize} strokeWidth={1.85} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
