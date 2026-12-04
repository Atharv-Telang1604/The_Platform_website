import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, formatPrice, openRazorpay } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStudio } from '../context/StudioContext';
import BookingCalendar from '../components/BookingCalendar';
import BookedSlotsSchedule from '../components/BookedSlotsSchedule';

/* ── Kothrud services ──────────────────────────────────── */
const KOTHRUD_CATEGORIES = [
  { id: 'ALL', label: 'ALL SPACES & PACKAGES' },
  { id: 'performance', label: 'Performance Setup' },
  { id: 'podcast', label: 'Podcast Studio' },
  { id: 'coworking', label: 'Coworking Desk' },
  { id: 'meeting', label: 'Meeting Room' },
  { id: 'single', label: 'Single Person Shoot' },
  { id: 'multi', label: 'Multi-Person Shoot' },
];

const KOTHRUD_SERVICES = [
  {
    id: 'space_performance',
    categoryId: 'performance',
    title: 'Performance Setup',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    icon: '🎸',
    description: 'Stage lighting, multi-cam 4K setup, sound engineer support.',
  },
  {
    id: 'space_podcast',
    categoryId: 'podcast',
    title: 'Podcast Studio',
    duration: '6 Hours',
    price: 6999,
    originalPrice: 10000,
    icon: '🎙️',
    description: '4x Shure SM7B mics, Sony FX3 4K cameras, acoustic treatment.',
  },
  {
    id: 'space_coworking',
    categoryId: 'coworking',
    title: 'Coworking Desk',
    duration: '2 Hours',
    price: 999,
    originalPrice: 2000,
    icon: '💻',
    description: 'High-speed fiber WiFi, ergonomic desk, unlimited beverages.',
  },
  {
    id: 'space_meeting',
    categoryId: 'meeting',
    title: 'Meeting Room',
    duration: '2 Hours',
    price: 1499,
    originalPrice: 3000,
    icon: '📊',
    description: '4K Display, video conferencing, whiteboard, seating up to 8.',
  },
  {
    id: 'podcast_solo_single',
    categoryId: 'single',
    title: 'Podcast Shoot (Solo) - Single Camera',
    duration: '60 m',
    price: 5000,
    originalPrice: 7500,
    icon: '🎥',
    description: 'Solo recording session with single 4K camera and engineer.',
  },
  {
    id: 'podcast_multi_person',
    categoryId: 'multi',
    title: 'Multi-Person Podcast Shoot (3-4 People)',
    duration: '2 Hours',
    price: 7999,
    originalPrice: 11000,
    icon: '🎙️',
    description: 'Full multi-mic panel recording setup with engineer.',
  },
];

/* ── DP Road services ──────────────────────────────────── */
const DP_ROAD_CATEGORIES = [
  { id: 'ALL', label: 'ALL SPACES & SLOTS' },
  { id: 'event', label: 'Rental Slots (Main Stage & Hall)' },
  { id: 'terrace', label: 'Open Terrace' },
  { id: 'photo', label: 'Photo & Shoot Studio' },
];

const DP_ROAD_SERVICES = [
  {
    id: 'dp_morning_slot',
    categoryId: 'event',
    title: 'Morning / Day Slot',
    duration: '9:00 AM – 3:00 PM (6 Hours)',
    price: 18000,
    originalPrice: 20000,
    icon: '🌅',
    description: 'Applicable across all event, workshop & shoot formats on DP Road. Weekdays ₹18,000 / Weekends ₹20,000 (+ taxes). Includes 24×12ft stage, basic sound (2 speakers + 2 mics), 200 chairs, green room & ambient lights.',
  },
  {
    id: 'dp_evening_slot',
    categoryId: 'event',
    title: 'Evening Slot',
    duration: '4:00 PM – 10:00 PM (6 Hours)',
    price: 18000,
    originalPrice: 20000,
    icon: '🎭',
    description: 'Prime evening slot for performances, workshops & events. Concludes by 9:45 PM sound cutoff. Weekdays ₹18,000 / Weekends ₹20,000 (+ taxes).',
  },
  {
    id: 'dp_early_morning',
    categoryId: 'event',
    title: 'Early Morning Slot',
    duration: '5:00 AM – 8:00 AM (3 Hours)',
    price: 0,
    originalPrice: 0,
    icon: '🧘',
    description: 'Discounted Rate On Request — Wellness, Riyaz & Dawn Shoots. Contact management for availability & custom quote.',
  },
  {
    id: 'dp_terrace_venue',
    categoryId: 'terrace',
    title: 'Open Terrace Venue',
    duration: 'Full Day (Up to 80 guests)',
    price: 15000,
    originalPrice: 20000,
    icon: '🌃',
    description: 'Rooftop open-air venue for sundowner concerts, acoustic nights & intimate gatherings. Weekend rate: ₹18,000.',
  },
  {
    id: 'dp_photo_studio',
    categoryId: 'photo',
    title: 'Photography & Shoot Studio',
    duration: '4 Hours (Infinity Cyclorama)',
    price: 5000,
    originalPrice: 8000,
    icon: '📸',
    description: 'Cyclorama wall, Godox studio strobes, motorized paper backdrops & makeup vanity room.',
  },
];

export default function Reservations() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { activeStudio, changeStudio, studios } = useStudio();
  const { user, isAuthenticated } = useAuth();
  const { addItem } = useCart();

  // Wizard Step: 1 = Service, 2 = Date & Time, 3 = Basic Details, 4 = Summary
  const [step, setStep] = useState(1);

  // Selection states
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedService, setSelectedService] = useState(KOTHRUD_SERVICES[0]);
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('09:00 - 15:00');

  // Customer info state
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custNotes, setCustNotes] = useState('');

  // Admin blocked slots & existing bookings data
  const [adminBlockedSlots, setAdminBlockedSlots] = useState([]);
  const [existingBookings, setExistingBookings] = useState([]);

  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDates([tomorrow.toISOString().split('T')[0]]);

    // Fetch Admin Blocked Slots & Existing Bookings to enforce availability
    const fetchAvailabilityData = async () => {
      try {
        const resBlocked = await api.getBlockedSlots();
        if (resBlocked && resBlocked.blockedSlots) {
          setAdminBlockedSlots(resBlocked.blockedSlots);
        }
      } catch (e) {
        console.warn('Blocked slots fetch note:', e);
      }

      try {
        const resBookings = await api.adminGetAllBookings();
        if (resBookings && resBookings.bookings) {
          setExistingBookings(resBookings.bookings);
        }
      } catch (e) {
        console.warn('Bookings fetch note:', e);
      }
    };

    fetchAvailabilityData();
    const intervalId = setInterval(fetchAvailabilityData, 5000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (user) {
      if (user.name) setCustName(user.name);
      if (user.email) setCustEmail(user.email);
      if (user.phone) setCustPhone(user.phone);
    }
  }, [user]);

  // Adjust default slot time when service changes
  useEffect(() => {
    if (selectedService?.duration === '6 Hours') {
      setSelectedTimeSlot('09:00 - 15:00');
    } else if (selectedService?.duration === '2 Hours') {
      setSelectedTimeSlot('09:00 - 11:00');
    } else {
      setSelectedTimeSlot('09:00 - 10:00');
    }
  }, [selectedService]);

  // Reset service selection when studio changes
  useEffect(() => {
    setSelectedCategory('ALL');
    const services = activeStudio?.id === 'dp-road-pune' ? DP_ROAD_SERVICES : KOTHRUD_SERVICES;
    setSelectedService(services[0]);
  }, [activeStudio?.id]);

  const isClosedStudio = activeStudio?.isOpen === false;
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  const SERVICES = isDpRoad ? DP_ROAD_SERVICES : KOTHRUD_SERVICES;
  const CATEGORIES = isDpRoad ? DP_ROAD_CATEGORIES : KOTHRUD_CATEGORIES;

  const filteredServices = selectedCategory === 'ALL'
    ? SERVICES
    : SERVICES.filter((s) => s.categoryId === selectedCategory);

  // Compute admin blocked dates list for calendar
  const blockedDatesList = adminBlockedSlots.map((b) => b.date);

  const handleDateClick = (clickedDate) => {
    if (blockedDatesList.includes(clickedDate)) return; // Prevent selecting admin blocked dates
    setSelectedDates((prev) => {
      if (prev.includes(clickedDate)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== clickedDate);
      }
      return [...prev, clickedDate].sort();
    });
  };

  // Helper for available slots based on selected service duration & checking overlaps
  const getTimeSlotsForService = () => {
    let rawSlots = [];
    if (selectedService?.id === 'dp_morning_slot') {
      rawSlots = ['09:00 - 15:00'];
    } else if (selectedService?.id === 'dp_evening_slot') {
      rawSlots = ['16:00 - 22:00'];
    } else if (selectedService?.id === 'dp_early_morning') {
      rawSlots = ['05:00 - 08:00'];
    } else if (selectedService?.duration?.includes('6 Hours') || selectedService?.duration === '6 Hours') {
      rawSlots = ['09:00 - 15:00', '15:00 - 21:00', '09:00 - 21:00 (Full Day)'];
    } else if (selectedService?.duration?.includes('2 Hours') || selectedService?.duration === '2 Hours') {
      rawSlots = ['09:00 - 11:00', '11:00 - 13:00', '13:00 - 15:00', '15:00 - 17:00', '17:00 - 19:00', '19:00 - 21:00'];
    } else if (selectedService?.duration?.includes('4 Hours')) {
      rawSlots = ['09:00 - 13:00', '14:00 - 18:00', '18:00 - 22:00'];
    } else if (selectedService?.duration?.includes('Full Day')) {
      rawSlots = ['09:00 - 21:00 (Full Day)'];
    } else {
      rawSlots = ['09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'];
    }

    return rawSlots.map((slotStr) => {
      const slotClean = slotStr.replace(' (Full Day)', '');
      const [startH, endH] = slotClean.split(' - ');

      let isBooked = false;
      let isBlockedByAdmin = false;

      selectedDates.forEach((d) => {
        const slotStart = new Date(`${d}T${startH}:00`);
        const slotEnd = new Date(`${d}T${endH}:00`);

        // Check if admin blocked this slot
        adminBlockedSlots.forEach((block) => {
          if (block.date === d) {
            if (!block.spaceId || block.spaceId === 'all' || block.spaceId === selectedService.id) {
              const blockStart = new Date(`${d}T${block.startTime || '09:00'}:00`);
              const blockEnd = new Date(`${d}T${block.endTime || '23:00'}:00`);
              if (slotStart < blockEnd && slotEnd > blockStart) {
                isBlockedByAdmin = true;
              }
            }
          }
        });

        // Check if another customer already booked this space & slot
        existingBookings.forEach((b) => {
          if (b.is_cancelled || b.approval_status === 'Rejected') return;
          if (b.studio_id && activeStudio?.id && b.studio_id !== activeStudio.id) return;
          
          const bStart = new Date(b.start_time);
          const bEnd = new Date(b.end_time);

          if (slotStart < bEnd && slotEnd > bStart) {
            isBooked = true;
          }
        });
      });

      return {
        slotStr,
        isBooked,
        isBlockedByAdmin,
        isDisabled: isBooked || isBlockedByAdmin,
      };
    });
  };

  const totalPrice = selectedService ? selectedService.price * selectedDates.length : 0;
  const totalOriginalPrice = selectedService ? (selectedService.originalPrice || selectedService.price * 1.5) * selectedDates.length : 0;

  const handleGoToSummary = (e) => {
    if (e) e.preventDefault();
    setError('');

    if (!custName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!custEmail.trim() || !custEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!custPhone.trim() || custPhone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile phone number.');
      return;
    }

    setStep(4);
  };

  const handleConfirmReservation = async () => {
    if (!custName || !custEmail || !custPhone) {
      setError('Please fill in your contact details before confirming.');
      setStep(3);
      return;
    }

    setBooking(true);
    setError('');

    try {
      const itemsToBook = selectedDates.map((d) => {
        const slotClean = selectedTimeSlot.replace(' (Full Day)', '');
        const [startH, endH] = slotClean.split(' - ');
        return {
          spaceId: selectedService.id,
          spaceName: `${selectedService.title} (${selectedService.duration})`,
          startTime: `${d}T${startH}:00`,
          endTime: `${d}T${endH}:00`,
          bookingType: 'hourly',
          price: selectedService.price,
          studioId: activeStudio.id,
          studioName: activeStudio.name,
        };
      });

      itemsToBook.forEach((item) => addItem(item));

      const order = await api.createOrder({
        studioId: activeStudio.id,
        items: itemsToBook,
        name: custName,
        email: custEmail,
        phone: custPhone,
      });

      openRazorpay(order, {
        name: 'The Platform Studio',
        description: `${selectedService.title} x ${selectedDates.length} Date(s)`,
        onSuccess: async (response) => {
          try {
            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            navigate('/bookings');
          } catch {
            navigate('/bookings');
          }
        },
        onFailure: () => setError('Payment process was cancelled.'),
      });
    } catch (err) {
      setError(err.message || 'Error processing reservation.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="reservations-wrapper">
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>STUDIO RESERVATIONS</span>
        <h1 className="display" style={{ margin: '0.25rem 0', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}>Reserve Studio Space &amp; Slots</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem', margin: 0 }}>
          Select your studio package, preferred date(s) &amp; time slot, and confirm your reservation instantly.
        </p>
      </div>

      {/* DP Road pricing & venue guidelines info banner */}
      {isDpRoad && activeStudio?.pricing && !isClosedStudio && (
        <div style={{ backgroundColor: '#181316', border: '1px solid #362228', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1.5rem', color: '#ffffff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.1rem' }}>🎭</span>
            <strong style={{ color: '#ef4437', fontSize: '0.92rem' }}>DP Road Open-Air Cultural &amp; Event Venue:</strong>
            <span style={{ color: '#f59e0b', fontSize: '0.88rem', fontWeight: 700 }}>{activeStudio.pricing.label}</span>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <span>👥 <strong>Capacity:</strong> 230 Seated · 300 Standing</span>
            <span>🎪 <strong>Stage:</strong> 24×12ft (2 side steps)</span>
            <span>⏰ <strong>Sound Curfew:</strong> Strict 9:45 PM cutoff</span>
            <span>💳 <strong>Policy:</strong> 50% Date Lock · Zero Refund</span>
          </div>
        </div>
      )}

      {isClosedStudio && (
        <div style={{ backgroundColor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', boxShadow: '0 4px 12px rgba(225,29,72,0.08)' }}>
          <div>
            <h3 style={{ margin: 0, color: '#991b1b', fontSize: '1.05rem', fontWeight: 800 }}>
              🚫 Studio Not Available ({activeStudio?.name?.replace('The Platform — ', '')})
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', color: '#9f1239', fontSize: '0.85rem' }}>
              This studio is currently not accepting bookings.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => changeStudio('kothrud-pune')}
            style={{ padding: '0.6rem 1.25rem', fontWeight: 700, fontSize: '0.9rem' }}
          >
            📍 Switch to Kothrud Studio &rarr;
          </button>
        </div>
      )}

      <div className="reservations-layout">
        {/* Step Navigation Sidebar / Mobile Pill Bar */}
        <div className="reservations-sidebar">
          {[
            { num: 1, title: 'Service', icon: '🎛️' },
            { num: 2, title: 'Date & Time', icon: '📅' },
            { num: 3, title: 'Basic Details', icon: '📋' },
            { num: 4, title: 'Summary', icon: '☑️' },
          ].map((item) => {
            const isActive = step === item.num;
            return (
              <button
                key={item.num}
                type="button"
                className="reservations-step-btn"
                onClick={() => { setError(''); setStep(item.num); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  backgroundColor: isActive ? '#f0f9ff' : 'transparent',
                  border: isActive ? '1px solid #0284c7' : '1px solid transparent',
                  color: isActive ? '#0284c7' : '#475569',
                  fontWeight: isActive ? 700 : 500,
                  textAlign: 'left',
                  cursor: 'pointer',
                  marginBottom: '0.4rem',
                  fontSize: '0.9rem',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  className="reservations-step-icon"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    backgroundColor: isActive ? '#0284c7' : '#f1f5f9',
                    color: isActive ? '#ffffff' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.95rem',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Box */}
        <div className="reservations-content-card">
          
          {/* STEP 1: SERVICE SELECTION */}
          {step === 1 && (
            <div>
              <h3 style={{ marginTop: 0, fontSize: '1.15rem', color: '#0f172a', marginBottom: '0.85rem' }}>Select Category</h3>
              
              {/* Category Filter Chips */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      style={{
                        padding: '0.45rem 0.85rem',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #0284c7' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#ffffff' : '#f8fafc',
                        color: isSelected ? '#0284c7' : '#475569',
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      {cat.label} {isSelected && '✓'}
                    </button>
                  );
                })}
              </div>

              <h3 style={{ fontSize: '1.15rem', color: '#0f172a', marginBottom: '0.85rem' }}>Select Space &amp; Package</h3>

              {/* Service Cards Grid */}
              <div className="services-cards-grid">
                {filteredServices.map((srv) => {
                  const isSelected = selectedService?.id === srv.id;
                  return (
                    <div
                      key={srv.id}
                      onClick={() => setSelectedService(srv)}
                      className="service-card"
                      style={{
                        padding: '1.25rem',
                        borderRadius: '14px',
                        border: isSelected ? '2px solid #0284c7' : '1px solid #e2e8f0',
                        backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        gap: '0.85rem',
                        alignItems: 'flex-start',
                        position: 'relative',
                        boxShadow: isSelected ? '0 4px 12px rgba(2,132,199,0.15)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          backgroundColor: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.35rem',
                          flexShrink: 0,
                        }}
                      >
                        {srv.icon}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.98rem', color: '#0f172a', fontWeight: 700 }}>
                            {srv.title}
                          </h4>
                          {isSelected && <span style={{ color: '#0284c7', fontWeight: 800 }}>✓</span>}
                        </div>
                        <p style={{ margin: '0 0 0.65rem 0', fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>{srv.description}</p>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.82rem' }}>
                          <span style={{ color: '#475569', fontWeight: 600 }}>⏱️ {srv.duration}</span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            {srv.price === 0 ? (
                              <span style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.2rem 0.55rem', borderRadius: '6px', fontWeight: 800, fontSize: '0.82rem' }}>
                                Quote On Request
                              </span>
                            ) : (
                              <>
                                {srv.originalPrice && (
                                  <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.78rem' }}>
                                    {formatPrice(srv.originalPrice)}
                                  </span>
                                )}
                                <span style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.2rem 0.55rem', borderRadius: '6px', fontWeight: 800, fontSize: '0.82rem' }}>
                                  {formatPrice(srv.price)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="step-actions-footer">
                <span />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStep(2)}
                  style={{ padding: '0.75rem 2rem', fontWeight: 700 }}
                >
                  Next: Date &amp; Time &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DATE & TIME SELECTION */}
          {step === 2 && (
            <div>
              <div style={{ backgroundColor: '#f0f9ff', padding: '0.85rem 1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid #bae6fd', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>SELECTED SERVICE</span>
                  <h4 style={{ margin: '0.15rem 0 0 0', color: '#0f172a', fontSize: '0.95rem' }}>{selectedService?.title} ({selectedService?.duration})</h4>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.8rem', marginRight: '0.4rem' }}>{formatPrice(selectedService?.originalPrice)}</span>
                  <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0284c7' }}>{formatPrice(selectedService?.price)}</span>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: '#0f172a' }}>Select Booking Date(s)</h3>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                  Tap any date to select. You can also select <strong>multiple dates</strong> for bulk days.
                </p>
              </div>

              {/* Small Concise Calendar */}
              <BookingCalendar selectedDates={selectedDates} onDateChange={handleDateClick} blockedDates={blockedDatesList} />

              <div style={{ margin: '0.75rem 0 1.25rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.4rem' }}>
                  Selected Dates ({selectedDates.length}):
                </span>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {selectedDates.map((d) => (
                    <span
                      key={d}
                      style={{
                        backgroundColor: '#0284c7',
                        color: '#ffffff',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '14px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      📅 {d}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dynamic Time Slot List matching service duration & disabling booked/blocked slots */}
              <h3 style={{ fontSize: '1.05rem', color: '#0f172a', marginTop: '1.25rem', marginBottom: '0.65rem' }}>
                Select Time Slot ({selectedService?.duration} session)
              </h3>
              <div className="time-slots-grid">
                {getTimeSlotsForService().map(({ slotStr, isBooked, isBlockedByAdmin, isDisabled }) => {
                  const isSelected = selectedTimeSlot === slotStr;
                  return (
                    <button
                      key={slotStr}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => !isDisabled && setSelectedTimeSlot(slotStr)}
                      className="time-slot-btn"
                      style={{
                        padding: '0.75rem 0.5rem',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #0284c7' : isDisabled ? '1px solid #e2e8f0' : '1px solid #cbd5e1',
                        backgroundColor: isDisabled ? '#f8fafc' : isSelected ? '#f0f9ff' : '#ffffff',
                        color: isDisabled ? '#94a3b8' : isSelected ? '#0284c7' : '#475569',
                        fontWeight: isSelected ? 700 : 500,
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        fontSize: '0.82rem',
                        opacity: isDisabled ? 0.6 : 1,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isDisabled ? (isBlockedByAdmin ? `🚫 Blocked (${slotStr})` : `❌ Booked (${slotStr})`) : `🕒 ${slotStr}`}
                    </button>
                  );
                })}
              </div>

              <div className="step-actions-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>&larr; Back to Services</button>
                <button type="button" className="btn btn-primary" onClick={() => setStep(3)} style={{ padding: '0.75rem 2rem', fontWeight: 700 }}>Next: Basic Details &rarr;</button>
              </div>

              {/* Booked Slots Schedule Component (User Side: Candidate Names Hidden) */}
              <div style={{ marginTop: '2rem' }}>
                <BookedSlotsSchedule
                  isAdmin={false}
                  initialStudioId={activeStudio?.id || 'all'}
                  compact={true}
                  title="Already Booked Slots Schedule (Date & Timing)"
                />
              </div>
            </div>
          )}

          {/* STEP 3: BASIC DETAILS */}
          {step === 3 && (
            <div>
              <h3 style={{ marginTop: 0, fontSize: '1.15rem', color: '#0f172a', marginBottom: '0.85rem' }}>Basic Contact Details</h3>

              {error && (
                <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecdd3', color: '#b91c1c', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600 }}>
                  ⚠️ {error}
                </div>
              )}

              <div className="form-group">
                <label style={{ fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontSize: '0.88rem' }}>Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Aarav Deshmukh"
                  value={custName}
                  onChange={(e) => { setCustName(e.target.value); setError(''); }}
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontSize: '0.88rem' }}>Email Address *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={custEmail}
                  onChange={(e) => { setCustEmail(e.target.value); setError(''); }}
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontSize: '0.88rem' }}>Phone Number *</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="10-digit mobile number"
                  value={custPhone}
                  onChange={(e) => { setCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setError(''); }}
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontSize: '0.88rem' }}>Select Studio Location</label>
                <select
                  className="form-input"
                  value={activeStudio.id}
                  onChange={(e) => changeStudio(e.target.value)}
                >
                  {studios.map((s) => (
                    <option key={s.id} value={s.id}>📍 {s.city} — {s.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem', fontSize: '0.88rem' }}>Special Equipment / Notes (Optional)</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="e.g. Extra mic requirement, video lighting preference..."
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                />
              </div>

              <div className="step-actions-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>&larr; Back to Date &amp; Time</button>
                <button type="button" className="btn btn-primary" onClick={handleGoToSummary} style={{ padding: '0.75rem 2rem', fontWeight: 700 }}>
                  Next: Summary &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY & PAYMENT */}
          {step === 4 && (
            <div>
              <h3 style={{ marginTop: 0, fontSize: '1.2rem', color: '#0f172a', marginBottom: '1rem', fontWeight: 800 }}>Reservation Summary</h3>

              <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #cbd5e1', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                  <span style={{ color: '#64748b' }}>Studio Location:</span>
                  <strong style={{ color: '#0f172a' }}>📍 {activeStudio.name} ({activeStudio.city})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                  <span style={{ color: '#64748b' }}>Selected Service:</span>
                  <strong style={{ color: '#0284c7' }}>{selectedService?.title} ({selectedService?.duration})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                  <span style={{ color: '#64748b' }}>Reserved Dates ({selectedDates.length}):</span>
                  <strong style={{ color: '#0f172a' }}>📅 {selectedDates.join(', ')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                  <span style={{ color: '#64748b' }}>Time Slot:</span>
                  <strong style={{ color: '#0f172a' }}>🕒 {selectedTimeSlot}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                  <span style={{ color: '#64748b' }}>Client Details:</span>
                  <strong style={{ color: '#0f172a' }}>👤 {custName} ({custPhone}) — {custEmail}</strong>
                </div>
                {custNotes && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                    <span style={{ color: '#64748b' }}>Notes:</span>
                    <strong style={{ color: '#475569' }}>{custNotes}</strong>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid #cbd5e1' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.98rem', color: '#0f172a' }}>Updated Total Amount:</span>
                  <span style={{ fontSize: 'clamp(1.4rem, 4vw, 1.8rem)', fontWeight: 800, color: 'var(--primary, #ef4437)' }}>
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                {totalOriginalPrice > totalPrice && (
                  <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.82rem', color: '#16a34a', textAlign: 'right', fontWeight: 700 }}>
                    🎉 Total Savings: {formatPrice(totalOriginalPrice - totalPrice)}
                  </p>
                )}
              </div>

              {error && (
                <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecdd3', color: '#b91c1c', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600 }}>
                  ⚠️ {error}
                </div>
              )}

              <div className="step-actions-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(3)}>&larr; Back to Details</button>
                <button
                  type="button"
                  className="btn btn-primary summary-pay-btn"
                  onClick={handleConfirmReservation}
                  disabled={booking}
                >
                  💳 {booking ? 'Processing Order...' : `PAY & CONFIRM RESERVATION — ${formatPrice(totalPrice)}`}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Comprehensive Studio Booked Slots Schedule Section (User Side: Privacy-Preserved) */}
      <div style={{ marginTop: '3.5rem' }}>
        <BookedSlotsSchedule
          isAdmin={false}
          initialStudioId={activeStudio?.id || 'all'}
          title="Studio Booked Slots & Availability Calendar"
        />
      </div>
    </div>
  );
}
