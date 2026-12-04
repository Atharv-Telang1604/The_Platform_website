import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', companyName: '', gstin: '', address: '', city: 'Pune', state: 'Maharashtra', pincode: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const { user, isAuthenticated, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { navigate('/login'); return; }
    const bd = user?.billingDetails || {};
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      companyName: bd.companyName || '',
      gstin: bd.gstin || '',
      address: bd.address || '',
      city: bd.city || 'Pune',
      state: bd.state || 'Maharashtra',
      pincode: bd.pincode || '',
    });
    setLoading(false);
  }, [user, isAuthenticated, authLoading, navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.updateProfile({
        name: form.name,
        phone: form.phone,
        billingDetails: {
          companyName: form.companyName,
          gstin: form.gstin,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
      });
      const token = localStorage.getItem('token');
      login(token, res.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-spinner" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <>
      <div className="page-header">
        <span className="overline">Your Account</span>
        <h1 className="display">Profile</h1>
      </div>
      <section className="section" style={{ paddingTop: 0, maxWidth: '600px' }}>
        <form className="login-card" onSubmit={handleSave} style={{ margin: '0 auto' }}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="form-input" value={form.email} disabled />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <h3 className="display" style={{ margin: '1.5rem 0 1rem', fontSize: '1.2rem' }}>Billing Details</h3>
          <div className="form-group">
            <label>Company Name</label>
            <input className="form-input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>GSTIN</label>
            <input className="form-input" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input className="form-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Pincode</label>
              <input className="form-input" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
            </div>
          </div>
          {message && <p className={message.includes('success') ? 'form-success' : 'form-error'}>{message}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </section>
    </>
  );
}
