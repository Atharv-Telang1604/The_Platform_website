import { useEffect } from 'react';

export default function Refund() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <section className="section legal-page" style={{ maxWidth: '850px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>THE PLATFORM KOTHRUD</span>
        <h1 className="display" style={{ margin: '0.25rem 0' }}>Refund &amp; Cancellation Policy</h1>
        <p style={{ color: 'var(--gray-500)', margin: 0 }}>Terms governing advance payments, rescheduling, and cancellations.</p>
      </div>

      <div className="legal-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', fontSize: '1rem', lineHeight: 1.6 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            1. Advance Payments
          </h2>
          <p style={{ margin: 0 }}>
            All advance payments or booking fees paid to secure a time slot are strictly non-refundable.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            2. Rescheduling
          </h2>
          <p style={{ margin: 0 }}>
            Slot rescheduling requests must be communicated at least 48 hours prior to the booked time. Rescheduling is subject to slot availability and studio approval.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            3. Late Cancellations
          </h2>
          <p style={{ margin: 0 }}>
            Cancellations or reschedule requests made within 24 hours of the scheduled booking will result in full forfeiture of the booking amount.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            4. No-Show Policy
          </h2>
          <p style={{ margin: 0 }}>
            If you fail to show up for your reserved time slot without prior notice, the booking will be considered cancelled with zero refund or carry-forward option.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            5. Studio Cancellation
          </h2>
          <p style={{ margin: 0 }}>
            In the rare event that The Platform Kothrud must cancel your booking due to unforeseen operational failures or emergencies, you will receive either a 100% full refund or priority rescheduling.
          </p>
        </div>
      </div>

      <div style={{ marginTop: '3rem', padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
        <p style={{ fontWeight: 700, color: 'var(--primary)', margin: '0 0 0.4rem 0' }}>YOUR COOPERATION IS HIGHLY APPRECIATED.</p>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem', margin: '0 0 0.4rem 0' }}>WE APOLOGIZE FOR ANY INCONVENIENCE CAUSED IF ANY.</p>
        <p style={{ fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '0.5px' }}>STAY SAFE AND HAPPY CREATING! ✨</p>
      </div>
    </section>
  );
}
