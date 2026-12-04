import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { STUDIOS } from '../context/StudioContext';
import { useStudio } from '../context/StudioContext';

/**
 * StudioPickerModal – shown when user clicks "Book Now"
 * Lets user choose between Kothrud and DP Road
 */
export default function StudioPickerModal({ onClose }) {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();
  const { changeStudio } = useStudio();

  const handleSelect = (studio) => {
    changeStudio(studio.id);
    onClose();
    navigate('/reservations');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(10, 15, 40, 0.82)',
        backdropFilter: 'blur(8px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: '640px',
          width: '100%',
          padding: '2.25rem 2rem',
          boxShadow: '0 30px 60px -12px rgba(0,0,0,0.4)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute', top: '14px', right: '16px',
            background: '#f1f5f9', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', fontSize: '1.1rem', fontWeight: 700,
            color: '#64748b', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}
        >✕</button>

        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <span style={{ fontSize: '2.5rem' }}>📍</span>
          <h2 style={{ margin: '0.4rem 0 0.3rem', color: '#0f172a', fontSize: '1.5rem', fontWeight: 800 }}>
            Choose Your Studio Location
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
            We have two open locations in Pune — pick the one that works for you!
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {STUDIOS.filter((s) => s.isOpen).map((studio) => {
            const isHovered = hoveredId === studio.id;
            return (
              <button
                key={studio.id}
                type="button"
                onClick={() => handleSelect(studio)}
                onMouseEnter={() => setHoveredId(studio.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                  gap: '0.5rem', padding: '1.25rem 1.1rem', borderRadius: '16px',
                  border: isHovered ? '2px solid #ef4437' : '2px solid #e2e8f0',
                  backgroundColor: isHovered ? '#fff1f2' : '#f8fafc',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.18s ease',
                  transform: isHovered ? 'translateY(-2px)' : 'none',
                  boxShadow: isHovered ? '0 8px 24px rgba(239,68,55,0.15)' : 'none',
                }}
              >
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px',
                  backgroundColor: isHovered ? '#ef4437' : '#f1f5f9',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', transition: 'all 0.18s ease',
                }}>
                  {studio.id === 'dp-road-pune' ? '🎭' : '🎙️'}
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                    {studio.area}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                    {studio.tagline}
                  </div>
                  {studio.pricing ? (
                    <div style={{
                      marginTop: '0.5rem', fontSize: '0.72rem', fontWeight: 700,
                      color: '#ef4437', backgroundColor: '#fff1f2',
                      padding: '0.2rem 0.5rem', borderRadius: '6px', display: 'inline-block',
                    }}>
                      {studio.pricing.label}
                    </div>
                  ) : (
                    <div style={{
                      marginTop: '0.5rem', fontSize: '0.72rem', fontWeight: 700,
                      color: '#16a34a', backgroundColor: '#dcfce7',
                      padding: '0.2rem 0.5rem', borderRadius: '6px', display: 'inline-block',
                    }}>
                      ✓ Online Booking Available
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.78rem', marginTop: '1.25rem', marginBottom: 0 }}>
          📞 Need help? Call us at +91 81493 01031
        </p>
      </div>
    </div>
  );
}
