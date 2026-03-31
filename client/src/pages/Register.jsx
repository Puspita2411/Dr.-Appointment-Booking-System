import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { SPECIALIZATIONS } from '../utils/api';
import toast from 'react-hot-toast';

export default function Register() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get('role') === 'doctor' ? 'doctor' : 'patient');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', gender: 'other', specialization: '', experience: '', fees: '', location: '', hospital: '', bio: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { ...form, role });
      login(data.user, data.token);
      toast.success(`Welcome, ${data.user.name}! 🎉`);
      if (role === 'doctor') navigate('/doctor');
      else navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--gradient-hero)' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏥</div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Create <span className="gradient-text">Account</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Join thousands of patients and doctors</p>
        </div>

        <div className="glass-card" style={{ padding: '2rem' }}>
          {/* Role Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-full)', padding: 4 }}>
            {['patient', 'doctor'].map(r => (
              <button key={r} onClick={() => setRole(r)}
                style={{ flex: 1, padding: '0.7rem', borderRadius: 'var(--radius-full)', border: 'none', background: role === r ? 'var(--gradient-primary)' : 'transparent', color: role === r ? '#000' : 'var(--text-muted)', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', transition: 'var(--transition)' }}
                id={`register-role-${r}`}
              >
                {r === 'patient' ? '🧑 Patient' : '👨‍⚕️ Doctor'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="Dr. John Doe" value={form.name} onChange={set('name')} required id="reg-name" />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="email@example.com" value={form.email} onChange={set('email')} required id="reg-email" />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required id="reg-password" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="9876543210" value={form.phone} onChange={set('phone')} id="reg-phone" />
              </div>
              {role === 'patient' && (
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={form.gender} onChange={set('gender')} id="reg-gender">
                    <option value="other">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              )}
              {role === 'doctor' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Specialization *</label>
                    <select className="form-select" value={form.specialization} onChange={set('specialization')} required id="reg-spec">
                      <option value="">Select specialization</option>
                      {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience (years) *</label>
                    <input className="form-input" type="number" placeholder="5" value={form.experience} onChange={set('experience')} required id="reg-exp" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Consultation Fee (₹) *</label>
                    <input className="form-input" type="number" placeholder="500" value={form.fees} onChange={set('fees')} required id="reg-fees" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location / City *</label>
                    <input className="form-input" placeholder="Mumbai" value={form.location} onChange={set('location')} required id="reg-location" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hospital / Clinic</label>
                    <input className="form-input" placeholder="Apollo Hospital" value={form.hospital} onChange={set('hospital')} id="reg-hospital" />
                  </div>
                </>
              )}
            </div>

            {role === 'doctor' && (
              <div className="form-group">
                <label className="form-label">Bio / About</label>
                <textarea className="form-textarea" placeholder="Tell patients about your experience, specialties..." value={form.bio} onChange={set('bio')} id="reg-bio" />
              </div>
            )}

            <button className="btn btn-primary w-full" type="submit" disabled={loading} id="register-submit-btn">
              {loading ? '⏳ Creating account...' : '✨ Create Account'}
            </button>
          </form>

          {role === 'doctor' && (
            <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              ℹ️ Doctor accounts need admin verification before appearing in searches. This usually takes 24 hours.
            </p>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
