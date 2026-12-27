import { useCallback, useEffect, useState } from 'react';
import { useRevealOnView } from '../../hooks/useRevealOnView';

interface GalleryItem {
  id: string;
  src: string;
  title: string;
  category: string;
  span?: 'wide' | 'tall';
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'tower-dusk',
    src: '/images/tower.webp',
    title: 'Marina Tower at Dusk',
    category: 'Exterior',
    span: 'tall',
  },
  {
    id: 'balcony-view',
    src: '/images/rooms/balcony.webp',
    title: 'Waterfront Terrace & Lounge',
    category: 'Sample Residence',
    span: 'wide',
  },
  {
    id: 'living-room',
    src: '/images/rooms/livingroom.webp',
    title: 'Living Room & Hallway',
    category: 'Sample Residence',
  },
  {
    id: 'bedroom-suite',
    src: '/images/rooms/bedroom.webp',
    title: 'Primary Bedroom Suite',
    category: 'Sample Residence',
  },
  {
    id: 'bathroom-marina',
    src: '/images/rooms/bathroom.webp',
    title: 'Freestanding Bath overlooking Marina',
    category: 'Sample Residence',
    span: 'wide',
  },
  {
    id: 'tour-finale',
    src: '/frames/tour/frame-0480.jpg',
    title: 'Twilight Bath Perspective',
    category: 'Drone Sequence II',
  },
];

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { ref, visible } = useRevealOnView<HTMLElement>(0.1);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((i) =>
      i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);
  const next = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length));
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, close, prev, next]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section
      ref={ref}
      id="gallery"
      className={`ph-section ph-section--alt${visible ? ' ph-in-view' : ''}`}
      aria-labelledby="gallery-heading"
    >
      <div className="ph-container">
        <p className="ph-eyebrow">Visual Gallery</p>
        <h2 id="gallery-heading" className="ph-heading">
          A Glimpse Into
          <span className="ph-heading-accent">Immersive Artistry</span>
        </h2>
        <p className="ph-copy" style={{ maxWidth: 620, marginTop: 18 }}>
          Explore supplied exterior and interior photographs preserved at their original
          aspect ratios. Select any frame to inspect it fullscreen.
        </p>

        <div className="ph-gallery-grid">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              style={{ transitionDelay: `${idx * 0.08}s` }}
              className={`ph-gallery-item ph-reveal-gallery${
                item.span === 'wide'
                  ? ' ph-gallery-item--wide'
                  : item.span === 'tall'
                    ? ' ph-gallery-item--tall'
                    : ''
              }`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open ${item.title} fullscreen`}
            >
              <img src={item.src} alt={item.title} className="ph-gallery-img" loading="lazy" />
              <div className="ph-gallery-overlay">
                <span className="ph-gallery-expand" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                </span>
                <span className="ph-gallery-cat">{item.category}</span>
                <span className="ph-gallery-title">{item.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeItem && activeIndex !== null && (
        <div
          className="ph-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={close}
        >
          <div className="ph-lightbox-top" onClick={(e) => e.stopPropagation()}>
            <span className="ph-lightbox-counter">
              {String(activeIndex + 1).padStart(2, '0')} //{' '}
              {String(GALLERY_ITEMS.length).padStart(2, '0')}
            </span>
            <button type="button" className="ph-lightbox-btn" onClick={close}>
              Close
            </button>
          </div>

          <img
            src={activeItem.src}
            alt={activeItem.title}
            className="ph-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />

          <div className="ph-lightbox-bottom" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="ph-lightbox-btn" onClick={prev}>
              &larr; Prev
            </button>
            <div className="ph-lightbox-caption">
              <strong>{activeItem.title}</strong>
              <span>{activeItem.category}</span>
            </div>
            <button type="button" className="ph-lightbox-btn" onClick={next}>
              Next &rarr;
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
