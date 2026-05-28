import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/auth.css';

export default function SetupAdmin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const res = await api.post('/auth/setup-admin', form);
      localStorage.setItem('token', res.data.token);
      setSuccess('Admin account created!');
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) { setError(err.response?.data?.message || 'Setup failed'); }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-button">
        <span>←</span> Back to Home
      </Link>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-badge">💻</div>
          <h1>Initial Setup</h1>
          <p>CS Department Admin Setup</p>
          <span className="logo-subtitle">Create the administrator account</span>
        </div>
        <div className="alert alert-info" style={{ marginBottom: 20 }}>
          This page is only accessible once — when no admin exists yet.
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-control" value={form.firstName} onChange={set('firstName')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-control" value={form.lastName} onChange={set('lastName')} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input className="form-control" type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle">
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 8 }}>
            Create Admin Account
          </button>
        </form>
        <div className="auth-links">
          <p>
            <Link to="/login" className="link-primary">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
