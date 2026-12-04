import { useState } from 'react';
import { SITE, whatsappLink } from '../config/site';
import { useStudio } from '../context/StudioContext';
import StudioPickerModal from './StudioPickerModal';

export default function Hero() {
  const { activeStudio } = useStudio();
  const [showPicker, setShowPicker] = useState(false);

  const headlineMap = {
    'kothrud-pune': 'Creative Space for Podcasts, Shoots & Coworking',
    'dp-road-pune': 'Creative Space for Events & Entertainment',
  };

  const taglineMap = {
    'kothrud-pune': 'Book professional studio and workspace slots in Kothrud, Pune.',
    'dp-road-pune': 'Premium event and entertainment venue on DP Road, Pune.',
  };

  const headline = headlineMap[activeStudio?.id] || headlineMap['kothrud-pune'];
  const tagline = taglineMap[activeStudio?.id] || taglineMap['kothrud-pune'];

  return (
    <>
      <section className="hero hero-cinematic">
        <video className="hero-video" autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1920">
          <source src="https://assets.mixkit.co/videos/preview/mixkit-film-set-with-professional-lighting-34412-large.mp4" type="video/mp4" />
        </video>
        <div className="hero-overlay" />
        <div className="hero-grid" />
        <div className="hero-content fade-in">
          <img src="/logo.png" alt="The Platform" className="hero-logo" />
          <p className="hero-location">{activeStudio?.area || 'Kothrud'} · Pune</p>
          <h1 className="display hero-headline">
            {headline}
          </h1>
          <p className="hero-tagline">
            {tagline}
          </p>
          <div className="hero-cta">
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="btn btn-primary"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              Book Now
            </button>
            {activeStudio?.id === 'dp-road-pune' && (
              <a
                href="/The_Platform_DP_Road_Brochure.pdf"
                download="The_Platform_DP_Road_Brochure.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                📥 Download Brochure
              </a>
            )}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              WhatsApp Us
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">4K</div>
              <div className="stat-label">Cinematic Video</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">9-11</div>
              <div className="stat-label">Hours Daily</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">12+</div>
              <div className="stat-label">Creator Residents</div>
            </div>
          </div>
        </div>
      </section>
      {showPicker && <StudioPickerModal onClose={() => setShowPicker(false)} />}
    </>
  );
}
