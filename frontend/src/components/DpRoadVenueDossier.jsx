import { useStudio } from '../context/StudioContext';

export default function DpRoadVenueDossier() {
  const { activeStudio, changeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  // Only render this dossier on the DP Road studio page!
  if (!isDpRoad) {
    return null;
  }

  const inclusions = [
    { title: 'Main Performance Stage', desc: 'A 24 ft × 12 ft sturdy stage platform equipped with 2 side access steps.', icon: '🎭' },
    { title: 'Basic Audio Setup', desc: '2 basic speakers with 2 microphones included at no extra cost for announcements or light acoustic use.', icon: '🎙️' },
    { title: 'Standard Electrical Power', desc: 'Standard electrical power points to support basic lighting, audio, and general event requirements.', icon: '⚡' },
    { title: 'Audience Seating', desc: 'Up to 200 plastic armless chairs provided on-site for event seating.', icon: '🪑' },
    { title: 'Venue Ambient Lighting', desc: 'Full access to the existing warm ambient and decorative fairy lights installed across the venue.', icon: '💡' },
    { title: 'Housekeeping Services', desc: 'Pre-event preparation and post-event venue housekeeping & cleaning included in rent.', icon: '🧹' },
  ];

  const addOns = [
    { title: 'Generator / Power Backup', desc: 'Dedicated DG / generator backup for uninterrupted power during shows, shoots, and high-load setups.', badge: 'On Request' },
    { title: 'Custom Stage Lighting Rig', desc: 'Warm par cans, stage washes, spotlights, and custom atmospheric lighting tailored to your show or shoot.', badge: 'Popular' },
    { title: 'Weather & Canopy Setup', desc: 'Temporary monsoon weather protection or daytime sun canopy installations arranged on prior request.', badge: 'Seasonal' },
    { title: 'Upgraded Sound & Sound Engineer', desc: 'Professional live/acoustic PA system, mixing console, additional mics, monitors, and dedicated sound engineer.', badge: 'Recommended' },
    { title: 'Additional Seating & Baithak Setup', desc: 'Extra plastic/cushioned chairs (beyond 200) or traditional floor baithak mattresses, rugs, and bolsters.', badge: 'Custom' },
    { title: 'End-to-End Event & Media Production', desc: 'Complete event curation & execution support, box-office/ticketing management, and multi-cam video & photography.', badge: 'Turnkey' },
  ];

  const houseRules = [
    { title: '9:45 PM Sharp Sound Cutoff', desc: 'All amplified sound, live performances, and audio playback must conclude strictly at 9:45 PM sharp in compliance with local residential sound regulations.', icon: '⏰' },
    { title: 'Zero Alcohol & Smoke-Free Zone', desc: 'Possession or consumption of alcohol and smoking is strictly prohibited inside the venue premises as well as in the immediate surrounding area.', icon: '🚭' },
    { title: 'No Structural or Tree Damage', desc: 'Nailing, drilling, stapling, or applying permanent adhesives to brick walls, stage structures, or trees is strictly forbidden.', icon: '🌳' },
    { title: 'Fire & Pyrotechnic Prohibition', desc: 'Open flames, fire performances, crackers, and pyrotechnics are strictly prohibited anywhere on-site.', icon: '🔥' },
    { title: 'Statutory Licenses & Permissions', desc: 'Obtaining all mandatory statutory licenses and clearances including PPL / IPRS music performance licenses and local police or municipal permissions for public/ticketed gatherings is solely the organizer\'s responsibility.', icon: '📜' },
  ];

  return (
    <section id="dp-road-dossier" style={{ backgroundColor: '#090809', padding: '4.5rem 1.5rem', borderTop: '1px solid #1f1a1d', borderBottom: '1px solid #1f1a1d' }}>
      <div style={{ maxWidth: '1120px', margin: '0 auto' }}>

        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(239,68,55,0.12)', border: '1px solid rgba(239,68,55,0.3)', padding: '0.35rem 0.9rem', borderRadius: '999px', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#ef4437', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              📍 THE PLATFORM — DP ROAD VENUE DOSSIER
            </span>
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.75rem', letterSpacing: '-0.02em' }}>
            Pune&apos;s Open-Air Cultural &amp; Event Venue
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
            A raw, natural, aesthetic open-air space on DP Road for all Arts, Events, Shoots, and Cultural Gatherings.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <a
              href="/The_Platform_DP_Road_Brochure.pdf"
              download="The_Platform_DP_Road_Brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.8rem 1.8rem',
                borderRadius: '999px',
                fontWeight: 800,
                fontSize: '0.95rem',
                textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(239,68,55,0.4)',
                backgroundColor: '#ef4437',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              📥 Download Brochure (PDF)
            </a>
            <a
              href="https://wa.me/918378843420?text=Hi!%20I%20want%20to%20inquire%20about%20booking%20The%20Platform%20DP%20Road%20venue."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.8rem 1.6rem',
                borderRadius: '999px',
                fontWeight: 700,
                fontSize: '0.95rem',
                textDecoration: 'none',
              }}
            >
              💬 WhatsApp Venue Team
            </a>
          </div>
        </div>

        {/* 1. Space Specifications & Key Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
          <div style={{ backgroundColor: '#130f11', border: '1px solid #2b1d20', borderRadius: '16px', padding: '1.75rem 1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#ef4437', marginBottom: '0.25rem' }}>Up to 230</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.35rem' }}>Seated Guest Capacity</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Armless chairs provided on-site</div>
          </div>
          <div style={{ backgroundColor: '#130f11', border: '1px solid #2b1d20', borderRadius: '16px', padding: '1.75rem 1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#f59e0b', marginBottom: '0.25rem' }}>Up to 300</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.35rem' }}>Standing / Floating Capacity</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>For open-air fests, concerts &amp; pop-ups</div>
          </div>
          <div style={{ backgroundColor: '#130f11', border: '1px solid #2b1d20', borderRadius: '16px', padding: '1.75rem 1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#38bdf8', marginBottom: '0.25rem' }}>24 × 12 ft</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.35rem' }}>Main Performance Stage</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Equipped with 2 side access steps</div>
          </div>
          <div style={{ backgroundColor: '#130f11', border: '1px solid #2b1d20', borderRadius: '16px', padding: '1.75rem 1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#10b981', marginBottom: '0.25rem' }}>9:45 PM</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.35rem' }}>Sharp Sound Cutoff</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Residential acoustic compliance</div>
          </div>
        </div>

        {/* 2. Rental Slots & Base Tariff Table */}
        <div style={{ backgroundColor: '#110e10', borderRadius: '18px', border: '1px solid #291e22', overflow: 'hidden', marginBottom: '3rem', boxShadow: '0 12px 35px rgba(0,0,0,0.6)' }}>
          <div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid #291e22', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.25rem', fontWeight: 800 }}>⚡ Rental Slots &amp; Base Tariff</h3>
              <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>Applicable across all event, workshop &amp; shoot formats on DP Road</p>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ef4437', backgroundColor: 'rgba(239,68,55,0.1)', padding: '0.35rem 0.8rem', borderRadius: '6px' }}>
              OFFICIAL 2026 RATES
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ backgroundColor: '#181316', borderBottom: '1px solid #291e22', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>Slot Category</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Timings &amp; Duration</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Weekdays (Mon – Thu)</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Weekends (Fri – Sun)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #1f181c' }}>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#ffffff', fontWeight: 700 }}>
                    🌅 Morning / Day Slot
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#cbd5e1' }}>
                    9:00 AM – 3:00 PM <span style={{ color: '#64748b', fontSize: '0.85rem' }}>(6 Hours)</span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#ef4437', fontWeight: 800, fontSize: '1.15rem' }}>
                    ₹18,000/- <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>+ taxes</span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#f59e0b', fontWeight: 800, fontSize: '1.15rem' }}>
                    ₹20,000/- <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>+ taxes</span>
                  </td>
                </tr>

                <tr style={{ borderBottom: '1px solid #1f181c' }}>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#ffffff', fontWeight: 700 }}>
                    🎭 Evening Slot
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#cbd5e1' }}>
                    4:00 PM – 10:00 PM <span style={{ color: '#64748b', fontSize: '0.85rem' }}>(6 Hours)</span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#ef4437', fontWeight: 800, fontSize: '1.15rem' }}>
                    ₹18,000/- <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>+ taxes</span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#f59e0b', fontWeight: 800, fontSize: '1.15rem' }}>
                    ₹20,000/- <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>+ taxes</span>
                  </td>
                </tr>

                <tr>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#ffffff', fontWeight: 700 }}>
                    🧘 Early Morning Slot <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 400 }}>Wellness, Riyaz &amp; Dawn Shoots</div>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#cbd5e1' }}>
                    5:00 AM – 8:00 AM <span style={{ color: '#64748b', fontSize: '0.85rem' }}>(3 Hours)</span>
                  </td>
                  <td colSpan="2" style={{ padding: '1.25rem 1.5rem', color: '#38bdf8', fontWeight: 700 }}>
                    Discounted Rate On Request &mdash; <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Contact management for availability &amp; custom quote</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Inclusions & Add-ons Two-Column */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          
          {/* Standard Inclusions */}
          <div style={{ backgroundColor: '#110e10', padding: '2rem', borderRadius: '18px', border: '1px solid #291e22' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '1.3rem' }}>🎁</span>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.2rem', fontWeight: 800 }}>Standard Inclusions</h3>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '-0.5rem', marginBottom: '1.5rem' }}>Included at no extra cost in the base slot rent</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {inclusions.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#1f1618', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>{item.title}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.4, marginTop: '0.15rem' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.5rem', padding: '0.85rem 1rem', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', fontSize: '0.82rem', color: '#f59e0b' }}>
              ⚡ <strong>Power Backup Note:</strong> Dedicated generator (DG) backup is available on-site and is billed separately based on runtime.
            </div>
          </div>

          {/* Optional Add-on Services */}
          <div style={{ backgroundColor: '#110e10', padding: '2rem', borderRadius: '18px', border: '1px solid #291e22' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '1.3rem' }}>✨</span>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.2rem', fontWeight: 800 }}>Optional Add-On Services</h3>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '-0.5rem', marginBottom: '1.5rem' }}>Available at additional cost / on advance request</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {addOns.map((add, idx) => (
                <div key={idx} style={{ padding: '0.85rem 1rem', backgroundColor: '#171214', borderRadius: '12px', border: '1px solid #26191d' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>+ {add.title}</div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                      {add.badge}
                    </span>
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.4 }}>{add.desc}</div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 4. Amenities, Back-of-House & Parking Guidelines */}
        <div style={{ backgroundColor: '#110e10', padding: '2rem', borderRadius: '18px', border: '1px solid #291e22', marginBottom: '3rem' }}>
          <h3 style={{ margin: '0 0 1.25rem', color: '#ffffff', fontSize: '1.2rem', fontWeight: 800 }}>
            🏢 Back-of-House, Facilities &amp; Parking Guidelines
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>🚪</span>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '0.92rem', display: 'block', marginBottom: '0.2rem' }}>Green Room / Changing Rooms</strong>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Dedicated on-site private changing room facilities for performers, crew, and speakers.</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>🚻</span>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '0.92rem', display: 'block', marginBottom: '0.2rem' }}>Washrooms on-site</strong>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>2 dedicated Guest / Artist washrooms + 2 general audience washrooms.</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>🛵</span>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '0.92rem', display: 'block', marginBottom: '0.2rem' }}>Two-Wheeler Parking</strong>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Dedicated two-wheeler parking available directly outside the venue gate.</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>🚗</span>
              <div>
                <strong style={{ color: '#ffffff', fontSize: '0.92rem', display: 'block', marginBottom: '0.2rem' }}>Four-Wheeler Parking</strong>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Audience four-wheelers may park along DP Road subject to street availability.</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. House Rules & Guardrails */}
        <div style={{ backgroundColor: '#130d0f', padding: '2rem', borderRadius: '18px', border: '1px solid #36171b', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.3rem' }}>🛡️</span>
            <h3 style={{ margin: 0, color: '#fca5a5', fontSize: '1.2rem', fontWeight: 800 }}>
              House Rules, Exclusions &amp; Compliance Guardrails
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {houseRules.map((rule, idx) => (
              <div key={idx} style={{ backgroundColor: '#1a1012', padding: '1.1rem', borderRadius: '12px', border: '1px solid #2e171b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '1.1rem' }}>{rule.icon}</span>
                  <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>{rule.title}</div>
                </div>
                <div style={{ color: '#cbd5e1', fontSize: '0.82rem', lineHeight: 1.5 }}>{rule.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Booking, Payment & Cancellation Policy */}
        <div style={{ backgroundColor: '#110e10', padding: '2rem', borderRadius: '18px', border: '1px solid #291e22', marginBottom: '3rem' }}>
          <h3 style={{ margin: '0 0 1.25rem', color: '#ffffff', fontSize: '1.2rem', fontWeight: 800 }}>
            💳 Booking, Payment &amp; Cancellation Policy
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            <div style={{ backgroundColor: '#171214', padding: '1.4rem', borderRadius: '12px', borderLeft: '4px solid #ef4437' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ef4437', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                STEP 01 — DATE LOCK
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.4rem' }}>50% Advance</div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Required at the time of booking to block and confirm your preferred date and slot on our schedule.
              </div>
            </div>

            <div style={{ backgroundColor: '#171214', padding: '1.4rem', borderRadius: '12px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                STEP 02 — FINAL SETTLEMENT
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.4rem' }}>50% Balance</div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Remaining balance must be cleared at least 2 days (48 hours) prior to the event date.
              </div>
            </div>

            <div style={{ backgroundColor: '#171214', padding: '1.4rem', borderRadius: '12px', borderLeft: '4px solid #64748b' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                CANCELLATION &amp; POSTPONEMENT
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.4rem' }}>Zero Refund Policy</div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Strictly no refund is applicable in case of event cancellation or postponement by the organizer.
              </div>
            </div>
          </div>
        </div>

        {/* 7. Venue Contact & Site Visit Card */}
        <div style={{ backgroundColor: 'linear-gradient(135deg, #1f1418 0%, #120e10 100%)', background: '#191114', padding: '2rem 2.25rem', borderRadius: '18px', border: '1px solid #362228', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ef4437', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              📍 THE PLATFORM — DP ROAD
            </span>
            <h3 style={{ margin: '0.4rem 0 0.6rem', color: '#ffffff', fontSize: '1.35rem', fontWeight: 800 }}>
              Schedule a Venue Site Visit
            </h3>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.5 }}>
              DP Rd, Navasahyadri Society, Ganesh Nagar, Karvenagar, Pune, Maharashtra 411052<br />
              <strong style={{ color: '#ffffff' }}>Direct Hotline:</strong> <a href="tel:+918378843420" style={{ color: '#38bdf8', textDecoration: 'none' }}>+91 83788 43420</a> / <a href="tel:+919834071014" style={{ color: '#38bdf8', textDecoration: 'none' }}>+91 98340 71014</a> &nbsp;·&nbsp;
              <strong style={{ color: '#ffffff' }}>Email:</strong> <a href="mailto:theplatformpune@gmail.com" style={{ color: '#38bdf8', textDecoration: 'none' }}>theplatformpune@gmail.com</a>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <a
              href="/The_Platform_DP_Road_Brochure.pdf"
              download="The_Platform_DP_Road_Brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{
                padding: '0.75rem 1.4rem',
                borderRadius: '10px',
                fontSize: '0.9rem',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              📥 Download Brochure
            </a>
            <a
              href="https://maps.app.goo.gl/GrMBBrcFCsddPAHE6"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
              style={{ padding: '0.75rem 1.4rem', borderRadius: '10px', fontSize: '0.9rem', color: '#ffffff', border: '1px solid #4a343b' }}
            >
              📍 Open Google Maps
            </a>
            <a
              href="https://wa.me/918378843420?text=Hi!%20I%20want%20to%20inquire%20about%20booking%20The%20Platform%20DP%20Road%20venue."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{ padding: '0.75rem 1.4rem', borderRadius: '10px', fontSize: '0.9rem', fontWeight: 700 }}
            >
              💬 WhatsApp Venue Team
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
