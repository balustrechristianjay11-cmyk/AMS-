import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'instructor') navigate('/instructor');
      else if (user.role === 'registrar') navigate('/admin');
      else navigate('/student');
    } catch (err) {
      setPassword('');
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      console.error('Login error:', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-button">
        <span>←</span> Back to Home
      </Link>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-badge">💻</div>
          <h1>AMS</h1>
          <p>Computer Science Department</p>
          <span className="logo-subtitle">Academic Monitoring System</span>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              className="form-control" 
              type="email" 
              placeholder="your@email.com"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              autoComplete="email" 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                className="form-control" 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
                autoComplete="current-password" 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="password-toggle"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 8, fontSize: 16 }} 
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{width:16,height:16,borderWidth:2}} /> 
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        <div className="auth-links">
          <p>
            Don't have an account? <Link to="/register" className="link-primary">Register here</Link>
          </p>
          <p>
            First time? <Link to="/setup" className="link-primary">Set up admin account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
