import { useState, useEffect, useMemo } from 'react';
import { api, formatPrice } from '../api/client';
import { STUDIOS } from '../context/StudioContext';

export default function BookedSlotsSchedule({
  isAdmin = false,
  initialStudioId = 'all',
  initialSpaceId = 'all',
  initialDate = '',
  title = '',
  showFilters = true,
  compact = false,
  externalBookings = null,
}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studioFilter, setStudioFilter] = useState(initialStudioId);
  const [spaceFilter, setSpaceFilter] = useState(initialSpaceId);
  const [dateFilter, setDateFilter] = useState(initialDate);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      setError('');

      if (isAdmin) {
        // Admin View: Fetch full booking details including candidate name, email, phone
        const res = await api.adminGetAllBookings(
          studioFilter !== 'all' ? studioFilter : undefined
        );
        if (res && res.bookings) {
          setBookings(res.bookings);
        } else {
          setBookings([]);
        }
      } else {
        // User / Public View: Fetch booked slots schedule WITHOUT candidate names
        const res = await api.getBookedSlotsSchedule({
          studioId: studioFilter !== 'all' ? studioFilter : undefined,
          spaceId: spaceFilter !== 'all' ? spaceFilter : undefined,
          date: dateFilter || undefined,
        });
        if (res && res.bookedSlots) {
          setBookings(res.bookedSlots);
        } else {
          setBookings([]);
        }
      }
    } catch (err) {
      console.warn('Error fetching booked slots schedule:', err);
      setError('Could not load current booked slots. Displaying offline records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalBookings && Array.isArray(externalBookings)) {
      setBookings(externalBookings);
      setLoading(false);
    } else {
      fetchSchedule();
      const interval = setInterval(fetchSchedule, 10000);
      return () => clearInterval(interval);
    }
  }, [isAdmin, studioFilter, spaceFilter, dateFilter, externalBookings]);

  // Format Helper: Date
  const formatSlotDate = (dateStr) => {
    if (!dateStr) return 'Scheduled Date';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Format Helper: Time range
  const formatSlotTimeRange = (startStr, endStr) => {
    if (!startStr) return 'All Day';
    try {
      const start = new Date(startStr);
      const end = endStr ? new Date(endStr) : null;

      const formatT = (date) =>
        date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

      if (end && !isNaN(end.getTime()) && !isNaN(start.getTime())) {
        return `${formatT(start)} – ${formatT(end)}`;
      }
      return `${formatT(start)}`;
    } catch {
      return `${startStr} – ${endStr || ''}`;
    }
  };

  // Calculate Relative Day Tag
  const getRelativeDayTag = (dateStr) => {
    if (!dateStr) return null;
    try {
      const targetDate = new Date(dateStr).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

      if (targetDate === today) return { label: 'Today', color: '#ef4444', bg: '#fee2e2' };
      if (targetDate === tomorrow) return { label: 'Tomorrow', color: '#f59e0b', bg: '#fef3c7' };
      return null;
    } catch {
      return null;
    }
  };

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (!b) return false;

      // Studio filter
      if (studioFilter !== 'all' && b.studio_id && b.studio_id !== studioFilter) {
        return false;
      }

      // Space filter
      if (spaceFilter !== 'all' && b.space_id && b.space_id !== spaceFilter) {
        return false;
      }

      // Specific Date filter
      if (dateFilter) {
        const bDate = b.start_time ? new Date(b.start_time).toISOString().split('T')[0] : '';
        if (bDate && bDate !== dateFilter) return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const spaceName = (b.space_name || '').toLowerCase();
        const studioName = (b.studio_name || '').toLowerCase();
        const dateStr = (b.start_time || '').toLowerCase();
        const candidateInfo = isAdmin
          ? `${b.user_name || ''} ${b.user_email || ''} ${b.user_phone || ''}`.toLowerCase()
          : '';

        const match =
          spaceName.includes(term) ||
          studioName.includes(term) ||
          dateStr.includes(term) ||
          candidateInfo.includes(term);

        if (!match) return false;
      }

      return true;
    });
  }, [bookings, studioFilter, spaceFilter, dateFilter, searchTerm, isAdmin]);

  return (
    <div
      className="booked-slots-component"
      style={{
        backgroundColor: isAdmin ? '#ffffff' : '#0f172a',
        color: isAdmin ? '#0f172a' : '#f8fafc',
        borderRadius: '16px',
        border: isAdmin ? '1px solid #e2e8f0' : '1px solid #1e293b',
        padding: compact ? '1rem' : '1.5rem',
        boxShadow: isAdmin ? '0 4px 12px rgba(0,0,0,0.05)' : '0 10px 25px rgba(0,0,0,0.3)',
      }}
    >
      {/* Component Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderBottom: isAdmin ? '1px solid #e2e8f0' : '1px solid #1e293b',
          paddingBottom: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1.3rem' }}>📅</span>
            <h3
              style={{
                margin: 0,
                fontSize: compact ? '1.1rem' : '1.3rem',
                fontWeight: 800,
                color: isAdmin ? '#0f172a' : '#ffffff',
              }}
            >
              {title || (isAdmin ? 'Booked Studio Slots & Client Schedule' : 'Booked Studio Slots & Timing Schedule')}
            </h3>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.6rem',
                borderRadius: '12px',
                backgroundColor: isAdmin ? '#e0f2fe' : '#ef4444',
                color: isAdmin ? '#0369a1' : '#ffffff',
              }}
            >
              {isAdmin ? 'ADMIN VIEW' : 'LIVE CALENDAR'}
            </span>
          </div>
          <p
            style={{
              margin: '0.3rem 0 0 0',
              fontSize: '0.85rem',
              color: isAdmin ? '#64748b' : '#94a3b8',
            }}
          >
            {isAdmin
              ? 'Complete schedule of reserved dates & timings with booked candidate information and payment details.'
              : 'Detailed schedule of currently booked studio slots. Candidate names are kept private.'}
          </p>
        </div>

        {/* View Switcher & Live Refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              backgroundColor: isAdmin ? '#f1f5f9' : '#1e293b',
              borderRadius: '8px',
              padding: '2px',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'cards' ? (isAdmin ? '#0284c7' : '#ef4444') : 'transparent',
                color: viewMode === 'cards' ? '#ffffff' : (isAdmin ? '#64748b' : '#94a3b8'),
              }}
            >
              🗂️ Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'table' ? (isAdmin ? '#0284c7' : '#ef4444') : 'transparent',
                color: viewMode === 'table' ? '#ffffff' : (isAdmin ? '#64748b' : '#94a3b8'),
              }}
            >
              📋 Table
            </button>
          </div>

          <button
            type="button"
            onClick={fetchSchedule}
            title="Refresh schedule"
            style={{
              backgroundColor: isAdmin ? '#f8fafc' : '#1e293b',
              color: isAdmin ? '#0f172a' : '#f8fafc',
              border: isAdmin ? '1px solid #cbd5e1' : '1px solid #334155',
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      {showFilters && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            backgroundColor: isAdmin ? '#f8fafc' : '#131d31',
            padding: '1rem',
            borderRadius: '12px',
            border: isAdmin ? '1px solid #e2e8f0' : '1px solid #1e293b',
          }}
        >
          {/* Studio Filter */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: 700,
                marginBottom: '0.3rem',
                color: isAdmin ? '#475569' : '#94a3b8',
                textTransform: 'uppercase',
              }}
            >
              📍 Studio Location
            </label>
            <select
              value={studioFilter}
              onChange={(e) => setStudioFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: isAdmin ? '1px solid #cbd5e1' : '1px solid #334155',
                backgroundColor: isAdmin ? '#ffffff' : '#0f172a',
                color: isAdmin ? '#0f172a' : '#f8fafc',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            >
              <option value="all">All Studio Locations</option>
              {STUDIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.area})
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: 700,
                marginBottom: '0.3rem',
                color: isAdmin ? '#475569' : '#94a3b8',
                textTransform: 'uppercase',
              }}
            >
              📅 Filter by Specific Date
            </label>
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: isAdmin ? '1px solid #cbd5e1' : '1px solid #334155',
                  backgroundColor: isAdmin ? '#ffffff' : '#0f172a',
                  color: isAdmin ? '#0f172a' : '#f8fafc',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  title="Clear date filter"
                  style={{
                    backgroundColor: isAdmin ? '#e2e8f0' : '#334155',
                    border: 'none',
                    color: isAdmin ? '#475569' : '#cbd5e1',
                    borderRadius: '8px',
                    padding: '0 0.6rem',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Search Term */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: 700,
                marginBottom: '0.3rem',
                color: isAdmin ? '#475569' : '#94a3b8',
                textTransform: 'uppercase',
              }}
            >
              🔍 Search Slots
            </label>
            <input
              type="text"
              placeholder={isAdmin ? 'Search space, date, or client...' : 'Search studio space, date, timing...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: isAdmin ? '1px solid #cbd5e1' : '1px solid #334155',
                backgroundColor: isAdmin ? '#ffffff' : '#0f172a',
                color: isAdmin ? '#0f172a' : '#f8fafc',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
          </div>
        </div>
      )}

      {/* Metrics Badge Banner */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: '1.25rem',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          backgroundColor: isAdmin ? '#f1f5f9' : 'rgba(255, 255, 255, 0.04)',
          border: isAdmin ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.06)',
          fontSize: '0.85rem',
        }}
      >
        <div>
          <span style={{ color: isAdmin ? '#64748b' : '#94a3b8' }}>Total Reserved Slots: </span>
          <strong style={{ color: isAdmin ? '#0284c7' : '#ef4444', fontSize: '0.95rem' }}>
            {filteredBookings.length}
          </strong>
        </div>
        <div style={{ width: '1px', height: '16px', backgroundColor: isAdmin ? '#cbd5e1' : '#334155' }} />
        <div>
          <span style={{ color: isAdmin ? '#64748b' : '#94a3b8' }}>Privacy Mode: </span>
          <strong style={{ color: isAdmin ? '#16a34a' : '#38bdf8' }}>
            {isAdmin ? 'Admin View (Candidate Names Visible)' : 'User View (Candidate Names Hidden)'}
          </strong>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && bookings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: isAdmin ? '#64748b' : '#94a3b8' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
          <p style={{ margin: 0, fontWeight: 600 }}>Loading booked slots schedule...</p>
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: '#fff1f2',
            border: '1px solid #fecdd3',
            color: '#be123c',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            marginBottom: '1rem',
            fontSize: '0.85rem',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredBookings.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '3rem 1.5rem',
            backgroundColor: isAdmin ? '#f8fafc' : 'rgba(255,255,255,0.02)',
            borderRadius: '12px',
            border: isAdmin ? '1px dashed #cbd5e1' : '1px dashed #334155',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🎉</div>
          <h4 style={{ margin: '0 0 0.3rem 0', color: isAdmin ? '#0f172a' : '#ffffff', fontSize: '1.1rem' }}>
            No Booked Slots Found
          </h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: isAdmin ? '#64748b' : '#94a3b8' }}>
            {dateFilter
              ? `There are no slots booked for ${formatSlotDate(dateFilter)}. All slots are open!`
              : 'All slots are currently open for booking across selected locations.'}
          </p>
        </div>
      )}

      {/* CARDS VIEW */}
      {viewMode === 'cards' && filteredBookings.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1rem',
          }}
        >
          {filteredBookings.map((slot) => {
            const relTag = getRelativeDayTag(slot.start_time);
            return (
              <div
                key={slot.id}
                style={{
                  backgroundColor: isAdmin ? '#ffffff' : '#1e293b',
                  borderRadius: '12px',
                  border: isAdmin ? '1px solid #e2e8f0' : '1px solid #334155',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  transition: 'all 0.2s ease',
                  boxShadow: isAdmin ? '0 1px 3px rgba(0,0,0,0.05)' : '0 4px 12px rgba(0,0,0,0.2)',
                  borderLeft: isAdmin ? '4px solid #0284c7' : '4px solid #ef4444',
                }}
              >
                <div>
                  {/* Card Header: Date & Status Badge */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '0.95rem',
                          fontWeight: 800,
                          color: isAdmin ? '#0f172a' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}
                      >
                        <span>📅</span>
                        <span>{formatSlotDate(slot.start_time)}</span>
                      </div>
                      {relTag && (
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '6px',
                            backgroundColor: relTag.bg,
                            color: relTag.color,
                            display: 'inline-block',
                            marginTop: '0.2rem',
                          }}
                        >
                          {relTag.label}
                        </span>
                      )}
                    </div>

                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '10px',
                        backgroundColor: '#fee2e2',
                        color: '#b91c1c',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      ● Booked
                    </span>
                  </div>

                  {/* Slot Timing */}
                  <div
                    style={{
                      backgroundColor: isAdmin ? '#f8fafc' : '#0f172a',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      marginBottom: '0.75rem',
                      border: isAdmin ? '1px solid #f1f5f9' : '1px solid #1e293b',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: isAdmin ? '#64748b' : '#94a3b8', fontWeight: 600 }}>
                      SLOT TIMING
                    </div>
                    <div
                      style={{
                        fontSize: '1rem',
                        fontWeight: 800,
                        color: isAdmin ? '#0284c7' : '#f87171',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        marginTop: '0.15rem',
                      }}
                    >
                      <span>🕒</span>
                      <span>{formatSlotTimeRange(slot.start_time, slot.end_time)}</span>
                    </div>
                    {slot.duration_hours && (
                      <div style={{ fontSize: '0.75rem', color: isAdmin ? '#94a3b8' : '#64748b', marginTop: '0.2rem' }}>
                        Session Length: {slot.duration_hours} Hours
                      </div>
                    )}
                  </div>

                  {/* Space & Studio Location Details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ color: isAdmin ? '#64748b' : '#94a3b8' }}>Room / Space:</span>
                      <strong style={{ color: isAdmin ? '#0f172a' : '#ffffff' }}>
                        {slot.space_name || 'Studio Space'}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ color: isAdmin ? '#64748b' : '#94a3b8' }}>Studio:</span>
                      <span style={{ color: isAdmin ? '#334155' : '#cbd5e1' }}>
                        📍 {slot.studio_name || (slot.studio_id === 'dp-road-pune' ? 'DP Road, Pune' : 'Kothrud, Pune')}
                      </span>
                    </div>
                  </div>

                  {/* CANDIDATE INFO SECTION: Strictly conditional on isAdmin */}
                  <div
                    style={{
                      marginTop: '0.75rem',
                      paddingTop: '0.75rem',
                      borderTop: isAdmin ? '1px solid #f1f5f9' : '1px solid #334155',
                    }}
                  >
                    {isAdmin ? (
                      /* ADMIN VIEW: Display Candidate / Person's Name & Contact Details */
                      <div
                        style={{
                          backgroundColor: '#f0f9ff',
                          border: '1px solid #bae6fd',
                          borderRadius: '8px',
                          padding: '0.65rem 0.85rem',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: '#0369a1',
                            textTransform: 'uppercase',
                            marginBottom: '0.25rem',
                          }}
                        >
                          👤 Booked Candidate Details
                        </div>
                        <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                          {slot.user_name || 'Registered Client'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.15rem' }}>
                          ✉️ {slot.user_email || 'Email on file'}
                        </div>
                        {slot.user_phone && (
                          <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.1rem' }}>
                            📞 {slot.user_phone}
                          </div>
                        )}
                        {slot.total_price && (
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#16a34a', marginTop: '0.3rem' }}>
                            Amount Paid: {formatPrice(slot.total_price)}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* USER VIEW: Candidate name is HIDDEN for privacy */
                      <div
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.03)',
                          borderRadius: '8px',
                          padding: '0.5rem 0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <span style={{ fontSize: '1rem' }}>🔒</span>
                        <div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8' }}>
                            Reserved Slot (Unavailable)
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            Booked by verified creator / studio client.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => api.downloadInvoice(slot.id)}
                      style={{
                        backgroundColor: '#0284c7',
                        color: '#ffffff',
                        border: 'none',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      📄 Download Invoice
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && filteredBookings.length > 0 && (
        <div
          style={{
            overflowX: 'auto',
            borderRadius: '12px',
            border: isAdmin ? '1px solid #e2e8f0' : '1px solid #334155',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.85rem',
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: isAdmin ? '#f8fafc' : '#1e293b',
                  borderBottom: isAdmin ? '1px solid #e2e8f0' : '1px solid #334155',
                  color: isAdmin ? '#475569' : '#94a3b8',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                <th style={{ padding: '0.75rem 1rem' }}>DATE</th>
                <th style={{ padding: '0.75rem 1rem' }}>TIMING &amp; DURATION</th>
                <th style={{ padding: '0.75rem 1rem' }}>SPACE &amp; STUDIO</th>
                {isAdmin ? (
                  <th style={{ padding: '0.75rem 1rem' }}>BOOKED CANDIDATE</th>
                ) : (
                  <th style={{ padding: '0.75rem 1rem' }}>SLOT STATUS</th>
                )}
                {isAdmin && <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>ACTION</th>}
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((slot) => {
                const relTag = getRelativeDayTag(slot.start_time);
                return (
                  <tr
                    key={slot.id}
                    style={{
                      borderBottom: isAdmin ? '1px solid #f1f5f9' : '1px solid #1e293b',
                      backgroundColor: isAdmin ? '#ffffff' : '#0f172a',
                    }}
                  >
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 700, color: isAdmin ? '#0f172a' : '#ffffff' }}>
                        📅 {formatSlotDate(slot.start_time)}
                      </div>
                      {relTag && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '0.1rem 0.4rem',
                            borderRadius: '4px',
                            backgroundColor: relTag.bg,
                            color: relTag.color,
                            display: 'inline-block',
                            marginTop: '0.2rem',
                          }}
                        >
                          {relTag.label}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 700, color: isAdmin ? '#0284c7' : '#f87171' }}>
                        🕒 {formatSlotTimeRange(slot.start_time, slot.end_time)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isAdmin ? '#94a3b8' : '#64748b' }}>
                        {slot.duration_hours ? `${slot.duration_hours} Hours` : 'Reserved Session'}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: isAdmin ? '#0f172a' : '#e2e8f0' }}>
                        {slot.space_name || 'Studio Space'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isAdmin ? '#64748b' : '#94a3b8' }}>
                        📍 {slot.studio_name || (slot.studio_id === 'dp-road-pune' ? 'DP Road' : 'Kothrud')}
                      </div>
                    </td>
                    {isAdmin ? (
                      /* ADMIN VIEW: Shows Candidate Name & Phone */
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>
                          👤 {slot.user_name || 'Registered Client'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {slot.user_email} {slot.user_phone ? `· ${slot.user_phone}` : ''}
                        </div>
                      </td>
                    ) : (
                      /* USER VIEW: Candidate Name Hidden */
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span
                          style={{
                            backgroundColor: '#fee2e2',
                            color: '#b91c1c',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                          }}
                        >
                          🔒 Reserved (Unavailable)
                        </span>
                      </td>
                    )}
                    {isAdmin && (
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => api.downloadInvoice(slot.id)}
                          style={{
                            backgroundColor: '#0284c7',
                            color: '#ffffff',
                            border: 'none',
                            padding: '0.3rem 0.65rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Invoice PDF
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
