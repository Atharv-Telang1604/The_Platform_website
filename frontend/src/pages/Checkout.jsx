import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice, formatDate, formatTime, openRazorpay } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStudio } from '../context/StudioContext';

export default function Checkout() {
  const { items, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { activeStudio } = useStudio();
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const total = items.reduce((sum, i) => sum + i.price, 0);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (items.length === 0) return;

    setBooking(true);
    setError('');
    try {
      const order = await api.createOrder({
        studioId: activeStudio.id,
        items: items.map((i) => ({
          spaceId: i.spaceId,
          startTime: i.startTime,
          endTime: i.endTime,
          bookingType: i.bookingType,
          studioId: activeStudio.id,
        })),
      });

      openRazorpay(order, {
        description: `${items.length} space booking(s) at ${activeStudio.name}`,
        onSuccess: async (response) => {
          try {
            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch {
            /* Webhook / server sync handles completion */
          }
          clearCart();
          navigate('/bookings');
        },
        onFailure: () => setError('Payment process was cancelled.'),
      });
    } catch (err) {
      setError(err.message || 'Error processing booking payment');
    } finally {
      setBooking(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>STUDIO RESERVATION</span>
        <h1 className="display">Confirm Booking &amp; Checkout</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.95rem' }}>
          Selected Location: <strong style={{ color: 'var(--primary)' }}>📍 {activeStudio.name} ({activeStudio.city})</strong>
        </p>
      </div>

      <section className="section" style={{ paddingTop: 0, maxWidth: '750px', margin: '0 auto' }}>
        {items.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <h3>Your booking cart is empty</h3>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Select a studio space and duration slot to reserve.</p>
            <Link to="/spaces" className="btn btn-primary">Browse Spaces</Link>
          </div>
        ) : (
          <>
            <div className="bookings-list">
              {items.map((item) => (
                <div key={item.cartId} className="booking-item" style={{ background: '#fff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="booking-info">
                    <h4 style={{ margin: '0 0 0.25rem 0' }}>{item.spaceName}</h4>
                    <p className="booking-meta" style={{ margin: '0 0 0.25rem 0', color: '#64748b', fontSize: '0.85rem' }}>
                      📍 {activeStudio.name} · {formatDate(item.startTime)} ({formatTime(item.startTime)} — {formatTime(item.endTime)})
                    </p>
                    <p className="booking-meta" style={{ margin: 0, fontWeight: 700, color: 'var(--primary)' }}>
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <button type="button" className="btn btn-ghost" onClick={() => removeItem(item.cartId)}>Remove</button>
                </div>
              ))}
            </div>

            <div className="booking-summary" style={{ marginTop: '1.5rem', background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Total Investment:</span>
                <div className="total" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(total)}</div>
              </div>
              <p className="payment-methods" style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                🔒 Secure Instant Payment via Razorpay (UPI, Credit/Debit Cards, Net Banking, Wallets)
              </p>
            </div>

            {error && <p className="form-error" style={{ marginTop: '1rem' }}>{error}</p>}

            {/* Prominent Payment Button */}
            <div style={{ marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 12px rgba(239, 68, 55, 0.3)',
                  cursor: 'pointer',
                }}
                disabled={booking}
                onClick={handleCheckout}
              >
                💳 {booking ? 'Processing Order...' : `PAY NOW — ${formatPrice(total)}`}
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}
