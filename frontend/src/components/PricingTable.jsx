import { formatPrice } from '../api/client';
import { useStudio } from '../context/StudioContext';

const KOTHRUD_PRICING_ROWS = [
  { space: 'Podcast Studio', duration: '6 Hours', price: 6999, originalPrice: 10000 },
  { space: 'Performance Stage', duration: '6 Hours', price: 6999, originalPrice: 10000 },
  { space: 'Coworking Desk', duration: '2 Hours', price: 999, originalPrice: 2000 },
  { space: 'Meeting Room', duration: '2 Hours', price: 1499, originalPrice: 3000 },
];

const DP_ROAD_PRICING_ROWS = [
  { space: '🌅 Morning / Day Slot (Main Hall)', duration: '9:00 AM – 3:00 PM (6h)', price: 18000, originalPrice: 25000, note: 'Weekdays ₹18k / Weekends ₹20k' },
  { space: '🎭 Evening Slot (Main Hall)', duration: '4:00 PM – 10:00 PM (6h)', price: 18000, originalPrice: 25000, note: 'Weekdays ₹18k / Weekends ₹20k' },
  { space: '🧘 Early Morning Slot (Wellness/Riyaz)', duration: '5:00 AM – 8:00 AM (3h)', price: 8000, originalPrice: 12000, note: 'Discounted custom quote' },
  { space: '🌅 Open Terrace Venue (Full Day)', duration: 'Full Day (Up to 80 guests)', price: 15000, originalPrice: 20000, note: 'Weekend ₹18k' },
  { space: '📸 Photography & Shoot Studio', duration: '4 Hours (Infinity Cyclorama)', price: 5000, originalPrice: 8000, note: 'Equipment included' },
];

export default function PricingTable() {
  const { activeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';
  const rows = isDpRoad ? DP_ROAD_PRICING_ROWS : KOTHRUD_PRICING_ROWS;

  return (
    <section className="section pricing-section" style={{ backgroundColor: '#000000', padding: '4rem 1.5rem' }}>
      <div className="section-header" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="overline" style={{ color: '#ef4437', fontWeight: 700, letterSpacing: '0.1em' }}>
          {isDpRoad ? 'DP ROAD VENUE TARIFF' : 'KOTHRUD STUDIO RATES'}
        </span>
        <h2 className="display" style={{ color: '#ffffff', margin: '0.5rem 0' }}>
          {isDpRoad ? 'DP ROAD RENTAL SLOTS & TARIFF' : 'SPACE DURATION PRICING'}
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          {isDpRoad
            ? '6-Hour day & evening slots, stage access, sound system & 200 chairs included.'
            : 'Flat reservation prices for popular studio spaces with instant savings.'}
        </p>
      </div>

      <div
        className="pricing-table-wrap"
        style={{
          backgroundColor: '#0d0b0c',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '1px solid #1e1b1d',
          maxWidth: '960px',
          margin: '0 auto',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
        }}
      >
        <table className="pricing-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#181416', borderBottom: '1px solid #2a2427' }}>
              <th style={{ color: '#ef4437', padding: '1.25rem 2rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', width: '42%' }}>SPACE / SLOT</th>
              <th style={{ color: '#ef4437', padding: '1.25rem 2rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', width: '28%' }}>DURATION</th>
              <th style={{ color: '#ef4437', padding: '1.25rem 2rem', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', width: '30%' }}>PRICE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #1a1619', transition: 'background-color 0.2s ease' }}>
                <td data-label="Space" style={{ padding: '1.4rem 2rem', color: '#ffffff', fontWeight: 700, fontSize: '1.05rem' }}>
                  {row.space}
                  {row.note && (
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 400, marginTop: '0.2rem' }}>
                      {row.note}
                    </div>
                  )}
                </td>
                <td data-label="Duration" style={{ padding: '1.4rem 2rem', color: '#e2e8f0', fontSize: '0.95rem', fontWeight: 500 }}>
                  {row.duration}
                </td>
                <td data-label="Price" className="price-cell" style={{ padding: '1.4rem 2rem' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ textDecoration: 'line-through', color: '#64748b', fontSize: '1rem', fontWeight: 600 }}>
                      {formatPrice(row.originalPrice)}
                    </span>
                    <span style={{ color: '#ef4437', fontSize: '1.3rem', fontWeight: 800 }}>
                      {formatPrice(row.price)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
