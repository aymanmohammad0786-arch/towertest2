import { getFloorInfo } from '../../config/floors';

interface FloorSelectorProps {
  selectedLevel: number;
}

export function FloorSelector({ selectedLevel }: FloorSelectorProps) {
  const info = getFloorInfo(selectedLevel);

  return (
    <aside className="floor-panel" aria-label="Floor selection">
      <h2 className="floor-panel-eyebrow">Choose your floor</h2>

      <div className="floor-panel-level-row">
        <span className="floor-panel-level-label">Selected level</span>
        <span className="floor-panel-level-value" aria-live="polite">
          {String(selectedLevel).padStart(2, '0')}
        </span>
      </div>

      <div className="floor-panel-details">
        <div className="floor-detail-row">
          <span className="floor-detail-key">Home type</span>
          <span className="floor-detail-val floor-detail-val--demo">{info.homeType}</span>
        </div>
        <div className="floor-detail-row">
          <span className="floor-detail-key">Price</span>
          <span className="floor-detail-val floor-detail-val--demo">{info.price}</span>
        </div>
        <div className="floor-detail-row">
          <span className="floor-detail-key">Availability</span>
          <span className="floor-detail-val">{info.availability}</span>
        </div>
      </div>

      <p className="floor-demo-note">
        Illustrative demonstration values only — not actual quotations or verified availability.
      </p>

      <p className="floor-panel-hint">Click a floor to explore · Arrow keys + Enter</p>
    </aside>
  );
}
