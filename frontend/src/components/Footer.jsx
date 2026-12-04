import { Link } from 'react-router-dom';
import { SITE, whatsappLink } from '../config/site';
import { useStudio } from '../context/StudioContext';

export default function Footer() {
  const { activeStudio } = useStudio();
  const isDpRoad = activeStudio?.id === 'dp-road-pune';

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/logo.png" alt="The Platform" />
          <p>Pune&apos;s premium creative studios &mdash; Kothrud for Podcasts &amp; Shoots, DP Road for Events &amp; Entertainment.</p>
          <div className="footer-social">
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">WhatsApp</a>
          </div>
        </div>
        <div className="footer-links">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/reservations">Book Now</Link></li>
            <li><Link to="/#pricing">Pricing</Link></li>
            <li><Link to="/#book">Book</Link></li>
            <li><Link to="/#visit">Visit</Link></li>
          </ul>
        </div>
        <div className="footer-links">
          <h4>Contact &amp; Locations</h4>
          <ul>
            <li><span style={{ color: '#ef4437', fontWeight: 700, fontSize: '0.8rem' }}>📍 KOTHRUD:</span> <a href="tel:+918149301031">+91 81493 01031</a></li>
            <li><span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '0.8rem' }}>📍 DP ROAD:</span> <a href="tel:+918378843420">+91 83788 43420</a></li>
            {isDpRoad && (
              <li>
                <a href="/The_Platform_DP_Road_Brochure.pdf" download="The_Platform_DP_Road_Brochure.pdf" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', fontWeight: 700 }}>
                  📥 Download DP Road Brochure
                </a>
              </li>
            )}
            <li><a href="mailto:theplatformpune@gmail.com">theplatformpune@gmail.com</a></li>
            {isDpRoad && (
              <li><a href="https://maps.app.goo.gl/GrMBBrcFCsddPAHE6" target="_blank" rel="noopener noreferrer">DP Road Google Maps</a></li>
            )}
            <li><Link to="/terms">Terms</Link></li>
            <li><Link to="/privacy">Privacy</Link></li>
            <li><Link to="/refund">Refund Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} The Platform Studios. All rights reserved.
      </div>
    </footer>
  );
}
