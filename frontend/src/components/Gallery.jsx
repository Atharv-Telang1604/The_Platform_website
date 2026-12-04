import { useState } from 'react';
import { GALLERY_IMAGES } from '../config/site';

export default function Gallery() {
  const [active, setActive] = useState(0);

  return (
    <section className="section gallery-section">
      <div className="section-header">
        <span className="overline">The Vibe</span>
        <h2 className="display">Gallery</h2>
        <p>Studio lighting, behind-the-scenes, and workspace aesthetics — this is where we sell the experience.</p>
      </div>
      <div className="gallery-featured">
        <img src={GALLERY_IMAGES[active].src} alt={GALLERY_IMAGES[active].alt} />
      </div>
      <div className="gallery-grid">
        {GALLERY_IMAGES.map((img, i) => (
          <button
            key={i}
            className={`gallery-thumb ${i === active ? 'active' : ''}`}
            onClick={() => setActive(i)}
          >
            <img src={img.src} alt={img.alt} />
          </button>
        ))}
      </div>
    </section>
  );
}
