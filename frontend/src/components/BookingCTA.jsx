import { useState } from 'react';
import { whatsappLink } from '../config/site';
import StudioPickerModal from './StudioPickerModal';

export default function BookingCTA() {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <>
      <section className="section booking-cta-section" id="book" style={{ padding: '4rem 1.5rem', backgroundColor: '#000000' }}>
        <div
          className="booking-cta-card"
          style={{
            maxWidth: '1000px',
            margin: '0 auto',
            backgroundColor: '#0d0b0c',
            borderRadius: '16px',
            border: '1px solid #1e1b1d',
            padding: '3rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          <span className="overline" style={{ color: '#ef4437', fontWeight: 700, letterSpacing: '0.1em' }}>INSTANT RESERVATION</span>
          <h2 className="display" style={{ color: '#ffffff', fontSize: '2.5rem', margin: '0.5rem 0' }}>READY TO BOOK YOUR SESSION?</h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '600px', marginBottom: '2rem' }}>
            We have <strong style={{ color: '#ffffff' }}>2 open studio locations</strong> in Pune — Kothrud for Podcasts, Shoots & Coworking, and DP Road for Events & Entertainment. Choose your location to proceed.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="btn btn-primary"
              style={{
                padding: '0.85rem 2.5rem',
                fontSize: '1.1rem',
                fontWeight: 800,
                borderRadius: '999px',
                boxShadow: '0 4px 15px rgba(239, 68, 55, 0.4)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ⚡ CHOOSE YOUR STUDIO &amp; BOOK
            </button>
            <a
              href={whatsappLink('Hi! I want to inquire about booking a slot at The Platform.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{
                padding: '0.85rem 2rem',
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '999px',
                backgroundColor: '#16a34a',
                color: '#ffffff',
              }}
            >
              💬 WhatsApp Inquiry
            </a>
          </div>
        </div>
      </section>

      {showPicker && <StudioPickerModal onClose={() => setShowPicker(false)} />}
    </>
  );
}
