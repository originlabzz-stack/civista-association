import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { PageHeader, EmptyState } from '../components/Layout';
import { Reveal } from '../components/Motion';
import { CardSkeleton } from '../components/Skeleton';
import { GALLERY_CATEGORIES, GALLERY_DEFAULT } from '../lib/constants';
import { fetchVisibleWithDefaults } from '../lib/firestore';

export default function GalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  useEffect(() => {
    let cancelled = false;
    async function loadGallery() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchVisibleWithDefaults('portal_gallery', GALLERY_DEFAULT);
        if (!cancelled) setPhotos(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load gallery photos.');
          setPhotos(GALLERY_DEFAULT);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return photos;
    return photos.filter(
      (item) => (item.category || '').toLowerCase() === activeCategory.toLowerCase()
    );
  }, [photos, activeCategory]);

  useEffect(() => {
    if (lightboxIdx < 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(-1);
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        setLightboxIdx((prev) => (prev + 1) % filtered.length);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        setLightboxIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  const filterChips = useMemo(() => {
    const present = new Set(
      photos.map((p) => (p.category || '').trim()).filter(Boolean)
    );
    const ordered = GALLERY_CATEGORIES.filter((c) => present.has(c));
    for (const c of present) {
      if (!ordered.includes(c)) ordered.push(c);
    }
    return ['All', ...ordered];
  }, [photos]);

  const activePhoto = lightboxIdx >= 0 ? filtered[lightboxIdx] : null;

  return (
    <div>
      <PageHeader
        eyebrow="Campus & Department Moments"
        title="Gallery"
        subtitle="Photographs from GPTC Meenangadi’s civil engineering laboratories, fieldwork sessions, campus spaces, and Karnak Tech Fest."
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Category filter chips */}
        {!loading && photos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter gallery by category">
            {filterChips.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIdx(-1);
                  }}
                  className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors duration-150 ${
                    selected
                      ? 'bg-ink text-surface border-ink'
                      : 'bg-surface text-ink border-border shadow-soft hover:border-accent'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={6} withImage />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No gallery photos published"
            description={
              activeCategory === 'All'
                ? 'Photos added or unhidden from Admin → Gallery will appear here.'
                : `No visible photos found under ${activeCategory}.`
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((photo, idx) => (
              <Reveal key={photo.id || `${photo.title}-${idx}`} delayIndex={idx}>
                <article className="group rounded-2xl bg-surface border border-border shadow-soft overflow-hidden h-full flex flex-col hover:border-accent transition-colors duration-200">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`View larger photo: ${photo.title || 'Gallery photo'}`}
                    className="relative aspect-[4/3] w-full bg-bg border-b border-border overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <img
                      src={photo.imageUrl}
                      alt={photo.title || 'CIVISTA gallery photo'}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover transition-transform duration-300 ease-smooth group-hover:scale-105"
                    />
                    {photo.category && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-accent text-ink text-xs font-bold shadow-soft">
                        {photo.category}
                      </span>
                    )}
                    <span
                      className="absolute bottom-3 right-3 h-8 w-8 rounded-lg bg-surface/90 text-ink flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-soft"
                      aria-hidden="true"
                    >
                      <ZoomIn className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </button>

                  <div className="p-5 flex-1 space-y-1.5">
                    <h2 className="text-base font-bold text-ink leading-snug">
                      {photo.title || 'Untitled photo'}
                    </h2>
                    {photo.caption && (
                      <p className="text-xs sm:text-sm text-muted leading-relaxed">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[75] bg-ink/85 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title || 'Gallery photo preview'}
          onClick={() => setLightboxIdx(-1)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-surface border border-border overflow-hidden shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-ink flex items-center justify-center max-h-[72vh]">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title || 'CIVISTA gallery photo'}
                className="max-h-[72vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx(-1)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 h-9 w-9 rounded-lg bg-surface text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((prev) => (prev - 1 + filtered.length) % filtered.length)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-xl bg-surface/90 text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((prev) => (prev + 1) % filtered.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-xl bg-surface/90 text-ink hover:bg-accent flex items-center justify-center transition-colors duration-150"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-ink">{activePhoto.title}</h3>
                {activePhoto.caption && (
                  <p className="text-xs sm:text-sm text-muted">{activePhoto.caption}</p>
                )}
              </div>
              {activePhoto.category && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent text-ink text-xs font-bold self-start sm:self-center shrink-0">
                  {activePhoto.category}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
