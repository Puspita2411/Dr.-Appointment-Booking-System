import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
      <div>
        <div style={{ fontSize: '6rem', marginBottom: '1rem' }}>🔍</div>
        <h1 style={{ marginBottom: '1rem' }}>404 — Page <span className="gradient-text">Not Found</span></h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.05rem' }}>The page you're looking for doesn't exist or has been moved.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">🏠 Go Home</Link>
          <Link to="/doctors" className="btn btn-outline">👨‍⚕️ Find Doctors</Link>
        </div>
      </div>
    </div>
  );
}
