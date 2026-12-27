import { useRevealOnView } from '../../hooks/useRevealOnView';

const HIGHLIGHTS = [
  {
    metric: '18 Levels',
    label: 'Calibrated Elevation',
    description: 'Interactive floor selection mapped directly from the supplied floors.json geometry.',
  },
  {
    metric: '480 Frames',
    label: 'Continuous Sequence',
    description: 'Combined Drone-jpg-frames (288) and Drone1-jpg-frames (192) preserved at native 1280×720.',
  },
  {
    metric: '4 Spaces',
    label: 'Supplied Interiors',
    description: 'Original balcony, living room, bedroom, and bathroom photography at 16:9 ratio.',
  },
  {
    metric: 'Concept',
    label: 'Illustrative Preview',
    description: 'All pricing, availability, and amenity entries remain placeholders until confirmed.',
  },
];

export function HighlightsSection() {
  const { ref, visible } = useRevealOnView<HTMLElement>(0.15);

  return (
    <section
      ref={ref}
      className={`ph-section${visible ? ' ph-in-view' : ''}`}
      aria-label="Architectural highlights"
    >
      <div className="ph-container">
        <div className="ph-highlights-grid">
          {HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className="ph-highlight-card ph-reveal-highlight"
              style={{ transitionDelay: `${idx * 0.1}s` }}
            >
              <p className="ph-highlight-metric">{item.metric}</p>
              <div className="ph-divider" aria-hidden="true" />
              <p className="ph-highlight-label">{item.label}</p>
              <p className="ph-highlight-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
