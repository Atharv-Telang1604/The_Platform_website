import { useEffect } from 'react';

export default function Terms() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <section className="section legal-page" style={{ maxWidth: '850px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>THE PLATFORM KOTHRUD</span>
        <h1 className="display" style={{ margin: '0.25rem 0' }}>Terms &amp; Conditions</h1>
        <p style={{ color: 'var(--gray-500)', margin: 0 }}>Please review our studio rental guidelines and policies prior to booking.</p>
      </div>

      <div className="legal-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', fontSize: '1rem', lineHeight: 1.6 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            1. Booking Timing
          </h2>
          <p style={{ margin: 0 }}>
            Studio rental begins strictly from the client’s confirmed booking time, not from the actual arrival time or when setup/shoot starts.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            2. Overtime &amp; Grace Period
          </h2>
          <p style={{ margin: 0 }}>
            A maximum grace period of 30 minutes is allowed for pack-up. Crossing 30 minutes will automatically incur a full additional hour's charge.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            3. Cleanliness &amp; Waste
          </h2>
          <p style={{ margin: 0 }}>
            It is of utmost importance that you do not litter the studio. Clients are responsible for ensuring all mess and food items are meticulously cleaned up and taken away when leaving.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            4. Capacity Limit
          </h2>
          <p style={{ margin: 0 }}>
            A maximum of 15 to 20 people (including artists, crew, and guests) are permitted in the studio at any given time during the booking.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            5. Damages &amp; Liability
          </h2>
          <p style={{ margin: 0 }}>
            The booking client holds complete financial responsibility for any damage caused to studio equipment, furniture, walls, or property during the session, regardless of who caused it.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            6. Slot Adherence
          </h2>
          <p style={{ margin: 0 }}>
            If a succeeding client has reserved the space, you are obliged to pack up and vacate the studio promptly at the end of your decided time slot.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            7. Prohibited Items
          </h2>
          <p style={{ margin: 0 }}>
            The use of paint, flour, glitter, confetti, open flames, or any unauthorized liquids/powders is strictly prohibited inside the studio premises.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            8. Parking Notice
          </h2>
          <p style={{ margin: 0 }}>
            No dedicated parking space is available within the building for 4 wheelers. 6-8 two wheelers can be parked in the dedicated parking space of the building. Vehicles can be parked outside along the street (no-towing zone).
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
