import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import '../styles/auth.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', role: 'registrar', studentId: '', employeeId: '', contactNumber: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      setSuccess('Registration successful! Your account is pending admin approval.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-button">
        <span>←</span> Back to Home
      </Link>
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <div className="logo-badge">💻</div>
          <h1>Create Account</h1>
          <p>CS Department Registration</p>
          <span className="logo-subtitle">Register as Registrar or Instructor</span>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Register As</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['registrar', 'instructor'].map(r => (
                <label key={r} style={{ flex: 1, cursor: 'pointer' }}>
                  <div onClick={() => setForm({ ...form, role: r })} style={{
                    padding: '10px', textAlign: 'center', borderRadius: 8, border: '1px solid',
                    borderColor: form.role === r ? 'var(--primary)' : 'var(--border)',
                    background: form.role === r ? 'var(--primary-glow)' : 'var(--bg)',
                    color: form.role === r ? 'var(--primary)' : 'var(--text2)',
                    fontWeight: 600, fontSize: 13, textTransform: 'capitalize'
                  }}>{r === 'registrar' ? '📋' : '👨‍🏫'} {r}</div>
                </label>
              ))}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-control" value={form.firstName} onChange={set('firstName')} required placeholder="Juan" />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-control" value={form.lastName} onChange={set('lastName')} required placeholder="Dela Cruz" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" type="email" value={form.email} onChange={set('email')} required placeholder="your@email.com" />
          </div>
          {form.role === 'registrar' && (
            <div className="form-group">
              <label className="form-label">Employee ID</label>
              <input className="form-control" value={form.employeeId} onChange={set('employeeId')} placeholder="e.g. EMP-001" />
            </div>
          )}
          {form.role === 'instructor' && (
            <div className="form-group">
              <label className="form-label">Employee ID</label>
              <input className="form-control" value={form.employeeId} onChange={set('employeeId')} placeholder="e.g. EMP-001" />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Contact Number</label>
            <input className="form-control" value={form.contactNumber} onChange={set('contactNumber')} placeholder="09XX-XXX-XXXX" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')} required placeholder="Min 6 chars" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} 
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={set('confirmPassword')} required placeholder="Repeat password" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }} disabled={loading}>
            {loading ? 'Registering...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text2)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
