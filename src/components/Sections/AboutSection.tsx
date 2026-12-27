import { useRevealOnView } from '../../hooks/useRevealOnView';

export function AboutSection() {
  const { ref, visible } = useRevealOnView<HTMLElement>(0.15);

  return (
    <section
      ref={ref}
      id="about"
      className={`ph-section${visible ? ' ph-in-view' : ''}`}
      aria-labelledby="about-heading"
    >
      <div className="ph-container ph-about-grid">
        <div className="ph-about-media ph-reveal-about-img">
          <div className="ph-about-frame">
            <img
              src="/images/tower.webp"
              alt="Marina Tower exterior elevation at dusk"
              className="ph-about-img"
              loading="lazy"
            />
          </div>
        </div>

        <div className="ph-about-content ph-reveal-about-text">
          <div>
            <p className="ph-eyebrow">The Architect&apos;s Ethos</p>
            <h2 id="about-heading" className="ph-heading">
              A Sanctuary Built Around
              <span className="ph-heading-accent">Light, Space &amp; Silence</span>
            </h2>
          </div>

          <p className="ph-copy">
            Marina Tower is presented as an illustrative waterfront residential concept.
            Each residence tier frames wide twilight glazing, cantilevered balconies, and
            calm interior proportions oriented toward the surrounding harbour view.
          </p>

          <p className="ph-copy">
            Warm timber ceilings, pale stone flooring, and restrained lighting define the
            supplied interior imagery. Final architectural specifications, materials, and
            floor plans remain subject to confirmation.
          </p>

          <div className="ph-about-features">
            <div>
              <span className="ph-feature-num">01</span>
              <h3 className="ph-feature-title">Interactive Elevation</h3>
              <p className="ph-feature-desc">
                Select individual residential levels directly on the calibrated tower facade.
              </p>
            </div>
            <div>
              <span className="ph-feature-num">02</span>
              <h3 className="ph-feature-title">Continuous Journey</h3>
              <p className="ph-feature-desc">
                Scroll seamlessly from exterior approach through living, bedroom, and bath spaces.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
