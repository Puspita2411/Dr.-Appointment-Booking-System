import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getInitials, renderStars, formatCurrency, SPEC_ICONS } from '../utils/api';

export default function DoctorCard({ doctor }) {
  const navigate = useNavigate();

  return (
    <div className="doctor-card animate-fadeInUp" onClick={() => navigate(`/doctors/${doctor._id}`)}>
      <div className="doctor-card-header">
        <div className="doctor-avatar">
          {doctor.profileImage
            ? <img src={doctor.profileImage} alt={doctor.name} />
            : getInitials(doctor.name)}
        </div>
        <div>
          <div className="doctor-name">{doctor.name}</div>
          <div className="doctor-specialization">
            {SPEC_ICONS[doctor.specialization] || '🩺'} {doctor.specialization}
          </div>
          <div className="doctor-rating mt-1">
            <span className="stars">{renderStars(doctor.rating)}</span>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{Number(doctor.rating).toFixed(1)}</span>
            <span className="rating-count">({doctor.reviewCount})</span>
          </div>
        </div>
        {doctor.isVerified && <div className="verified-badge">✓ Verified</div>}
      </div>

      <div className="doctor-card-body">
        <div className="doctor-meta">
          <div className="doctor-meta-item">
            <span className="doctor-meta-icon">🏥</span>
            <span>{doctor.hospital || 'Private Practice'}</span>
          </div>
          <div className="doctor-meta-item">
            <span className="doctor-meta-icon">📍</span>
            <span>{doctor.location || 'India'}</span>
          </div>
          <div className="doctor-meta-item">
            <span className="doctor-meta-icon">⏱️</span>
            <span>{doctor.experience} yrs exp.</span>
          </div>
          <div className="doctor-meta-item">
            <span className="doctor-meta-icon">👥</span>
            <span>{doctor.totalAppointments}+ patients</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {(doctor.availableDays || []).slice(0, 3).map(day => (
            <span key={day} className="badge badge-primary" style={{ fontSize: '0.72rem' }}>{day.slice(0, 3)}</span>
          ))}
          {(doctor.availableDays || []).length > 3 && (
            <span className="badge badge-secondary" style={{ fontSize: '0.72rem' }}>+{doctor.availableDays.length - 3} more</span>
          )}
        </div>
      </div>

      <div className="doctor-card-footer">
        <div className="doctor-fee">
          {formatCurrency(doctor.fees)}
          <span>per consultation</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); navigate(`/doctors/${doctor._id}`); }}>
          Book Now
        </button>
      </div>
    </div>
  );
}
