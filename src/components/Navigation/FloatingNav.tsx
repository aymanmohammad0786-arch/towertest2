import { useEffect, useState } from 'react';

export type NavSectionId = 'tower' | 'about' | 'rooms' | 'amenities' | 'register';

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'tower', label: 'Tower' },
  { id: 'about', label: 'About' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'register', label: 'Register' },
];

interface FloatingNavProps {
  onNavigate: (id: NavSectionId) => void;
}

export function FloatingNav({ onNavigate }: FloatingNavProps) {
  const [activeId, setActiveId] = useState<NavSectionId>('tower');

  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target?.id as NavSectionId | undefined;
        if (top) setActiveId(top);
      },
      { threshold: [0.2, 0.5] }
    );

    for (const el of elements) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <nav className="floating-nav" aria-label="Primary sections">
      <div className="floating-nav-pill">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`floating-nav-btn${activeId === item.id ? ' floating-nav-btn--active' : ''}`}
            aria-current={activeId === item.id ? 'true' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
