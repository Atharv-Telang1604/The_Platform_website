import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, formatPrice } from '../api/client';
import { useStudio } from '../context/StudioContext';
import BookingCalendar from './BookingCalendar';
import BookedSlotsSchedule from './BookedSlotsSchedule';

export default function SlotPicker({ space }) {
  const { activeStudio, changeStudio } = useStudio();
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedSlotTime, setSelectedSlotTime] = useState('09:00 - 15:00');
  const [adminBlockedSlots, setAdminBlockedSlots] = useState([]);
  const [existingBookings, setExistingBookings] = useState([]);
  const [showSchedule, setShowSchedule] = useState(false);

  const navigate = useNavigate();
  const isClosedStudio = activeStudio?.isOpen === false;

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    setSelectedDates([dateStr]);

    const fetchData = async () => {
      try {
        const resBlocked = await api.getBlockedSlots();
        if (resBlocked?.blockedSlots) setAdminBlockedSlots(resBlocked.blockedSlots);
      } catch {}
      try {
        const resBookings = await api.adminGetAllBookings();
        if (resBookings?.bookings) setExistingBookings(resBookings.bookings);
      } catch {}
    };

    fetchData();
    const intervalId = setInterval(fetchData, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const pricePerDate = space.price || (space.basePricePerHour ? space.basePricePerHour * 6 : 6999);
  const originalPrice = space.originalPrice || 10000;
  const durationText = space.duration || '6 Hours';

  const blockedDatesList = adminBlockedSlots.map((b) => b.date);

  const handleDateClick = (clickedDate) => {
    if (blockedDatesList.includes(clickedDate)) return;
    setSelectedDates((prev) => {
      if (prev.includes(clickedDate)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== clickedDate);
      }
      return [...prev, clickedDate].sort();
    });
  };

  const totalAmount = pricePerDate * selectedDates.length;
  const totalOriginalAmount = originalPrice * selectedDates.length;
  const totalSavings = totalOriginalAmount - totalAmount;

  const handleProceedToWizard = () => {
    navigate(`/reservations?spaceId=${space.id}`);
  };

  return (
    <div className="booking-panel" style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      {isClosedStudio && (
        <div style={{ backgroundColor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 0.35rem 0', color: '#991b1b', fontSize: '0.95rem', fontWeight: 800 }}>
            🚫 Studio Closed in {activeStudio?.city}
          </h4>
          <p style={{ margin: '0 0 0.75rem 0', color: '#9f1239', fontSize: '0.8rem' }}>
            Bookings are open <strong>only in Kothrud, Pune</strong>.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => changeStudio('kothrud-pune')}
            style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', fontWeight: 700 }}
          >
            📍 Switch to Kothrud Studio
          </button>
        </div>
      )}
      {/* Offer Header */}
      <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          OFFER RATE · {durationText.toUpperCase()}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.75rem', marginTop: '0.3rem' }}>
          <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '1.2rem', fontWeight: 600 }}>
            {formatPrice(originalPrice)}
          </span>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569' }}>NOW AT</span>
          <span style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary, #ef4437)' }}>
            {formatPrice(pricePerDate)}
          </span>
        </div>
        <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
          🎉 You Save {formatPrice(originalPrice - pricePerDate)} per session
        </p>
      </div>

      <h3 className="display" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>Select Booking Date(s)</h3>
      <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
        💡 Click single or <strong>multiple dates</strong> to reserve this space for multiple days.
      </p>

      {/* Multi-Date Calendar Picker */}
      <BookingCalendar selectedDates={selectedDates} onDateChange={handleDateClick} blockedDates={blockedDatesList} />

      {/* Selected Dates Badges */}
      <div style={{ margin: '1rem 0' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.5rem' }}>
          Selected Dates ({selectedDates.length}):
        </span>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {selectedDates.map((d) => (
            <span
              key={d}
              style={{
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                padding: '0.3rem 0.75rem',
                borderRadius: '16px',
                fontSize: '0.85rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              📅 {d}
            </span>
          ))}
        </div>
      </div>

      {/* Dynamic Summary */}
      <div className="booking-summary" style={{ backgroundColor: '#f1f5f9', padding: '1.25rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
          <span>Reservation Entity:</span>
          <strong>{space.name} ({durationText})</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
          <span>Selected Dates Count:</span>
          <strong>{selectedDates.length} Date(s)</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #cbd5e1' }}>
          <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>Updated Total Amount:</span>
          <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
            {formatPrice(totalAmount)}
          </span>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        className="btn btn-primary"
        style={{
          width: '100%',
          padding: '0.9rem',
          fontSize: '1.05rem',
          fontWeight: 700,
          boxShadow: '0 4px 12px rgba(239, 68, 55, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          marginBottom: '0.75rem',
        }}
        onClick={handleProceedToWizard}
      >
        ⚡ CONTINUE RESERVATION WIZARD &rarr;
      </button>

      {/* Booked Slots Schedule Toggle */}
      <button
        type="button"
        onClick={() => setShowSchedule(!showSchedule)}
        style={{
          width: '100%',
          padding: '0.6rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          backgroundColor: '#f8fafc',
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          color: '#475569',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.4rem',
        }}
      >
        <span>{showSchedule ? '▲ Hide' : '📅 View'} Booked Slots Schedule</span>
      </button>

      {showSchedule && (
        <div style={{ marginTop: '1rem' }}>
          <BookedSlotsSchedule
            isAdmin={false}
            initialSpaceId={space?.id || 'all'}
            compact={true}
            title="Booked Slots for this Studio Space"
          />
        </div>
      )}
    </div>
  );
}
