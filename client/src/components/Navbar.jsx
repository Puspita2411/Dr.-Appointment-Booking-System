import React, { useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/api';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [dropdown, setDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDropdown(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'doctor') return '/doctor';
    return '/patient';
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">🏥</div>
          <span className="gradient-text">Dr.Appointment</span>
        </Link>

        <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? '✕' : '☰'}
        </button>

        <ul className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <li><NavLink to="/" end onClick={() => setMobileOpen(false)}>Home</NavLink></li>
          <li><NavLink to="/doctors" onClick={() => setMobileOpen(false)}>Find Doctors</NavLink></li>
          <li><NavLink to="/symptom-checker" onClick={() => setMobileOpen(false)}>Symptom AI</NavLink></li>
          {user && <li><NavLink to={getDashboardPath()} onClick={() => setMobileOpen(false)}>Dashboard</NavLink></li>}
        </ul>

        <div className="navbar-right">
          <button 
            onClick={toggleTheme} 
            className="theme-toggle-btn" 
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem',
              color: 'var(--text-primary)'
            }}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          
          {user ? (
            <div className="navbar-dropdown">
              <div className="navbar-avatar" onClick={() => setDropdown(!dropdown)} id="user-avatar-btn">
                {getInitials(user.name)}
              </div>
              {dropdown && (
                <div className="dropdown-menu" onClick={() => setDropdown(false)}>
                  <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.25rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  </div>
                  <button className="dropdown-item" onClick={() => navigate(getDashboardPath())}>
                    <span>📊</span> Dashboard
                  </button>
                  {user.role === 'patient' && (
                    <button className="dropdown-item" onClick={() => navigate('/patient/profile')}>
                      <span>👤</span> Profile
                    </button>
                  )}
                  <hr className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <span>🚪</span> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
