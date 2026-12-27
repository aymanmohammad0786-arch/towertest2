import { useRevealOnView } from '../../hooks/useRevealOnView';

interface ProjectsSectionProps {
  onExploreRooms: () => void;
  onExploreTower: () => void;
}

const EXPERIENCES = [
  {
    id: 'arrival',
    label: 'Exterior Approach',
    title: 'Twilight Elevation & Terrace',
    description:
      'Cantilevered glass balconies wrap each level overlooking the waterfront, captured in the continuous drone approach sequence.',
    image: '/images/rooms/balcony.webp',
    alt: 'Balcony terrace opening into living space at dusk',
    cta: 'View tower',
    action: 'tower' as const,
  },
  {
    id: 'living',
    label: 'Sample Residence',
    title: 'Open Living & Timber Detail',
    description:
      'Warm slatted wood ceilings, recessed linear lighting, and natural-toned stone flooring connect the lounge and hallway.',
    image: '/images/rooms/livingroom.webp',
    alt: 'Sample residence living room interior',
    cta: 'Explore gallery',
    action: 'rooms' as const,
  },
  {
    id: 'suite',
    label: 'Sample Residence',
    title: 'Primary Suite & Waterfront Bath',
    description:
      'Full-height twilight glazing carries the harbour horizon straight through the bedroom into the freestanding soaking bath.',
    image: '/images/rooms/bathroom.webp',
    alt: 'Sample residence bathroom with freestanding tub and marina view',
    cta: 'Explore gallery',
    action: 'rooms' as const,
  },
];

function ProjectRow({
  item,
  reverse,
  onClick,
}: {
  item: (typeof EXPERIENCES)[number];
  reverse: boolean;
  onClick: () => void;
}) {
  const { ref, visible } = useRevealOnView<HTMLElement>(0.15);

  return (
    <article
      ref={ref}
      className={`ph-project-row${reverse ? ' ph-project-row--reverse' : ''}${visible ? ' ph-in-view' : ''}`}
    >
      <div className="ph-project-media ph-reveal-project-img">
        <img src={item.image} alt={item.alt} className="ph-project-img" loading="lazy" />
        <div className="ph-project-scrim" aria-hidden="true" />
      </div>

      <div className="ph-project-copy ph-reveal-project-details">
        <span className="ph-project-label ph-stagger-1">{item.label}</span>
        <h3 className="ph-project-title ph-stagger-2">{item.title}</h3>
        <p className="ph-copy ph-stagger-3">{item.description}</p>
        <button type="button" className="ph-arrow-link ph-stagger-4" onClick={onClick}>
          <span>{item.cta}</span>
          <span className="ph-arrow-icon" aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </article>
  );
}

export function ProjectsSection({ onExploreRooms, onExploreTower }: ProjectsSectionProps) {
  return (
    <section id="projects" className="ph-section ph-section--alt" aria-labelledby="projects-heading">
      <div className="ph-container">
        <div className="ph-split-header">
          <div>
            <p className="ph-eyebrow">Residence Collection</p>
            <h2 id="projects-heading" className="ph-heading">
              Designed For
              <span className="ph-heading-accent">Exceptional Living</span>
            </h2>
          </div>
          <p className="ph-copy">
            Three perspectives from Marina Tower&apos;s supplied visual sequence. All
            interior imagery represents an illustrative sample residence.
          </p>
        </div>

        <div className="ph-projects-stack">
          {EXPERIENCES.map((item, idx) => (
            <ProjectRow
              key={item.id}
              item={item}
              reverse={idx % 2 === 1}
              onClick={item.action === 'tower' ? onExploreTower : onExploreRooms}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
