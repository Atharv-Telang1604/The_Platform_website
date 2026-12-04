import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import PricingTable from '../components/PricingTable';
import Gallery from '../components/Gallery';
import BookingCTA from '../components/BookingCTA';
import Testimonials from '../components/Testimonials';
import LocationMap from '../components/LocationMap';
import FAQ from '../components/FAQ';
import StudioPickerModal from '../components/StudioPickerModal';
import DpRoadVenueDossier from '../components/DpRoadVenueDossier';
import { STUDIOS, useStudio } from '../context/StudioContext';

export default function Home() {
  const [showPicker, setShowPicker] = useState(false);
  const location = useLocation();
  const { activeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <>
      <Hero />

      {/* === STUDIO LOCATION CHOOSER === */}
      <section style={{ backgroundColor: '#000000', padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'center' }}>
          <span className="overline" style={{ color: '#ef4437', fontWeight: 700, letterSpacing: '0.12em', fontSize: '0.78rem' }}>
            2 LOCATIONS · PUNE
          </span>
          <h2 className="display" style={{ color: '#ffffff', margin: '0.5rem 0 0.75rem', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
            Choose Your Studio Location
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '540px', margin: '0 auto 2rem' }}>
            We operate two studios in Pune — one for content creators in Kothrud, and an event &amp; entertainment venue on DP Road.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', maxWidth: '700px', margin: '0 auto 1.5rem' }}>
            {STUDIOS.filter((s) => s.isOpen).map((studio) => (
              <button
                key={studio.id}
                type="button"
                onClick={() => setShowPicker(true)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                  gap: '0.75rem', padding: '1.5rem 1.25rem', borderRadius: '16px',
                  border: '1px solid #1e1b1d', backgroundColor: '#0d0b0c',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.border = '1px solid #ef4437';
                  e.currentTarget.style.backgroundColor = '#130f10';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.border = '1px solid #1e1b1d';
                  e.currentTarget.style.backgroundColor = '#0d0b0c';
                }}
              >
                <div style={{
                  width: '48px', height: '48px', borderRadius: '12px',
                  backgroundColor: '#1a0f10', border: '1px solid #2e1b1c',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem',
                }}>
                  {studio.isExternal ? '🎭' : '🎙️'}
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '1rem', marginBottom: '0.3rem' }}>
                    {studio.area}
                    {studio.isExternal && (
                      <span style={{ fontSize: '0.7rem', color: '#ef4437', marginLeft: '0.4rem', fontWeight: 700 }}>↗ EXTERNAL</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.4 }}>
                    {studio.tagline}
                  </div>
                  {studio.pricing && (
                    <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', fontWeight: 700, color: '#ef4437' }}>
                      ₹{studio.pricing.weekday.toLocaleString()} Weekdays · ₹{studio.pricing.weekend.toLocaleString()} Weekends
                    </div>
                  )}
                  {!studio.isExternal && (
                    <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', fontWeight: 700, color: '#4ade80' }}>
                      ✓ Online Booking Available
                    </div>
                  )}
                  {studio.isExternal && (
                    <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', fontWeight: 700, color: '#60a5fa' }}>
                      → Enquire via WhatsApp
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="btn btn-primary"
            style={{
              padding: '0.75rem 2rem', borderRadius: '999px',
              fontWeight: 700, fontSize: '0.95rem', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(239,68,55,0.35)',
            }}
          >
            ⚡ Book Your Space Now
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section-header fade-in">
          <span className="overline">Why The Platform</span>
          <h2 className="display">Built for Creators</h2>
          <p>State-of-the-art facilities for podcasters, filmmakers, entrepreneurs, and event organizers in Pune.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card fade-in stagger-1">
            <div className="feature-icon">🎙️</div>
            <h3 className="display">Broadcast Audio</h3>
            <p>Shure SM7B mics, acoustic treatment, and professional mixing.</p>
          </div>
          <div className="feature-card fade-in stagger-2">
            <div className="feature-icon">📹</div>
            <h3 className="display">4K Visuals</h3>
            <p>Sony FX3 cameras, green screen, and live streaming setup.</p>
          </div>
          <div className="feature-card fade-in stagger-3">
            <div className="feature-icon">⚡</div>
            <h3 className="display">Instant Booking</h3>
            <p>Calendar view, real-time slots, and Razorpay payments.</p>
          </div>
          <div className="feature-card fade-in stagger-4">
            <div className="feature-icon">🤝</div>
            <h3 className="display">Creative Community</h3>
            <p>Connect with creators in our coworking and event spaces.</p>
          </div>
        </div>
      </section>

      {/* DP ROAD COMPREHENSIVE VENUE DOSSIER SECTION */}
      <DpRoadVenueDossier />

      <div id="pricing"><PricingTable /></div>
      <Gallery />
      <Testimonials />
      <div id="book"><BookingCTA /></div>
      <div id="visit"><LocationMap /></div>
      <FAQ />

      {showPicker && <StudioPickerModal onClose={() => setShowPicker(false)} />}
    </>
  );
}
