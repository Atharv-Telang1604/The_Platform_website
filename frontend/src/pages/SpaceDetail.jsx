import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, formatPrice } from '../api/client';

export default function SpaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSpace(id)
      .then((res) => setSpace(res.space))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="loading-spinner" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  if (error || !space) {
    return (
      <div className="empty-state" style={{ minHeight: '60vh', paddingTop: '8rem' }}>
        <h3>Space not found</h3>
        <p>{error || 'This space does not exist.'}</p>
        <Link to="/spaces" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Spaces</Link>
      </div>
    );
  }

  return (
    <>
      <div className="detail-hero">
        <Link to="/spaces" style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>&larr; All Spaces</Link>
      </div>

      <div className="detail-grid">
        <div className="detail-image">
          <img src={space.images?.[0] || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'} alt={space.name} />
        </div>

        <div className="detail-info">
          <h1 className="display">{space.name}</h1>
          <p className="detail-tagline">{space.tagline}</p>
          <p className="detail-description">{space.description}</p>

          <ul className="amenities-list">
            {space.amenities?.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>

          <div className="pricing-tiers" style={{ marginBottom: '2rem' }}>
            <div className="pricing-tier">
              <div className="tier-label">Offer Rate</div>
              <div className="tier-price">{formatPrice(space.price || space.basePricePerHour)}</div>
            </div>
            {space.originalPrice && (
              <div className="pricing-tier">
                <div className="tier-label">Original Price</div>
                <div className="tier-price" style={{ textDecoration: 'line-through', color: '#64748b' }}>
                  {formatPrice(space.originalPrice)}
                </div>
              </div>
            )}
            <div className="pricing-tier">
              <div className="tier-label">Duration Slot</div>
              <div className="tier-price" style={{ fontSize: '1.2rem', color: '#ffffff' }}>
                {space.duration || '6 Hours'}
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: '#0d0b0c', padding: '2rem', borderRadius: '16px', border: '1px solid #1e1b1d', textAlign: 'center' }}>
            <h3 className="display" style={{ fontSize: '1.3rem', color: '#ffffff', marginBottom: '0.5rem' }}>Ready to Reserve {space.name}?</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Select your date(s), slot timing, and confirm your booking via our instant Reservation Wizard.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/reservations')}
              style={{
                width: '100%',
                padding: '0.9rem',
                fontSize: '1.05rem',
                fontWeight: 800,
                borderRadius: '999px',
                boxShadow: '0 4px 15px rgba(239, 68, 55, 0.4)',
              }}
            >
              ⚡ RESERVE THIS SPACE NOW
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
