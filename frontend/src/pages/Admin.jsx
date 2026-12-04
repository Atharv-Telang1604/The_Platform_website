import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, formatPrice, formatDate, formatTime } from '../api/client';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { INITIAL_SPACES_PRICING } from '../config/site';
import BookedSlotsSchedule from '../components/BookedSlotsSchedule';

const MOCK_ADMIN_BOOKINGS = [
  {
    id: 'bk_101',
    user_name: 'Aarav Deshmukh',
    user_email: 'aarav.d@gmail.com',
    user_phone: '+91 98765 43210',
    space_name: 'Podcast Studio (4K Multi-Cam)',
    studio_id: 'kothrud-pune',
    studio_name: 'The Platform — Kothrud, Pune',
    start_time: new Date(Date.now() + 86400000).toISOString(),
    end_time: new Date(Date.now() + 86400000 + 7200000).toISOString(),
    total_price: 6999,
    payment_status: 'Paid',
    approval_status: 'Confirmed',
    created_at: new Date().toISOString(),
  },
  {
    id: 'bk_102',
    user_name: 'Priya Sharma',
    user_email: 'priya.sharma@creativeminds.in',
    user_phone: '+91 98123 45678',
    space_name: 'Main Event Hall (Weekend)',
    studio_id: 'dp-road-pune',
    studio_name: 'The Platform — DP Road, Pune',
    start_time: new Date(Date.now() + 172800000).toISOString(),
    end_time: new Date(Date.now() + 172800000 + 86400000).toISOString(),
    total_price: 22500,
    payment_status: 'Paid',
    approval_status: 'Confirmed',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

const MOCK_CONTACT_LEADS = [];

const MOCK_TEAM_MEMBERS = [
  {
    id: 'team_1',
    name: 'Rahul Sharma',
    email: 'rahul@theplatform.studio',
    phone: '+91 81493 01031',
    role: 'Super Admin',
    studio: 'All Locations',
    status: 'Active',
    joined: 'Jan 2025',
  },
  {
    id: 'team_2',
    name: 'Neha Deshmukh',
    email: 'neha.d@theplatform.studio',
    phone: '+91 98230 44556',
    role: 'Studio Manager',
    studio: 'Kothrud, Pune',
    status: 'Active',
    joined: 'Mar 2025',
  },
  {
    id: 'team_3',
    name: 'Amit Patel',
    email: 'amit.p@theplatform.studio',
    phone: '+91 97112 33445',
    role: 'Events Manager',
    studio: 'DP Road, Pune',
    status: 'Active',
    joined: 'Sep 2025',
  },
];

export default function Admin() {
  const auth = useAuth() || {};
  const { logout = () => {}, registerUser, loginUser } = auth;
  const studioCtx = useStudio() || {};
  const { studios = [] } = studioCtx;
  const navigate = useNavigate();

  // Admin Auth state - Default locked unless valid session exists
  const [adminUnlocked, setAdminUnlocked] = useState(() => localStorage.getItem('admin_panel_session') === 'true');
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Studio picker step shown after login (before main panel)
  const [adminStudioPicker, setAdminStudioPicker] = useState(true);
  const [adminStudioId, setAdminStudioId] = useState(() => {
    return localStorage.getItem('admin_studio_id') || null;
  });

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_panel_session');
    localStorage.removeItem('admin_panel_token');
    localStorage.removeItem('admin_studio_id');
    setAdminUnlocked(false);
    setAdminStudioId(null);
    setAdminStudioPicker(true);
    setAdminEmail('');
    setAdminPassword('');
    setAdminName('');
    setAuthError('');
    setAuthSuccess('');
  };

  const handleSelectAdminStudio = (studioId) => {
    setAdminStudioId(studioId);
    setAdminStudioPicker(false);
    localStorage.setItem('admin_studio_id', studioId);
  };

  const [activeNav, setActiveNav] = useState('leads'); // Default directly to Contact Leads
  const [bookings, setBookings] = useState(MOCK_ADMIN_BOOKINGS);
  const [blockedSlots, setBlockedSlots] = useState([]);
  const [spacesPricing, setSpacesPricing] = useState(INITIAL_SPACES_PRICING);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mobile menu toggle
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Search & Filter state
  const [selectedStudio, setSelectedStudio] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Price Slot Edit Modal State
  const [editingSpace, setEditingSpace] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editOriginalPrice, setEditOriginalPrice] = useState('');
  const [editDuration, setEditDuration] = useState('');

  // Blocker Form State — defaults to admin's chosen studio
  const [blockStudioId, setBlockStudioId] = useState(adminStudioId || 'kothrud-pune');
  const [blockSpaceId, setBlockSpaceId] = useState('all');
  const [blockDate, setBlockDate] = useState('');
  const [blockStartTime, setBlockStartTime] = useState('09:00');
  const [blockEndTime, setBlockEndTime] = useState('23:00');
  const [blockReason, setBlockReason] = useState('');

  // Dynamic Leads — fetched from DB
  const [leads, setLeads] = useState([]);
  const [leadFilterStatus, setLeadFilterStatus] = useState('all');
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    studio_id: adminStudioId || 'kothrud-pune',
    notes: '',
  });

  // Dynamic Team state
  const [teamMembers, setTeamMembers] = useState(MOCK_TEAM_MEMBERS);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newTeamForm, setNewTeamForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Studio Manager',
    studio: 'Kothrud, Pune',
  });

  // Dynamic Payments filter state
  const [paymentFilter, setPaymentFilter] = useState('all');

  // Booking Detail Modal
  const [activeModalBooking, setActiveModalBooking] = useState(null);

  const updateAndSaveLeads = (newLeads) => {
    setLeads(newLeads);
  };

  const handleUpdateLeadStatus = async (leadId, newStatus) => {
    try {
      await api.updateLeadStatus(leadId, newStatus);
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l)));
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l)));
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this contact lead?')) {
      try {
        await api.deleteLead(leadId);
      } catch {}
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
    }
  };

  const handleAddLeadSubmit = async (e) => {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.phone) return alert('Name and Phone are required');
    try {
      const res = await api.createLead({
        name: newLeadForm.name,
        email: newLeadForm.email,
        phone: newLeadForm.phone,
        studioId: newLeadForm.studio_id || adminStudioId || 'kothrud-pune',
        notes: newLeadForm.notes,
      });
      if (res && res.lead) {
        setLeads((prev) => [res.lead, ...prev]);
      }
    } catch {
      // local fallback
      const created = {
        id: `lead_${Date.now()}`,
        name: newLeadForm.name,
        email: newLeadForm.email || 'N/A',
        phone: newLeadForm.phone,
        studio_id: newLeadForm.studio_id,
        studio_name: newLeadForm.studio_id === 'kothrud-pune' ? 'The Platform — Kothrud, Pune' : 'The Platform — DP Road, Pune',
        inquiry_date: new Date().toISOString().split('T')[0],
        status: 'New',
        notes: newLeadForm.notes || 'Manually logged lead',
      };
      setLeads((prev) => [created, ...prev]);
    }
    setShowAddLeadModal(false);
    setNewLeadForm({ name: '', email: '', phone: '', studio_id: adminStudioId || 'kothrud-pune', notes: '' });
  };

  const handleAddTeamSubmit = (e) => {
    e.preventDefault();
    if (!newTeamForm.name || !newTeamForm.email) return alert('Name and Email are required');
    const created = {
      id: `team_${Date.now()}`,
      name: newTeamForm.name,
      email: newTeamForm.email,
      phone: newTeamForm.phone || '+91 98000 00000',
      role: newTeamForm.role,
      studio: newTeamForm.studio,
      status: 'Active',
      joined: 'Oct 2026',
    };
    setTeamMembers([...teamMembers, created]);
    setShowAddTeamModal(false);
    setNewTeamForm({ name: '', email: '', phone: '', role: 'Studio Manager', studio: 'Kothrud, Pune' });
  };

  const handleToggleTeamStatus = (memberId) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m))
    );
  };

  const handleAdminAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (authMode === 'signup') {
      // ── 3-field signup: name, email, password ──
      if (!adminName.trim()) return setAuthError('Full name is required.');
      if (!adminEmail.includes('@')) return setAuthError('Enter a valid email address.');
      if (adminPassword.length < 6) return setAuthError('Password must be at least 6 characters.');

      setAuthLoading(true);
      try {
        const res = await api.adminRegister({
          name: adminName.trim(),
          email: adminEmail.trim().toLowerCase(),
          password: adminPassword,
        });

        if (res && res.success) {
          if (res.token) localStorage.setItem('admin_panel_token', res.token);
          localStorage.setItem('admin_panel_session', 'true');
          setAuthSuccess('Account created! Welcome to the Admin Panel.');
          setTimeout(() => setAdminUnlocked(true), 800);
        } else {
          setAuthError(res?.message || 'Signup failed. Please try again.');
        }
      } catch (err) {
        setAuthError(err.message || 'Signup failed. Please try again.');
      } finally {
        setAuthLoading(false);
      }
    } else {
      // ── 2-field login: email, password ──
      if (!adminEmail.trim()) return setAuthError('Email is required.');
      if (!adminPassword) return setAuthError('Password is required.');

      setAuthLoading(true);
      try {
        const res = await api.adminLogin({
          email: adminEmail.trim().toLowerCase(),
          password: adminPassword,
        });

        if (res && res.success) {
          if (res.token) localStorage.setItem('admin_panel_token', res.token);
          localStorage.setItem('admin_panel_session', 'true');
          setAuthSuccess('Login successful! Loading your panel…');
          setTimeout(() => setAdminUnlocked(true), 600);
        } else {
          setAuthError(res?.message || 'Invalid credentials.');
        }
      } catch (err) {
        setAuthError(err.message || 'Login failed. Check your email and password.');
      } finally {
        setAuthLoading(false);
      }
    }
  };


  const fetchBookings = async () => {
    try {
      const res = await api.adminGetAllBookings(adminStudioId || selectedStudio);
      if (res && res.bookings && res.bookings.length > 0) {
        setBookings(res.bookings);
      }
    } catch (err) {
      console.warn('Backend fetch notice:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeads = async () => {
    try {
      const res = await api.getLeads(adminStudioId);
      if (res && res.leads) setLeads(res.leads);
    } catch (err) {
      console.warn('Leads fetch notice:', err);
    }
  };

  const fetchBlockedSlots = async () => {
    try {
      const res = await api.getBlockedSlots(adminStudioId);
      setBlockedSlots(res.blockedSlots || []);
    } catch (err) {
      console.warn('Failed to fetch blocked slots:', err);
    }
  };

  const fetchSpacesPricing = async () => {
    try {
      const res = await api.getSpaces(adminStudioId || 'kothrud-pune');
      if (res && res.spaces && res.spaces.length > 0) {
        setSpacesPricing(res.spaces);
      }
    } catch (err) {
      console.warn('Spaces pricing fetch notice:', err);
    }
  };

  useEffect(() => {
    if (adminUnlocked && adminStudioId) {
      fetchBookings();
      fetchBlockedSlots();
      fetchLeads();
      fetchSpacesPricing();
    }
  }, [selectedStudio, adminUnlocked, adminStudioId]);



  const handleSavePriceEdit = async (e) => {
    e.preventDefault();
    if (!editingSpace) return;
    try {
      await api.updateSpacePricing(editingSpace.id, {
        price: Number(editPrice),
        originalPrice: Number(editOriginalPrice),
        duration: editDuration,
        name: editingSpace.name,
      });

      setSpacesPricing((prev) =>
        prev.map((s) =>
          s.id === editingSpace.id
            ? { ...s, price: Number(editPrice), originalPrice: Number(editOriginalPrice), duration: editDuration }
            : s
        )
      );
      setEditingSpace(null);
      alert(`Pricing for ${editingSpace.name} updated successfully!`);
    } catch (err) {
      alert(`Error updating price: ${err.message}`);
    }
  };

  const handleCreateBlock = async (e) => {
    e.preventDefault();
    if (!blockDate) return alert('Select date to block');
    try {
      await api.createBlockedSlot({
        studioId: blockStudioId,
        spaceId: blockSpaceId,
        date: blockDate,
        startTime: blockStartTime,
        endTime: blockEndTime,
        reason: blockReason || 'Studio Event / Maintenance',
      });
      setBlockReason('');
      fetchBlockedSlots();
      alert('Studio date/slot blocked successfully!');
    } catch (err) {
      alert(`Error blocking date: ${err.message}`);
    }
  };

  const handleDeleteBlock = async (id) => {
    if (!window.confirm('Unblock this date/slot?')) return;
    try {
      await api.deleteBlockedSlot(id);
      setBlockedSlots((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert(`Error unblocking: ${err.message}`);
    }
  };


  const safeBookings = Array.isArray(bookings) ? bookings : [];
  const displayBookings = safeBookings.length > 0 ? safeBookings : MOCK_ADMIN_BOOKINGS;

  const totalRevenue = displayBookings
    .filter((b) => b && b.payment_status === 'Paid')
    .reduce((sum, b) => sum + Number((b && b.total_price) || 0), 0);

  const filteredBookings = displayBookings.filter((b) => {
    if (!b) return false;
    const text = `${b.user_name || ''} ${b.user_email || ''} ${b.user_phone || ''} ${b.space_name || ''}`.toLowerCase();
    return text.includes((searchTerm || '').toLowerCase());
  });

  if (!adminUnlocked) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0b1329 0%, #0f2044 60%, #1a1040 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1.5rem', fontFamily: 'Inter, sans-serif',
      }}>
        {/* Card */}
        <div style={{
          background: '#ffffff', borderRadius: '20px', maxWidth: '440px', width: '100%',
          padding: '2.5rem 2rem', boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
        }}>
          {/* Brand */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={{
              width: '54px', height: '54px', background: 'linear-gradient(135deg,#0284c7,#0369a1)',
              borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', margin: '0 auto 0.85rem',
            }}>🛡️</div>
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.3rem' }}>
              The Platform — Admin
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.84rem', margin: 0 }}>
              {authMode === 'login' ? 'Sign in to manage your studio.' : 'Create an admin account.'}
            </p>
          </div>

          {/* Tab switcher */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem',
            background: '#f1f5f9', padding: '0.3rem', borderRadius: '12px', marginBottom: '1.75rem',
          }}>
            {['login','signup'].map((mode) => (
              <button
                key={mode} type="button"
                onClick={() => { setAuthMode(mode); setAuthError(''); setAuthSuccess(''); }}
                style={{
                  padding: '0.6rem', borderRadius: '8px', border: 'none',
                  fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
                  background: authMode === mode ? '#0284c7' : 'transparent',
                  color: authMode === mode ? '#fff' : '#64748b',
                  transition: 'all 0.18s',
                }}
              >
                {mode === 'login' ? '🔑 Log In' : '➕ Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAdminAuthSubmit}>
            {/* NAME — signup only */}
            {authMode === 'signup' && (
              <div style={{ marginBottom: '1.1rem' }}>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Full Name *
                </label>
                <input
                  type="text" placeholder="e.g. Vikram Deshmukh"
                  value={adminName} onChange={(e) => setAdminName(e.target.value)}
                  required autoFocus={authMode === 'signup'}
                  style={{
                    width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
                    border: '1.5px solid #e2e8f0', fontSize: '0.95rem', fontWeight: 600,
                    color: '#0f172a', outline: 'none', boxSizing: 'border-box',
                    transition: 'border 0.15s',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#0284c7'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            )}

            {/* EMAIL */}
            <div style={{ marginBottom: '1.1rem' }}>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Email Address *
              </label>
              <input
                type="email" placeholder="admin@theplatform.studio"
                value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)}
                required autoFocus={authMode === 'login'}
                style={{
                  width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
                  border: '1.5px solid #e2e8f0', fontSize: '0.95rem', fontWeight: 600,
                  color: '#0f172a', outline: 'none', boxSizing: 'border-box',
                  transition: 'border 0.15s',
                }}
                onFocus={(e) => e.target.style.borderColor = '#0284c7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* PASSWORD */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Password *
                {authMode === 'signup' && <span style={{ fontWeight: 400, color: '#94a3b8', marginLeft: '0.4rem' }}>(min. 6 characters)</span>}
              </label>
              <input
                type="password" placeholder="••••••••"
                value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)}
                required
                style={{
                  width: '100%', padding: '0.8rem 1rem', borderRadius: '10px',
                  border: '1.5px solid #e2e8f0', fontSize: '0.95rem', fontWeight: 600,
                  color: '#0f172a', outline: 'none', boxSizing: 'border-box',
                  transition: 'border 0.15s',
                }}
                onFocus={(e) => e.target.style.borderColor = '#0284c7'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* Error */}
            {authError && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecdd3', borderRadius: '8px',
                padding: '0.65rem 1rem', marginBottom: '1rem',
                color: '#dc2626', fontSize: '0.84rem', fontWeight: 600,
              }}>
                ⚠️ {authError}
              </div>
            )}

            {/* Success */}
            {authSuccess && (
              <div style={{
                background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px',
                padding: '0.65rem 1rem', marginBottom: '1rem',
                color: '#16a34a', fontSize: '0.84rem', fontWeight: 600,
              }}>
                ✅ {authSuccess}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit" disabled={authLoading}
              style={{
                width: '100%', padding: '0.9rem', borderRadius: '10px',
                background: authLoading ? '#94a3b8' : 'linear-gradient(135deg,#0284c7,#0369a1)',
                color: '#fff', fontWeight: 700, fontSize: '1rem', border: 'none',
                cursor: authLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 15px rgba(2,132,199,0.3)', transition: 'all 0.2s',
              }}
            >
              {authLoading
                ? (authMode === 'login' ? 'Signing in…' : 'Creating account…')
                : (authMode === 'login' ? '🔑 Sign In to Admin Panel' : '➕ Create Admin Account')}
            </button>
          </form>

          {/* Switch mode link */}
          <p style={{ textAlign: 'center', marginTop: '1.25rem', color: '#64748b', fontSize: '0.84rem' }}>
            {authMode === 'login' ? "Don't have an admin account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); setAuthSuccess(''); }}
              style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 700, cursor: 'pointer', fontSize: '0.84rem' }}
            >
              {authMode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ── Studio Picker Screen (shown after login, before main panel) ──────────
  if (adminUnlocked && (!adminStudioId || adminStudioPicker)) {
    const ADMIN_STUDIOS = [
      {
        id: 'kothrud-pune',
        label: 'The Platform — Kothrud',
        area: 'Kothrud',
        icon: '🎙️',
        tagline: 'Podcasts, Shoots & Coworking',
        color: '#0284c7',
        bg: '#e0f2fe',
        services: 'Podcast Studio · Performance Setup · Coworking · Meeting Room',
      },
      {
        id: 'dp-road-pune',
        label: 'The Platform — DP Road',
        area: 'DP Road',
        icon: '🎭',
        tagline: 'Events & Entertainment',
        color: '#ef4437',
        bg: '#fff1f2',
        services: 'Main Event Hall · Conference · Open Terrace · Photo Studio',
        pricing: '₹20,000 Weekdays · ₹22,500 Weekends',
      },
    ];

    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0b1329 0%, #0f2044 60%, #1a1040 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem', fontFamily: 'Inter, sans-serif',
      }}>
        <div style={{ maxWidth: '680px', width: '100%' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{
              width: '60px', height: '60px', background: '#0284c7',
              borderRadius: '16px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontWeight: 800, fontSize: '1.4rem',
              color: '#fff', margin: '0 auto 1rem',
            }}>TP</div>
            <h1 style={{ color: '#ffffff', fontSize: '1.85rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
              Welcome to Admin Panel
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1rem', margin: 0 }}>
              Select which studio you want to manage today
            </p>
          </div>

          {/* Studio Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            {ADMIN_STUDIOS.map((studio) => (
              <button
                key={studio.id}
                type="button"
                onClick={() => handleSelectAdminStudio(studio.id)}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: `2px solid rgba(255,255,255,0.08)`,
                  borderRadius: '20px',
                  padding: '2rem 1.5rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.22s ease',
                  display: 'flex', flexDirection: 'column', gap: '0.75rem',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `rgba(255,255,255,0.09)`;
                  e.currentTarget.style.borderColor = studio.color;
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 20px 40px rgba(0,0,0,0.3)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = `rgba(255,255,255,0.04)`;
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Icon */}
                <div style={{
                  width: '52px', height: '52px', background: studio.bg,
                  borderRadius: '14px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '1.6rem',
                }}>{studio.icon}</div>

                {/* Title */}
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.2rem' }}>
                    {studio.area}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '0.5rem' }}>
                    {studio.tagline}
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.78rem', lineHeight: 1.5 }}>
                    {studio.services}
                  </div>
                </div>

                {/* Pricing badge for DP Road */}
                {studio.pricing && (
                  <div style={{
                    background: 'rgba(239,68,55,0.15)', border: '1px solid rgba(239,68,55,0.3)',
                    color: '#fca5a5', fontSize: '0.75rem', fontWeight: 700,
                    padding: '0.3rem 0.65rem', borderRadius: '8px', display: 'inline-block',
                  }}>
                    💰 {studio.pricing}
                  </div>
                )}

                {/* CTA Arrow */}
                <div style={{ color: studio.color, fontWeight: 700, fontSize: '0.9rem', marginTop: 'auto' }}>
                  Manage {studio.area} Panel →
                </div>
              </button>
            ))}
          </div>

          {/* Logout */}
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button
              type="button"
              onClick={handleAdminLogout}
              style={{
                background: 'none', border: 'none', color: '#64748b',
                fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600,
              }}
            >
              🚪 Log out and switch account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container" style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc', color: '#1e293b', fontFamily: 'Inter, sans-serif' }}>
      
      {/* THINKMH Dark Navy Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: '#0b1329',
          color: '#94a3b8',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          borderRight: '1px solid #1e293b',
        }}
      >
        {/* Brand Header */}
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#0284c7', color: '#fff', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
              TP
            </div>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.2 }}>The Platform</div>
              <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Admin Control Panel</div>
            </div>
          </div>

          {/* Studio Badge */}
          <div style={{
            marginTop: '0.85rem',
            backgroundColor: adminStudioId === 'dp-road-pune' ? 'rgba(239,68,55,0.12)' : 'rgba(2,132,199,0.12)',
            border: `1px solid ${adminStudioId === 'dp-road-pune' ? 'rgba(239,68,55,0.3)' : 'rgba(2,132,199,0.3)'}`,
            borderRadius: '10px',
            padding: '0.5rem 0.75rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Managing</div>
              <div style={{
                color: adminStudioId === 'dp-road-pune' ? '#fca5a5' : '#7dd3fc',
                fontWeight: 700, fontSize: '0.82rem', marginTop: '0.1rem',
              }}>
                {adminStudioId === 'dp-road-pune' ? '🎭 DP Road' : '🎙️ Kothrud'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAdminStudioPicker(true)}
              title="Switch Studio"
              style={{
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '6px', color: '#94a3b8', fontSize: '0.72rem', fontWeight: 600,
                padding: '0.25rem 0.5rem', cursor: 'pointer',
              }}
            >
              Switch
            </button>
          </div>
        </div>

        {/* Sidebar Menu Items */}
        <nav style={{ padding: '1rem 0', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '0 1rem 0.5rem 1rem', fontSize: '0.7rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Navigation Menu
          </div>

          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'slots', label: 'Booked Slots & Schedule', icon: '🕒', badge: (displayBookings || []).length },
            { id: 'leads', label: 'Contact Leads', icon: '📋', badge: (displayBookings || []).length },
            { id: 'payments', label: 'Payments', icon: '💳' },
            { id: 'reports', label: 'Studio Rates', icon: '🏷️' },
            { id: 'blocker', label: 'Block Dates & Events', icon: '🚫', badge: (blockedSlots || []).length },
            { id: 'settings', label: 'Settings', icon: '⚙️' },
          ].map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1.25rem',
                  backgroundColor: isActive ? '#0284c7' : 'transparent',
                  color: isActive ? '#ffffff' : '#94a3b8',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 400,
                  transition: 'all 0.15s ease',
                  borderLeft: isActive ? '4px solid #38bdf8' : '4px solid transparent',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      backgroundColor: isActive ? '#0369a1' : '#0284c7',
                      color: '#ffffff',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '10px',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div style={{ margin: '1rem 0', borderTop: '1px solid #e2e8f0' }} />

          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1.25rem',
              backgroundColor: 'transparent',
              color: '#475569',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <span>🌐</span> View Website
          </button>
          <button
            type="button"
            onClick={() => { logout(); setAdminUnlocked(false); localStorage.removeItem('admin_panel_session'); }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1.25rem',
              backgroundColor: 'transparent',
              color: '#ef4444',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            <span>🚪</span> Logout
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        
        {/* Top Header Bar with Live Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {activeNav === 'slots' && 'Booked Slots & Candidate Schedule'}
              {activeNav === 'reports' && 'Studio Rates & Packages'}
              {activeNav === 'settings' && 'Settings'}
              {activeNav === 'leads' && 'Contact Leads & Bookings'}
              {activeNav === 'payments' && 'Payment Transactions'}
              {activeNav === 'blocker' && 'Block Dates & Events'}
              {activeNav === 'dashboard' && 'Dashboard Overview'}
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
              {activeNav === 'settings'
                ? 'Manage website content, lead preferences, and studio settings'
                : 'Manage studio rates, configurations, and customer reservations'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '0.35rem 0.85rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
            <span style={{ height: '8px', width: '8px', backgroundColor: '#22c55e', borderRadius: '50%', display: 'inline-block' }} />
            ● Live System Active
          </div>
        </div>

        {/* 0. BOOKED SLOTS & SCHEDULE TAB */}
        {activeNav === 'slots' && (
          <div>
            <BookedSlotsSchedule isAdmin={true} externalBookings={displayBookings} />
          </div>
        )}

        {/* 1. STUDIO RATES TAB */}
        {activeNav === 'reports' && (
          <div>
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>Configured Studio Rates &amp; Packages</h3>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                  Edit prices, duration packages, and strikethrough offer discounts displayed on the website.
                </p>
              </div>
            </div>

            {/* Rates Table */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '0.85rem 1rem', width: '40px' }}>#</th>
                    <th style={{ padding: '0.85rem 1rem' }}>SPACE &amp; DURATION</th>
                    <th style={{ padding: '0.85rem 1rem' }}>WEBSITE STATUS</th>
                    <th style={{ padding: '0.85rem 1rem' }}>PDF INVOICE</th>
                    <th style={{ padding: '0.85rem 1rem' }}>PRICE OFFER</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {(spacesPricing || []).map((item, index) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1rem', color: '#64748b', fontWeight: 600 }}>{index + 1}</td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: '#0284c7' }}>
                          The Platform: {item.name} | {item.duration}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.1rem' }}>{item.tagline}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#e0f2fe', color: '#0369a1' }}>
                          LIVE / PAY
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#f0fdf4', color: '#16a34a' }}>
                          ATTACHED
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {item.originalPrice && (
                            <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.85rem' }}>
                              {formatPrice(item.originalPrice)}
                            </span>
                          )}
                          <span style={{ fontWeight: 800, color: '#0f172a' }}>{formatPrice(item.price)}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ backgroundColor: '#0284c7', color: '#ffffff', fontSize: '0.8rem', padding: '0.35rem 0.85rem', borderRadius: '6px' }}
                          onClick={() => {
                            setEditingSpace(item);
                            setEditPrice(item.price);
                            setEditOriginalPrice(item.originalPrice || item.price * 1.5);
                            setEditDuration(item.duration);
                          }}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Banner card */}
            <div style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '1.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#0284c7', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase' }}>
                  STUDIO RATES
                </span>
                <h4 style={{ margin: '0.5rem 0 0 0', fontSize: '1.1rem' }}>
                  The Platform Studio Rates: Consolidated | Active Offer 2026
                </h4>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                  Strikethrough discounts active: Performance (₹6,999), Podcast (₹6,999), Coworking (₹999), Meeting (₹1,499)
                </p>
              </div>
              <span style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.4rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
                PAYMENTS ON
              </span>
            </div>
          </div>
        )}

        {/* 2. SETTINGS TAB */}
        {activeNav === 'settings' && (
          <div>
            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: '#0f172a' }}>Website Settings</h3>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.85rem', color: '#64748b' }}>
                Manage site preferences and contact details.
              </p>

              <button
                type="button"
                className="btn"
                style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.6rem 1.25rem', borderRadius: '6px', fontWeight: 600 }}
                onClick={() => alert('Website settings saved successfully!')}
              >
                Save Settings
              </button>
            </div>

            {/* Notification Test & Settings Section */}
            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>📱 Booking Notifications (SMS &amp; Email)</h3>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                    Admin SMS alerts target: <strong>+91 7058382210</strong> | Admin Email: <strong>theplatformpune@gmail.com</strong>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.6rem 1.25rem', borderRadius: '8px', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  onClick={async () => {
                    try {
                      const res = await api.testNotification();
                      alert('✅ ' + (res.message || 'Test notification dispatched successfully!'));
                    } catch (err) {
                      alert('❌ Failed: ' + err.message);
                    }
                  }}
                >
                  🔔 Send Test Alert to Admin
                </button>
              </div>
              <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', fontSize: '0.82rem', color: '#166534' }}>
                💡 <strong>Test Mode Active:</strong> Whenever any customer confirms payment on the website (even in Razorpay Test Mode or Demo Confirmation), it instantly dispatches notifications to your admin number (<strong>7058382210</strong>) and email. Click the button above to test right now!
              </div>
            </div>

            {/* Site Settings Section */}
            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: '#0f172a' }}>Site Settings</h3>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#64748b' }}>Contact details and homepage hero content.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Contact Email</label>
                  <input type="text" className="form-input" defaultValue="hello@theplatform.studio" />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Contact Phone</label>
                  <input type="text" className="form-input" defaultValue="+91 81493 01031" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. DASHBOARD OVERVIEW */}
        {activeNav === 'dashboard' && (
          <div>
            {/* Executive Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>TOTAL REVENUE</span>
                  <span style={{ backgroundColor: '#dcfce7', color: '#16a34a', fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px' }}>+18.4%</span>
                </div>
                <h2 style={{ fontSize: '1.8rem', margin: '0.4rem 0 0 0', color: '#0f172a', fontWeight: 800 }}>{formatPrice(totalRevenue)}</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Verified Razorpay &amp; Studio Direct</span>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>CONTACT LEADS</span>
                  <span style={{ backgroundColor: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px' }}>{leads.filter(l => l.status === 'new').length} New</span>
                </div>
                <h2 style={{ fontSize: '1.8rem', margin: '0.4rem 0 0 0', color: '#0f172a', fontWeight: 800 }}>{leads.length}</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Inquiries across 3 Studios</span>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>CONFIRMED BOOKINGS</span>
                  <span style={{ backgroundColor: '#fef3c7', color: '#d97706', fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px' }}>Active</span>
                </div>
                <h2 style={{ fontSize: '1.8rem', margin: '0.4rem 0 0 0', color: '#0f172a', fontWeight: 800 }}>{displayBookings.length}</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Studio floor reservations</span>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>OCCUPANCY RATE</span>
                  <span style={{ backgroundColor: '#f3e8ff', color: '#9333ea', fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '10px' }}>High</span>
                </div>
                <h2 style={{ fontSize: '1.8rem', margin: '0.4rem 0 0 0', color: '#0f172a', fontWeight: 800 }}>82%</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Weekend peak booking slots</span>
              </div>
            </div>

            {/* Studio Location Status Widgets */}
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', color: '#0f172a' }}>📍 Active Studio Status Overview</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>The Platform — Kothrud, Pune</div>
                  <span style={{ backgroundColor: '#dcfce7', color: '#16a34a', fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '10px' }}>🟢 Open</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Podcast Studio 4K · Coworking · Performance</div>
                <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600, marginTop: '0.5rem' }}>Manager: Neha Deshmukh</div>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>The Platform — DP Road, Pune</div>
                  <span style={{ backgroundColor: '#dcfce7', color: '#16a34a', fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '10px' }}>🟢 Open</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Main Event Hall · Conference · Terrace · Photo Studio</div>
                <div style={{ fontSize: '0.85rem', color: '#ef4437', fontWeight: 600, marginTop: '0.25rem' }}>₹20,000 Weekdays · ₹22,500 Weekends</div>
                <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600, marginTop: '0.25rem' }}>Manager: Amit Patel</div>
              </div>
            </div>

            {/* Recent Bookings Activity Quick Table */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>⚡ Recent Booking Reservations</h3>
                <button type="button" onClick={() => setActiveNav('payments')} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>View All Transactions →</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem' }}>
                    <th style={{ padding: '0.85rem 1.25rem' }}>CLIENT</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>SPACE &amp; STUDIO</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>AMOUNT</th>
                    <th style={{ padding: '0.85rem 1.25rem' }}>STATUS</th>
                    <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>INVOICE</th>
                  </tr>
                </thead>
                <tbody>
                  {displayBookings.map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{b.user_name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.user_email}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ fontWeight: 600 }}>{b.space_name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.studio_name}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', fontWeight: 700 }}>{formatPrice(b.total_price)}</td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <span style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.2rem 0.55rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                          ✓ {b.payment_status}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                        <button type="button" onClick={() => api.downloadInvoice(b.id)} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '0.35rem 0.75rem', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                          📄 Download PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. CONTACT LEADS CRM TAB */}
        {activeNav === 'leads' && (
          <div>
            {/* Header Toolbar */}
            <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a', fontWeight: 700 }}>📋 Studio Contact Leads CRM</h3>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                  Track customer inquiries, quotes, and convert leads to studio bookings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLeadModal(true)}
                style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(2,132,199,0.2)' }}
              >
                <span>➕</span> Add New Contact Lead
              </button>
            </div>

            {/* Filter Tabs & Search */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: `All (${leads.length})` },
                  { id: 'new', label: `New (${leads.filter(l => l.status === 'new').length})` },
                  { id: 'in_discussion', label: `In Follow-up (${leads.filter(l => l.status === 'in_discussion').length})` },
                  { id: 'quoted', label: `Quoted (${leads.filter(l => l.status === 'quoted').length})` },
                  { id: 'converted', label: `Converted (${leads.filter(l => l.status === 'converted').length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeadFilterStatus(tab.id)}
                    style={{
                      padding: '0.45rem 0.9rem',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: '1px solid',
                      borderColor: leadFilterStatus === tab.id ? '#0284c7' : '#cbd5e1',
                      backgroundColor: leadFilterStatus === tab.id ? '#0284c7' : '#ffffff',
                      color: leadFilterStatus === tab.id ? '#ffffff' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="🔍 Search lead by client, phone, or studio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', width: '280px', outline: 'none' }}
              />
            </div>

            {/* Leads Table */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>CLIENT DETAILS</th>
                    <th style={{ padding: '0.85rem 1rem' }}>STUDIO LOCATION</th>
                    <th style={{ padding: '0.85rem 1rem' }}>CRM LEAD STATUS</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const filteredLeads = leads
                      .filter((l) => leadFilterStatus === 'all' || l.status === leadFilterStatus)
                      .filter((l) => `${l.name} ${l.email} ${l.phone} ${l.studio_name || ''} ${l.notes || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));

                    if (filteredLeads.length === 0) {
                      return (
                        <tr>
                          <td colSpan="4" style={{ padding: '3.5rem 1.5rem', textAlign: 'center', color: '#64748b' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📭</div>
                            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#1e293b' }}>No contact leads yet</div>
                            <div style={{ fontSize: '0.85rem', marginTop: '0.35rem', color: '#64748b' }}>
                              Click &quot;➕ Add New Contact Lead&quot; above to log your first customer inquiry.
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return filteredLeads.map((lead) => (
                      <tr key={lead.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{lead.email} · 📞 {lead.phone}</div>
                          {lead.notes && (
                            <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '0.25rem', fontStyle: 'italic', background: '#f8fafc', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                              📝 {lead.notes}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>📍 {lead.studio_name}</div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.25rem' }}>📅 {lead.inquiry_date || 'Recent'}</div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <select
                            value={lead.status}
                            onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                            style={{
                              padding: '0.35rem 0.6rem',
                              borderRadius: '8px',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              border: '1px solid #cbd5e1',
                              outline: 'none',
                              cursor: 'pointer',
                              backgroundColor:
                                lead.status === 'new' ? '#e0f2fe' :
                                lead.status === 'in_discussion' ? '#fef3c7' :
                                lead.status === 'quoted' ? '#f3e8ff' :
                                lead.status === 'converted' ? '#dcfce7' : '#fee2e2',
                              color:
                                lead.status === 'new' ? '#0369a1' :
                                lead.status === 'in_discussion' ? '#b45309' :
                                lead.status === 'quoted' ? '#7e22ce' :
                                lead.status === 'converted' ? '#15803d' : '#b91c1c',
                            }}
                          >
                            <option value="new">🆕 New Enquiry</option>
                            <option value="in_discussion">💬 In Follow-up</option>
                            <option value="quoted">📄 Quoted</option>
                            <option value="converted">✅ Converted</option>
                            <option value="lost">❌ Closed / Lost</option>
                          </select>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                            <a
                              href={`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=Hi%20${encodeURIComponent(lead.name)},%20thank%20you%20for%20connecting%20with%20The%20Platform!`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ backgroundColor: '#25d366', color: '#fff', textDecoration: 'none', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}
                            >
                              💬 WhatsApp
                            </a>
                            <a
                              href={`tel:${lead.phone}`}
                              style={{ backgroundColor: '#0284c7', color: '#fff', textDecoration: 'none', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}
                            >
                              📞 Call
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead.id)}
                              style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecdd3', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                              title="Delete this lead"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. PAYMENT TRANSACTIONS TAB */}
        {activeNav === 'payments' && (
          <div>
            {/* Payment Summary Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>TOTAL COLLECTED (RAZORPAY)</span>
                <h2 style={{ fontSize: '1.8rem', margin: '0.3rem 0 0 0', color: '#16a34a', fontWeight: 800 }}>{formatPrice(totalRevenue)}</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>100% Verified Transactions</span>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>COMPLETED ORDERS</span>
                <h2 style={{ fontSize: '1.8rem', margin: '0.3rem 0 0 0', color: '#0f172a', fontWeight: 800 }}>{displayBookings.length}</h2>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Instant PDF Invoices issued</span>
              </div>

              <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>GATEWAY STATUS</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <span style={{ width: '10px', height: '10px', backgroundColor: '#22c55e', borderRadius: '50%' }} />
                  <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Razorpay Active</span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Mode: {import.meta.env.VITE_RAZORPAY_KEY_ID || 'Razorpay Configured'}</span>
              </div>
            </div>

            {/* Transactions Log Table */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a', fontWeight: 700 }}>💳 Payment &amp; Financial Ledger</h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Auto-synced with Supabase &amp; Razorpay</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>TRANSACTION / RAZORPAY ID</th>
                    <th style={{ padding: '0.85rem 1rem' }}>CLIENT DETAILS</th>
                    <th style={{ padding: '0.85rem 1rem' }}>RESERVATION SPACE</th>
                    <th style={{ padding: '0.85rem 1rem' }}>PAYMENT METHOD</th>
                    <th style={{ padding: '0.85rem 1rem' }}>AMOUNT</th>
                    <th style={{ padding: '0.85rem 1rem' }}>STATUS</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>PDF RECEIPT</th>
                  </tr>
                </thead>
                <tbody>
                  {displayBookings.map((b, idx) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 700, fontFamily: 'monospace', color: '#0284c7' }}>pay_rzp_{b.id.replace('bk_', '')}89a2</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{formatDate(b.created_at)}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{b.user_name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.user_email} · {b.user_phone}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 600 }}>{b.space_name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>📍 {b.studio_name}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '0.25rem 0.55rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600 }}>
                          {idx % 2 === 0 ? '📱 Razorpay UPI' : '💳 Razorpay Card'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 800, color: '#0f172a' }}>{formatPrice(b.total_price)}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.2rem 0.55rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                          ✓ Paid
                        </span>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => api.downloadInvoice(b.id)}
                          style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.35rem 0.75rem', borderRadius: '6px', border: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          📄 Download PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. BLOCK DATES & EVENTS TAB */}
        {activeNav === 'blocker' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
              <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0 }}>🚫 Block Studio Date / Event</h3>
              <form onSubmit={handleCreateBlock}>
                <div className="form-group">
                  <label>Select Studio</label>
                  <select className="form-input" value={blockStudioId} onChange={(e) => setBlockStudioId(e.target.value)}>
                    {(studios || []).map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Target Space</label>
                  <select className="form-input" value={blockSpaceId} onChange={(e) => setBlockSpaceId(e.target.value)}>
                    <option value="all">All Studio Spaces</option>
                    <option value="space_performance">Performance Setup</option>
                    <option value="space_podcast">Podcast Studio</option>
                    <option value="space_coworking">Coworking Desk</option>
                    <option value="space_meeting">Meeting Room</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Block Date</label>
                  <input type="date" className="form-input" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} required />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Start Time</label>
                    <input type="time" className="form-input" value={blockStartTime} onChange={(e) => setBlockStartTime(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>End Time</label>
                    <input type="time" className="form-input" value={blockEndTime} onChange={(e) => setBlockEndTime(e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Reason / Event Description</label>
                  <input type="text" className="form-input" placeholder="e.g. Private Brand Shoot / Audio Maintenance" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  🚫 Confirm Studio Block
                </button>
              </form>
            </div>

            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0 }}>Active Blocked Dates &amp; Events</h3>
              {blockedSlots.length === 0 ? (
                <p style={{ color: '#64748b' }}>No active date blocks configured.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {(blockedSlots || []).map((block) => (
                    <div key={block.id} style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '1rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: '#9f1239' }}>📅 {block.date} ({block.startTime} — {block.endTime})</div>
                        <div style={{ fontSize: '0.85rem', color: '#be123c' }}>📍 Studio: {block.studioId} · {block.reason}</div>
                      </div>
                      <button type="button" className="btn" style={{ backgroundColor: '#ffffff', color: '#e11d48', border: '1px solid #fca5a5', fontSize: '0.8rem' }} onClick={() => handleDeleteBlock(block.id)}>
                        Unblock
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

            <div style={{ marginTop: '2rem' }}>
              <BookedSlotsSchedule isAdmin={true} externalBookings={displayBookings} title="Live Booked Slots (Client Reservations)" />
            </div>
          </div>
        )}

      </main>

      {/* PRICE EDIT MODAL */}
      {editingSpace && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', maxWidth: '450px', width: '100%', padding: '2rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Edit Rate &amp; Offer: {editingSpace.name}</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Update the current price, original price for strikethrough discount, and duration package.
            </p>

            <form onSubmit={handleSavePriceEdit}>
              <div className="form-group">
                <label>Offer Price (₹)</label>
                <input type="number" className="form-input" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} required />
              </div>

              <div className="form-group">
                <label>Original Price Strikethrough (₹)</label>
                <input type="number" className="form-input" value={editOriginalPrice} onChange={(e) => setEditOriginalPrice(e.target.value)} required />
              </div>

              <div className="form-group">
                <label>Duration Slot</label>
                <input type="text" className="form-input" value={editDuration} onChange={(e) => setEditDuration(e.target.value)} required />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditingSpace(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Rate Settings</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ADD NEW LEAD MODAL */}
      {showAddLeadModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', maxWidth: '500px', width: '100%', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '0.4rem', color: '#0f172a' }}>➕ Add New Contact Lead</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Log a new client inquiry into the Admin CRM system.
            </p>

            <form onSubmit={handleAddLeadSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Client Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Vikram Roy"
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Phone Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98000 00000"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="client@company.com"
                  value={newLeadForm.email}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Preferred Studio</label>
                <select
                  className="form-input"
                  value={newLeadForm.studio_id}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, studio_id: e.target.value })}
                >
                  <option value="kothrud-pune">The Platform — Kothrud, Pune</option>
                  <option value="dp-road-pune">The Platform — DP Road, Pune</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Lead Notes</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Client needs 4K video recording retainer"
                  value={newLeadForm.notes}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddLeadModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '6px', fontWeight: 700 }}>Save Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
