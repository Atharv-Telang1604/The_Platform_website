import { useEffect } from 'react';

export default function Privacy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <section className="section legal-page" style={{ maxWidth: '850px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem' }}>
        <span className="overline" style={{ color: 'var(--primary)', fontWeight: 700 }}>THE PLATFORM KOTHRUD</span>
        <h1 className="display" style={{ margin: '0.25rem 0' }}>Privacy Policy</h1>
        <p style={{ color: 'var(--gray-500)', margin: 0 }}>How we collect, protect, and handle your data and privacy.</p>
      </div>

      <div className="legal-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', fontSize: '1rem', lineHeight: 1.6 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            1. Information Collection
          </h2>
          <p style={{ margin: 0 }}>
            Personal details (name, contact number, email, ID proof) collected during the booking process are strictly used for identification, invoicing, and slot coordination.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            2. Data Protection
          </h2>
          <p style={{ margin: 0 }}>
            We respect your privacy and do not sell, share, or rent your personal information to third parties for marketing purposes.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            3. CCTV Surveillance
          </h2>
          <p style={{ margin: 0 }}>
            For security and property safety, common studio areas and entry points are under 24/7 CCTV surveillance. Footage is kept confidential and only accessed in cases of security or damage disputes.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            4. Client Content Rights
          </h2>
          <p style={{ margin: 0 }}>
            The Platform Kothrud claims no ownership or rights over any artistic content, audio, or video produced by you in our space during your rental period.
          </p>
        </div>

        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', marginBottom: '0.4rem', fontWeight: 700 }}>
            5. Social Media &amp; Tagging
          </h2>
          <p style={{ margin: 0 }}>
            Any photos, reels, or stories captured at our studio and tagged with us on social media may be reposted on our official handles with due credits, unless explicitly requested otherwise.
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
