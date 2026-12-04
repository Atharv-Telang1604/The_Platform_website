import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../api/client';

export default function SpaceCard({ space }) {
  const navigate = useNavigate();

  const isEarlyMorningOnRequest = space.id === 'dp_early_morning' || space.price === 0;
  const displayPrice = space.price || space.basePricePerHour;
  const displayDuration = space.duration || (space.basePricePerHour ? 'Flexible hours' : 'Standard');

  return (
    <article className="space-card" onClick={() => navigate(`/spaces/${space.id}`)}>
      <div className="space-card-image">
        <img src={space.images?.[0] || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'} alt={space.name} />
        <span className="space-card-badge">{space.name}</span>
      </div>
      <div className="space-card-body">
        <h3 className="display">{space.name}</h3>
        <p className="space-card-tagline">{space.tagline}</p>
        <div className="space-card-footer">
          <div className="space-price">
            {isEarlyMorningOnRequest ? (
              <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem' }}>Discounted On Request</span>
            ) : (
              <>
                {formatPrice(displayPrice)} <span>{space.duration ? `· ${displayDuration}` : '/ hour'}</span>
              </>
            )}
          </div>
          <span className="space-capacity">Up to {space.capacity || 8} people</span>
        </div>
      </div>
    </article>
  );
}
