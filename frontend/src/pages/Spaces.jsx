import { useEffect, useState } from 'react';
import { api } from '../api/client';
import SpaceCard from '../components/SpaceCard';
import { useStudio } from '../context/StudioContext';
import BookedSlotsSchedule from '../components/BookedSlotsSchedule';

/* ── Kothrud spaces ───────────────────────────────────────── */
const KOTHRUD_SPACES = [
  {
    id: 'space_performance',
    name: 'Performance Setup',
    tagline: 'Stage lighting. High-fidelity audio.',
    description: 'Full performance and live recording stage with multi-cam setup, sound engineer, and stage lighting.',
    basePricePerHour: 1166,
    price: 6999,
    originalPrice: 10000,
    duration: '6 Hours',
    capacity: 15,
    amenities: ['Stage Lighting', 'Multi-Track Audio', '4K Video', 'Engineer Support'],
    images: ['https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800'],
    isActive: true,
  },
  {
    id: 'space_podcast',
    name: 'Podcast Studio',
    tagline: '4K visuals. Broadcast audio.',
    description: 'Professional podcast studio with Shure SM7B mics, Sony FX3 cameras, acoustic treatment, and live streaming setup.',
    basePricePerHour: 1166,
    price: 6999,
    originalPrice: 10000,
    duration: '6 Hours',
    capacity: 6,
    amenities: ['4x Shure SM7B Mics', 'Sony FX3 Cameras', 'Acoustic Treatment', 'Live Streaming'],
    images: ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'],
    isActive: true,
  },
  {
    id: 'space_coworking',
    name: 'Coworking Desk',
    tagline: 'Create. Connect. Collaborate.',
    description: 'Open creative coworking space with high-speed fiber, ergonomic desks, and a vibrant creator community.',
    basePricePerHour: 499,
    price: 999,
    originalPrice: 2000,
    duration: '2 Hours',
    capacity: 20,
    amenities: ['High-Speed WiFi', 'Ergonomic Desks', 'Coffee Bar', 'Meeting Pods'],
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    isActive: true,
  },
  {
    id: 'space_meeting',
    name: 'Meeting Room',
    tagline: 'Ideas deserve a stage.',
    description: 'Private meeting room with 4K display, video conferencing, whiteboard, and premium seating for up to 8 guests.',
    basePricePerHour: 750,
    price: 1499,
    originalPrice: 3000,
    duration: '2 Hours',
    capacity: 8,
    amenities: ['4K Display', 'Video Conferencing', 'Whiteboard', 'Climate Control'],
    images: ['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'],
    isActive: true,
  },
];

/* ── DP Road spaces ───────────────────────────────────────── */
const DP_ROAD_SPACES = [
  {
    id: 'dp_main_hall',
    name: 'Main Event Hall',
    tagline: 'Grand events. Premium production.',
    description: 'Spacious main event hall with professional stage, full PA sound system, dynamic LED lighting, and seating for up to 150 guests. Perfect for concerts, award nights, and large gatherings.',
    basePricePerHour: null,
    price: 20000,
    originalPrice: 28000,
    duration: 'Full Day (Weekday)',
    capacity: 150,
    amenities: ['Full PA Sound System', 'LED Stage Lighting', 'Green Room', 'Generator Backup'],
    images: ['https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'],
    isActive: true,
    studioId: 'dp-road-pune',
    pricingNote: '₹20,000 Weekdays · ₹22,500 Weekends',
  },
  {
    id: 'dp_conference',
    name: 'Conference & Boardroom',
    tagline: 'Corporate meetings. Premium setup.',
    description: 'Fully-equipped premium boardroom with 4K presentation display, video conferencing, and seating for up to 20 executives. Ideal for corporate meetings, training sessions, and seminars.',
    basePricePerHour: null,
    price: 8000,
    originalPrice: 12000,
    duration: 'Half Day',
    capacity: 20,
    amenities: ['4K Display', 'Video Conferencing', 'Whiteboard', 'Refreshments Setup'],
    images: ['https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800'],
    isActive: true,
    studioId: 'dp-road-pune',
    pricingNote: '₹8,000 Half Day · ₹14,000 Full Day',
  },
  {
    id: 'dp_terrace',
    name: 'Open Terrace Venue',
    tagline: 'Open-air events under the sky.',
    description: 'Stunning open-air rooftop terrace for sundown events, casual networking gatherings, outdoor screenings, and celebrations. Breathtaking view, ambient lighting, and customizable setup.',
    basePricePerHour: null,
    price: 15000,
    originalPrice: 20000,
    duration: 'Full Day (Weekday)',
    capacity: 80,
    amenities: ['Ambient Lighting', 'Outdoor Sound', 'Customizable Layout', 'Weather Canopy'],
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'],
    isActive: true,
    studioId: 'dp-road-pune',
    pricingNote: '₹15,000 Weekdays · ₹18,000 Weekends',
  },
  {
    id: 'dp_photo_studio',
    name: 'Photography & Shoot Studio',
    tagline: 'Professional shoots. Creative freedom.',
    description: 'Fully equipped photography and videography studio with cyclorama white wall, professional strobe lighting, backdrops, and makeup room. Ideal for product shoots, portraits, and short films.',
    basePricePerHour: null,
    price: 5000,
    originalPrice: 8000,
    duration: '4 Hours',
    capacity: 10,
    amenities: ['Cyclorama Wall', 'Strobe Lighting', 'Multiple Backdrops', 'Makeup Room'],
    images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'],
    isActive: true,
    studioId: 'dp-road-pune',
    pricingNote: '₹5,000 / 4 Hours',
  },
];

export default function Spaces() {
  const { activeStudio, changeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  const defaultSpaces = isDpRoad ? DP_ROAD_SPACES : KOTHRUD_SPACES;
  const [spaces, setSpaces] = useState(defaultSpaces);
  const [loading, setLoading] = useState(false);

  // Switch default spaces when studio changes
  useEffect(() => {
    setSpaces(isDpRoad ? DP_ROAD_SPACES : KOTHRUD_SPACES);
  }, [activeStudio?.id, isDpRoad]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    // Try fetching from API, fall back to defaults
    let isMounted = true;
    api.getSpaces(activeStudio?.id)
      .then((res) => {
        if (isMounted && res && res.spaces && res.spaces.length > 0) {
          setSpaces(res.spaces);
        }
      })
      .catch((err) => {
        console.warn('Get spaces notice, using fallback spaces:', err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [activeStudio?.id]);

  const isClosedStudio = activeStudio?.isOpen === false;

  return (
    <>
      <div className="page-header">
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>STUDIO LOCATIONS</span>
        <h1 className="display">Available Spaces in {activeStudio?.area || 'Kothrud'}</h1>
        <p style={{ color: 'var(--gray-300)', marginTop: '0.5rem', fontSize: '1rem' }}>
          Showing listings for <strong style={{ color: '#ffffff' }}>📍 {activeStudio?.name || 'The Platform — Kothrud'}</strong> ({activeStudio?.address || 'Kothrud, Pune'})
        </p>

        {/* DP Road pricing banner */}
        {isDpRoad && activeStudio?.pricing && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            backgroundColor: '#fef9c3', border: '1px solid #fde047',
            borderRadius: '12px', padding: '0.5rem 1rem', marginTop: '0.75rem',
            fontSize: '0.88rem', fontWeight: 700, color: '#713f12',
          }}>
            💰 {activeStudio.pricing.label}
          </div>
        )}
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        {isClosedStudio ? (
          <div className="empty-state" style={{ backgroundColor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '16px', padding: '2.5rem', textAlign: 'center', margin: '1rem 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🚫</div>
            <h2 style={{ color: '#991b1b', margin: '0 0 0.5rem 0', fontWeight: 800 }}>
              No Studios Open
            </h2>
            <p style={{ color: '#9f1239', fontSize: '1rem', maxWidth: '600px', margin: '0 auto 1.5rem auto', lineHeight: 1.6 }}>
              This studio is currently not accepting bookings.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => changeStudio('kothrud-pune')}
              style={{ padding: '0.75rem 1.75rem', fontWeight: 700 }}
            >
              📍 Switch to Kothrud (Pune) Studio &rarr;
            </button>
          </div>
        ) : loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : spaces.length === 0 ? (
          <div className="empty-state">
            <h3>No spaces available</h3>
            <p>Check back soon for new studio listings.</p>
          </div>
        ) : (
          <div className="spaces-grid">
            {spaces.map((space) => (
              <SpaceCard key={space.id} space={space} />
            ))}
          </div>
        )}

        {/* Live Studio Booked Slots Schedule Section */}
        {!isClosedStudio && (
          <div style={{ maxWidth: '1200px', margin: '3.5rem auto 1rem auto' }}>
            <BookedSlotsSchedule
              isAdmin={false}
              initialStudioId={activeStudio?.id || 'all'}
              title="Studio Booked Slots & Timing Calendar"
            />
          </div>
        )}
      </section>
    </>
  );
}
