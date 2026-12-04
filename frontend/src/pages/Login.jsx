import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function Login() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/spaces';
  const initialMode = searchParams.get('mode') || 'signup';

  const [mode, setMode] = useState(initialMode); // 'signup' or 'login'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { registerUser, loginUser } = useAuth();
  const navigate = useNavigate();

  const resetForm = () => {
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (!name.trim()) return setError('Please enter your full name');
      if (!email.includes('@')) return setError('Please enter a valid email address');
      if (phone.length < 10) return setError('Please enter a valid 10-digit phone number');
      if (password.length < 6) return setError('Password must be at least 6 characters');

      setLoading(true);
      try {
        await registerUser({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
        navigate(redirectPath);
      } catch (err) {
        setError(err.message || 'Registration failed');
      } finally {
        setLoading(false);
      }
    } else {
      if (!email.trim()) return setError('Please enter your email address or phone');
      if (!password) return setError('Please enter your password');

      setLoading(true);
      try {
        await loginUser({ email: email.trim(), password });
        navigate(redirectPath);
      } catch (err) {
        setError(err.message || 'Login failed. Check your credentials.');
      } finally {
        setLoading(false);
      }
    }
  };

  const isAdminRedirect = redirectPath.startsWith('/admin');

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <img src="/logo.png" alt="The Platform" className="logo-sm" />

        {isAdminRedirect && (
          <div style={{ backgroundColor: 'rgba(239, 68, 55, 0.12)', border: '1px solid var(--red)', borderRadius: '8px', padding: '0.6rem 0.85rem', marginBottom: '1.25rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--red)', fontWeight: 600 }}>
            🛡️ Admin Panel Access Required — Sign Up or Login below
          </div>
        )}

        <h2 className="display" style={{ textAlign: 'center', marginBottom: '0.25rem' }}>
          {mode === 'signup' ? (isAdminRedirect ? 'Create Admin Account' : 'Create Your Account') : 'Welcome Back'}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--gray-500)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          {mode === 'signup'
            ? 'Sign up to access bookings, admin panel & studio tools'
            : 'Sign in to access your bookings & manage studio passes'}
        </p>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Aarav Deshmukh"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>{mode === 'signup' ? 'Email Address' : 'Email or Phone'}</label>
            <input
              type={mode === 'signup' ? 'email' : 'text'}
              className="form-input"
              placeholder={mode === 'signup' ? 'you@email.com' : 'you@email.com or 10-digit mobile'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                className="form-input"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Processing...' : mode === 'signup' ? 'Sign Up & Continue' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--gray-300)' }}>
          {mode === 'signup' ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                className="btn btn-link"
                style={{ textDecoration: 'underline', fontWeight: 700, color: 'var(--red)', cursor: 'pointer', border: 'none', background: 'none', padding: 0 }}
                onClick={() => { setMode('login'); resetForm(); }}
              >
                Login
              </button>
            </span>
          ) : (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                className="btn btn-link"
                style={{ textDecoration: 'underline', fontWeight: 700, color: 'var(--red)', cursor: 'pointer', border: 'none', background: 'none', padding: 0 }}
                onClick={() => { setMode('signup'); resetForm(); }}
              >
                Sign Up
              </button>
            </span>
          )}
        </div>

        <div className="login-divider"><span>or</span></div>
        
        <GoogleLoginButton />
      </div>
    </div>
  );
}

