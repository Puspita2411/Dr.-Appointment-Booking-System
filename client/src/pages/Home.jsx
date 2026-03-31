import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { SPEC_ICONS, SPECIALIZATIONS } from '../utils/api';
import DoctorCard from '../components/DoctorCard';

const FEATURED_SPECS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Gynecologist',
  'Ophthalmologist', 'ENT Specialist', 'Dentist', 'Gastroenterologist'
];

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('');
  const [location, setLocation] = useState('');
  const [topDoctors, setTopDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dr. Appointment — Smart Booking System';
    api.get('/doctors?limit=4').then(({ data }) => {
      setTopDoctors(data.doctors || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (spec) params.set('spec', spec);
    if (location) params.set('location', location);
    navigate(`/doctors?${params.toString()}`);
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="container" style={{ width: '100%' }}>
          <div className="hero-content">
            <div className="hero-badge">
              <span>🤖</span> AI-Powered Healthcare Platform
            </div>
            <h1>
              Find & Book<br />
              <span className="gradient-text">Top Doctors</span><br />
              Instantly
            </h1>
            <p className="hero-desc">
              Connect with 500+ verified specialists. Our AI assistant helps you choose the right doctor based on your symptoms, location, and availability.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/doctors')}>
                🔍 Find a Doctor
              </button>
              <button className="btn btn-outline btn-lg" onClick={() => navigate('/symptom-checker')}>
                🩺 Check Symptoms
              </button>
              <button
                className="btn btn-lg"
                style={{ background: 'rgba(255,107,107,0.15)', color: 'var(--accent)', border: '1px solid rgba(255,107,107,0.3)' }}
                onClick={() => navigate('/doctors?emergency=true')}
              >
                🚨 Emergency
              </button>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">500+</div>
                <div className="hero-stat-label">Verified Doctors</div>
              </div>
              <div>
                <div className="hero-stat-value">50k+</div>
                <div className="hero-stat-label">Happy Patients</div>
              </div>
              <div>
                <div className="hero-stat-value">20+</div>
                <div className="hero-stat-label">Specializations</div>
              </div>
              <div>
                <div className="hero-stat-value">4.9★</div>
                <div className="hero-stat-label">Average Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating decorative elements */}
        <div style={{ position: 'absolute', top: '15%', right: '8%', opacity: 0.6, animation: 'fadeIn 1s ease 0.5s both' }}>
          <div className="glass-card" style={{ padding: '1rem 1.25rem', borderRadius: 12, width: 180 }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>❤️</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Cardiology</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Heart specialists available</div>
          </div>
        </div>
        <div style={{ position: 'absolute', top: '45%', right: '5%', opacity: 0.5, animation: 'fadeIn 1s ease 0.7s both' }}>
          <div className="glass-card" style={{ padding: '0.875rem 1.25rem', borderRadius: 12, width: 160 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>✓</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>Slot Booked!</div>
                <div style={{ color: 'var(--primary)', fontSize: '0.72rem' }}>9:00 AM · Dr. Sharma</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH CARD */}
      <div style={{ background: 'var(--bg-secondary)', padding: '1rem 0' }}>
        <div className="container">
          <div className="search-card">
            <h2>🔍 Find the Right Doctor</h2>
            <div className="search-grid">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Doctor / Hospital</label>
                <input
                  className="form-input"
                  placeholder="Search by name, hospital..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  id="search-input"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Specialization</label>
                <select className="form-select" value={spec} onChange={e => setSpec(e.target.value)} id="spec-select">
                  <option value="">All Specializations</option>
                  {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Location</label>
                <input
                  className="form-input"
                  placeholder="City (e.g. Mumbai)"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  id="location-input"
                />
              </div>
              <button className="btn btn-primary" onClick={handleSearch} id="search-btn">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SPECIALIZATIONS */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Browse by <span className="gradient-text">Specialization</span></h2>
          <p className="section-subtitle">Find the right specialist for your health needs with our AI-guided recommendations</p>
          <div className="grid-4" style={{ gap: '1rem' }}>
            {FEATURED_SPECS.map((spec, i) => (
              <div
                key={spec}
                className="spec-card"
                onClick={() => navigate(`/doctors?spec=${encodeURIComponent(spec)}`)}
                style={{ animationDelay: `${i * 0.05}s` }}
                id={`spec-${spec.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <span className="spec-icon">{SPEC_ICONS[spec] || '🩺'}</span>
                <div className="spec-name">{spec}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP DOCTORS */}
      <section className="section" style={{ paddingTop: 0, background: 'linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 100%)' }}>
        <div className="container">
          <h2 className="section-title">Top <span className="gradient-text">Doctors</span></h2>
          <p className="section-subtitle">Highly rated specialists trusted by thousands of patients</p>
          {loading ? (
            <div className="loader"><div className="spinner" /></div>
          ) : (
            <div className="grid-4">
              {topDoctors.map(d => <DoctorCard key={d._id} doctor={d} />)}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/doctors" className="btn btn-primary btn-lg">View All Doctors →</Link>
          </div>
        </div>
      </section>

      {/* AI FEATURES SECTION */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Powered by <span className="gradient-text">AI Intelligence</span></h2>
          <p className="section-subtitle">Our AI works round the clock to give you smarter healthcare decisions</p>
          <div className="grid-3">
            {[
              { icon: '🤖', title: 'AI MediBot', color: 'var(--primary)', desc: 'Chat 24/7 with our intelligent bot. Ask about symptoms, find doctors, get step-by-step booking guidance — all in natural language.' },
              { icon: '🩺', title: 'Symptom Checker', color: 'var(--secondary)', desc: 'Describe your symptoms and our AI instantly identifies possible conditions, severity level, and the ideal specialist to consult.' },
              { icon: '⭐', title: 'Smart Recommendations', color: 'var(--warning)', desc: 'AI ranks doctors by ratings, experience, availability, and match with your symptoms to suggest the perfect doctor for you.' },
            ].map(f => (
              <div key={f.title} className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{f.icon}</div>
                <h3 style={{ marginBottom: '0.75rem', color: f.color }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ background: 'var(--bg-secondary)', borderRadius: 0 }}>
        <div className="container">
          <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
          <p className="section-subtitle">Book your appointment in 4 simple steps</p>
          <div className="grid-4">
            {[
              { step: '01', icon: '🔍', title: 'Search', desc: 'Find doctors by specialization, location, or symptoms using AI assistance.' },
              { step: '02', icon: '👤', title: 'Choose', desc: 'Review doctor profiles, ratings, experience, and available time slots.' },
              { step: '03', icon: '📅', title: 'Book', desc: 'Select your preferred date and time. Confirm instantly online.' },
              { step: '04', icon: '✅', title: 'Consult', desc: 'Visit the doctor. Get your health issue diagnosed and treated.' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
                <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.25rem' }}>
                  <div style={{ width: 70, height: 70, borderRadius: '50%', background: 'var(--primary-light)', border: '2px solid rgba(0,212,170,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto' }}>{item.icon}</div>
                  <div style={{ position: 'absolute', top: -8, right: -8, background: 'var(--gradient-primary)', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: '#000' }}>{item.step}</div>
                </div>
                <h3 style={{ marginBottom: '0.5rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '4rem 3rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(0,212,170,0.08), rgba(123,97,255,0.08))' }}>
            <h2 style={{ marginBottom: '1rem' }}>Your Health Deserves the <span className="gradient-text">Best Care</span></h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.05rem' }}>Join 50,000+ patients who trust Dr.Appointment for their healthcare needs</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
              <Link to="/symptom-checker" className="btn btn-outline btn-lg">Try AI Symptom Checker</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
