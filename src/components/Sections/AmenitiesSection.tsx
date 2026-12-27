import { useRevealOnView } from '../../hooks/useRevealOnView';

const PROPOSED_AMENITIES = [
  { name: 'Waterfront Lounge', status: 'To be confirmed', icon: 'M3 12h18M5 12V7h14v5M4 17h16' },
  { name: 'Fitness Studio', status: 'To be confirmed', icon: 'M6 9v6M18 9v6M4 11v2M20 11v2M6 12h12' },
  { name: 'Pool Terrace', status: 'Proposed', icon: 'M3 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M8 11V6a2 2 0 1 1 4 0v5' },
  { name: 'Concierge Reception', status: 'To be confirmed', icon: 'M4 16h16M6 16a6 6 0 0 1 12 0M12 10V7M10 7h4' },
  { name: 'Landscaped Podium Deck', status: 'Proposed', icon: 'M12 20V8M7 13c0-3 2.5-5 5-5s5 2 5 5c-2.5 0-5 1.5-5 4 0-2.5-2.5-4-5-4z' },
  { name: 'Private Parking Allocation', status: 'To be confirmed', icon: 'M5 17V9l2-3h10l2 3v8M5 13h14M8 17v2M16 17v2' },
];

export function AmenitiesSection() {
  const { ref, visible } = useRevealOnView<HTMLElement>(0.12);

  return (
    <section
      ref={ref}
      id="amenities"
      className={`ph-section${visible ? ' ph-in-view' : ''}`}
      aria-labelledby="amenities-heading"
    >
      <div className="ph-glow ph-glow--tl" aria-hidden="true" />
      <div className="ph-glow ph-glow--br" aria-hidden="true" />

      <div className="ph-container">
        <p className="ph-eyebrow">Exclusive Amenities</p>
        <h2 id="amenities-heading" className="ph-heading">
          Curated Experiences
          <span className="ph-heading-accent">Of Leisure &amp; Wellness</span>
        </h2>
        <p className="ph-copy" style={{ maxWidth: 620, marginTop: 18 }}>
          The lifestyle concepts below are illustrative placeholders. Final amenities and
          resident facilities are subject to developer confirmation.
        </p>

        <div className="ph-amenities-grid">
          {PROPOSED_AMENITIES.map((item, idx) => (
            <div
              key={item.name}
              className="ph-amenity-card ph-reveal-amenity"
              style={{ transitionDelay: `${idx * 0.1}s` }}
            >
              <div className="ph-icon-box" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={item.icon} />
                </svg>
              </div>
              <div>
                <h3 className="ph-amenity-title">{item.name}</h3>
                <span className="ph-amenity-badge">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
