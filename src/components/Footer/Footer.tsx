export function Footer() {
  return (
    <footer className="ph-footer">
      <div className="ph-footer-grid">
        <div>
          <p className="footer-title">Marina Tower</p>
          <p className="footer-subtitle">Illustrative architectural concept</p>
          <p className="footer-disclaimer" style={{ marginTop: 14 }}>
            This experience presents supplied visual imagery and demonstration floor values
            only. Expressions of interest do not constitute a property booking, reservation,
            allotment, or purchase.
          </p>
        </div>

        <div>
          <p className="ph-footer-heading">Explore</p>
          <ul className="ph-footer-links">
            <li><a href="#tower"><span>Tower</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a href="#about"><span>About</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a href="#projects"><span>Collection</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a href="#gallery"><span>Gallery</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
          </ul>
        </div>

        <div>
          <p className="ph-footer-heading">Information</p>
          <ul className="ph-footer-links">
            <li><a href="#amenities"><span>Amenities</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a href="#register"><span>Register Interest</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
            <li><a href="/mark-floors.html"><span>Floor Calibration</span><span className="ph-footer-arrow" aria-hidden="true">&#8599;</span></a></li>
          </ul>
        </div>
      </div>

      <div className="ph-footer-bottom">
        <span>&copy; Marina Tower — Illustrative Concept</span>
        <span>Privacy details stored up to 30 days for expressions of interest only.</span>
      </div>
    </footer>
  );
}
