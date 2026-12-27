import { useState } from 'react';

const NOTES = [
  {
    quote:
      'Every floor transition is framed to keep the waterfront horizon and dusk atmosphere uninterrupted from tower exterior to interior.',
    source: 'Architectural Presentation Note',
  },
  {
    quote:
      'Original source pixels are preserved without downscaling or artificial sharpening so glass reflections, timber grain, and stone textures remain authentic.',
    source: 'Visual Fidelity Standard',
  },
];

export function PhilosophySection() {
  const [index, setIndex] = useState(0);
  const active = NOTES[index] ?? NOTES[0]!;

  return (
    <section className="ph-section ph-section--alt" aria-label="Design philosophy">
      <div className="ph-glow ph-glow--center" aria-hidden="true" />
      <div className="ph-container ph-philosophy-wrap">
        <div className="ph-quote-circle" aria-hidden="true">
          &ldquo;
        </div>
        <blockquote key={`q-${index}`} className="ph-philosophy-quote ph-philosophy-anim">
          {active.quote}
        </blockquote>
        <p key={`s-${index}`} className="ph-philosophy-source ph-philosophy-anim">
          {active.source}
        </p>
        <div className="ph-philosophy-dots" role="tablist" aria-label="Presentation notes">
          {NOTES.map((note, idx) => (
            <button
              key={note.source}
              type="button"
              role="tab"
              aria-selected={idx === index}
              aria-label={note.source}
              className={`ph-philosophy-dot${idx === index ? ' ph-philosophy-dot--active' : ''}`}
              onClick={() => setIndex(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
