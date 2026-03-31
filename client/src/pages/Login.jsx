import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', role: 'patient' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.user, data.token);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'doctor') navigate('/doctor');
      else navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--gradient-hero)' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏥</div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Welcome <span className="gradient-text">Back</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to your account</p>
        </div>

        <div className="glass-card" style={{ padding: '2rem' }}>
          {/* Role Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-full)', padding: 4 }}>
            {['patient', 'doctor', 'admin'].map(r => (
              <button key={r} onClick={() => setForm(f => ({ ...f, role: r }))}
                style={{
                  flex: 1, padding: '0.6rem', borderRadius: 'var(--radius-full)', border: 'none',
                  background: form.role === r ? 'var(--gradient-primary)' : 'transparent',
                  color: form.role === r ? '#000' : 'var(--text-muted)', fontWeight: 700,
                  fontSize: '0.82rem', cursor: 'pointer', transition: 'var(--transition)', textTransform: 'capitalize'
                }}
                id={`role-${r}-btn`}
              >
                {r === 'patient' ? '🧑' : r === 'doctor' ? '👨‍⚕️' : '⚙️'} {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="your@email.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required id="login-email" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required id="login-password" />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} id="login-submit-btn" style={{ marginTop: '0.5rem' }}>
              {loading ? '⏳ Signing in...' : '🔑 Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--primary)' }}>Demo credentials:</strong><br />
            👑 Admin: admin@drappointment.com / admin123<br />
            🧑 Patient: patient@test.com / patient123<br />
            👨‍⚕️ Doctor: rajesh@doc.com / doctor123
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create Account</Link>
        </p>
      </div>
    </div>
  );
}
