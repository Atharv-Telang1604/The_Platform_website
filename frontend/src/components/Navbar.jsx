import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStudio, STUDIOS } from '../context/StudioContext';
import StudioPickerModal from './StudioPickerModal';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const { activeStudio, changeStudio } = useStudio();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleBookNow = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    setShowPicker(true);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-left" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
            <img src="/logo.png" alt="The Platform" />
          </Link>

          {/* Studio Location Selector Dropdown */}
          <div className="studio-selector" style={{ position: 'relative' }}>
            <select
              value={activeStudio?.id || 'kothrud-pune'}
              onChange={(e) => changeStudio && changeStudio(e.target.value)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '20px',
                border: '1px solid var(--gray-300, #e2e8f0)',
                backgroundColor: 'var(--surface-color, #ffffff)',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--red, #ef4437)',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                maxWidth: '180px',
              }}
            >
              {STUDIOS.filter((s) => s.isOpen).map((s) => (
                <option key={s.id} value={s.id}>
                  📍 {s.area} {s.isExternal ? '↗' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button className="nav-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? '✕' : '☰'}
        </button>

        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><Link to="/" className={isActive('/') ? 'active' : ''} onClick={() => setMenuOpen(false)}>Home</Link></li>

          {/* Prominent "Book Now" CTA Button - opens Studio Picker */}
          <li>
            <a
              href="/reservations"
              onClick={handleBookNow}
              className="btn btn-primary nav-book-btn"
              style={{
                padding: '0.45rem 1.1rem',
                borderRadius: '999px',
                fontWeight: 700,
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              ⚡ Book Now
            </a>
          </li>
        </ul>
      </nav>

      {showPicker && <StudioPickerModal onClose={() => setShowPicker(false)} />}
    </>
  );
}
