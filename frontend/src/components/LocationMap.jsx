import { SITE, whatsappLink } from '../config/site';
import { useStudio } from '../context/StudioContext';

export default function LocationMap() {
  const { activeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  const title = isDpRoad ? 'The Platform — DP Road' : 'The Platform — Kothrud';
  const address = isDpRoad
    ? 'DP Rd, Navasahyadri Society, Ganesh Nagar, Karvenagar, Pune, Maharashtra 411052'
    : 'Karve Road, Kothrud, Pune, Maharashtra 411038';
  const phone = isDpRoad ? '+91 83788 43420 / +91 98340 71014' : '+91 81493 01031';
  const email = isDpRoad ? 'theplatformpune@gmail.com' : 'hello@theplatform.studio';
  const mapsUrl = isDpRoad ? 'https://maps.app.goo.gl/GrMBBrcFCsddPAHE6' : 'https://share.google/cHbliCzyiVqEVVBh1';
  const mapEmbed = isDpRoad
    ? 'https://maps.google.com/maps?q=Navasahyadri+Society+Karvenagar+Pune+411052&hl=en&z=15&output=embed'
    : SITE.mapEmbed;

  return (
    <section className="section location-section" id="visit">
      <div className="section-header">
        <span className="overline">Visit Us</span>
        <h2 className="display">Come See the Space</h2>
      </div>
      <div className="location-grid">
        <div className="location-info">
          <h3 className="display">{title}</h3>
          <p className="location-address">{address}</p>
          <ul className="location-details">
            <li><strong>Hours:</strong> {isDpRoad ? 'Morning 9:00 AM – 3:00 PM | Evening 4:00 PM – 10:00 PM' : SITE.hours}</li>
            <li><strong>Sound Curfew:</strong> {isDpRoad ? 'Strict 9:45 PM Sharp amplified sound cutoff' : 'Acoustically soundproofed 24/7'}</li>
            <li><strong>Capacity:</strong> {isDpRoad ? 'Up to 230 Seated · 300 Standing / Floating' : 'Up to 20 creators simultaneously'}</li>
            <li><strong>Parking:</strong> {isDpRoad ? 'Dedicated two-wheelers outside venue; street parking on DP Road' : 'Free on-site parking available'}</li>
          </ul>
          <p className="location-contact">
            <strong>Hotline:</strong> {phone}
            <br />
            <strong>Email:</strong> <a href={`mailto:${email}`}>{email}</a>
          </p>
          <div className="hero-cta" style={{ justifyContent: 'flex-start', marginTop: '1.5rem' }}>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Open Google Maps</a>
            <a href={whatsappLink(`I want to visit ${title}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">WhatsApp Venue Team</a>
          </div>
        </div>
        <div className="map-embed">
          <iframe
            src={mapEmbed}
            title={title}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
