import { useState } from 'react';
import { LOGO_URL, ASSOCIATION_NAME } from '../lib/constants';

export default function BrandLogo({ className = 'h-9 w-9' }) {
  const [src, setSrc] = useState('/logo.jpg');
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-md bg-accent text-accent-ink font-semibold text-sm select-none shrink-0 ${className}`}
        aria-hidden="true"
      >
        C
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${ASSOCIATION_NAME} logo`}
      className={`rounded-md object-contain bg-surface border border-border shrink-0 ${className}`}
      onError={() => {
        if (src === '/logo.jpg') {
          setSrc(LOGO_URL);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
