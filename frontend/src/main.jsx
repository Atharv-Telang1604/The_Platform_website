import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, sans-serif', color: '#1e293b' }}>
          <h2 style={{ color: '#ef4437', fontSize: '1.5rem', fontWeight: 800 }}>System Notice</h2>
          <p style={{ margin: '0.5rem 0 1rem 0', color: '#64748b' }}>A temporary interface event occurred. Please reload to refresh the view.</p>
          
          {this.state.error && (
            <div style={{ margin: '1rem auto 1.5rem auto', padding: '0.85rem 1.25rem', backgroundColor: '#fef2f2', border: '1px solid #fecdd3', borderRadius: '8px', color: '#9f1239', fontSize: '0.85rem', fontFamily: 'monospace', maxWidth: '600px', textAlign: 'left', overflowX: 'auto' }}>
              <strong>Error Details:</strong> {this.state.error.toString()}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); }}
              style={{ padding: '0.6rem 1.2rem', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              Try Again
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                localStorage.clear();
                window.location.href = '/admin';
              }}
              style={{ padding: '0.6rem 1.2rem', backgroundColor: '#475569', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              Reset Session &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
