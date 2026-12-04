import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice, formatDate, formatTime } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('10:00');
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const loadBookings = () => {
    api.getMyBookings()
      .then((res) => setBookings(res.bookings || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { navigate('/login'); return; }
    loadBookings();
  }, [isAuthenticated, authLoading, navigate]);

  const statusClass = (b) => {
    if (b.isCancelled) return 'status-failed';
    if (b.paymentStatus === 'Paid') return 'status-paid';
    if (b.paymentStatus === 'Pending') return 'status-pending';
    return 'status-failed';
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    setActionId(id);
    try {
      await api.cancelBooking(id, 'Cancelled by user');
      loadBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleReschedule = async (id) => {
    if (!newDate) return;
    setActionId(id);
    try {
      await api.rescheduleBooking(id, {
        startTime: `${newDate}T${newStart}:00`,
        endTime: `${newDate}T${newEnd}:00`,
      });
      setRescheduleId(null);
      loadBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleInvoice = async (id) => {
    try {
      await api.downloadInvoice(id);
    } catch (err) {
      alert(err.message);
    }
  };

  if (authLoading || loading) {
    return <div className="loading-spinner" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  const active = bookings.filter((b) => !b.isCancelled);
  const past = bookings.filter((b) => b.isCancelled);

  return (
    <>
      <div className="page-header">
        <span className="overline">Your Account</span>
        <h1 className="display">My Bookings</h1>
      </div>

      <section className="section" style={{ paddingTop: 0, maxWidth: '960px' }}>
        {error ? (
          <div className="empty-state"><h3>Unable to load bookings</h3><p>{error}</p></div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <h3>No bookings yet</h3>
            <Link to="/spaces" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Browse Spaces</Link>
          </div>
        ) : (
          <>
            <h3 className="display" style={{ marginBottom: '1rem', fontSize: '1.3rem' }}>Active Bookings</h3>
            <div className="bookings-list">
              {active.map((b) => (
                <div key={b.id} className="booking-item booking-item-expanded">
                  <img className="booking-thumb" src={b.spaceImage || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=200'} alt={b.spaceName} />
                  <div className="booking-info">
                    <h4>{b.spaceName}</h4>
                    <p className="booking-meta">{formatDate(b.startTime)} · {formatTime(b.startTime)} — {formatTime(b.endTime)}</p>
                    <p className="booking-meta">{b.durationHours}h · {b.bookingType} · {formatPrice(b.totalPrice)}</p>
                    {rescheduleId === b.id && (
                      <div className="reschedule-form">
                        <input type="date" className="form-input" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                        <input type="time" className="form-input" value={newStart} onChange={(e) => setNewStart(e.target.value)} />
                        <input type="time" className="form-input" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} />
                        <button type="button" className="btn btn-primary" onClick={() => handleReschedule(b.id)} disabled={actionId === b.id}>Confirm</button>
                        <button type="button" className="btn btn-ghost" onClick={() => setRescheduleId(null)}>Cancel</button>
                      </div>
                    )}
                  </div>
                  <div className="booking-actions-col">
                    <span className={`status-badge ${statusClass(b)}`}>{b.isCancelled ? 'Cancelled' : b.paymentStatus}</span>
                    {b.paymentStatus === 'Paid' && !b.isCancelled && (
                      <div className="booking-btns">
                        <button type="button" className="btn btn-ghost" onClick={() => handleInvoice(b.id)}>Invoice</button>
                        <button type="button" className="btn btn-ghost" onClick={() => { setRescheduleId(b.id); setNewDate(b.startTime.split('T')[0]); }}>Reschedule</button>
                        <button type="button" className="btn btn-ghost" onClick={() => handleCancel(b.id)} disabled={actionId === b.id}>Cancel</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {past.length > 0 && (
              <>
                <h3 className="display" style={{ margin: '2rem 0 1rem', fontSize: '1.3rem' }}>Past / Cancelled</h3>
                <div className="bookings-list">
                  {past.map((b) => (
                    <div key={b.id} className="booking-item" style={{ opacity: 0.6 }}>
                      <div className="booking-info">
                        <h4>{b.spaceName}</h4>
                        <p className="booking-meta">{formatDate(b.startTime)} · {formatPrice(b.totalPrice)}</p>
                      </div>
                      <span className="status-badge status-failed">Cancelled</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
