import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🏥</div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.2rem' }}>
                <span className="gradient-text">Dr.Appointment</span>
              </span>
            </div>
            <p className="footer-brand-desc">Your trusted AI-powered healthcare platform. Find the right doctor, book instantly, and get smart health guidance 24/7.</p>
          </div>

          <div>
            <h4 className="footer-title">Services</h4>
            <ul className="footer-links">
              <li><Link to="/doctors">Find Doctors</Link></li>
              <li><Link to="/symptom-checker">Symptom Checker</Link></li>
              <li><Link to="/register">Patient Registration</Link></li>
              <li><Link to="/register?role=doctor">Doctor Registration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Specializations</h4>
            <ul className="footer-links">
              <li><Link to="/doctors?spec=Cardiologist">Cardiologist</Link></li>
              <li><Link to="/doctors?spec=Neurologist">Neurologist</Link></li>
              <li><Link to="/doctors?spec=Dermatologist">Dermatologist</Link></li>
              <li><Link to="/doctors?spec=Pediatrician">Pediatrician</Link></li>
              <li><Link to="/doctors?spec=Orthopedist">Orthopedist</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Contact</h4>
            <ul className="footer-links">
              <li><a href="#">📞 +91 98765 43210</a></li>
              <li><a href="#">📧 support@drappointment.com</a></li>
              <li><a href="#">📍 New Delhi, India</a></li>
              <li><a href="#">⏰ 24/7 Support</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Dr.Appointment. All rights reserved.</p>
          <p>Built with ❤️ for better healthcare access</p>
        </div>
      </div>
    </footer>
  );
}
