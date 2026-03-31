import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { formatCurrency, formatDate, getInitials, renderStars, SPEC_ICONS } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function getNextDates() {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export default function DoctorProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const [tab, setTab] = useState('about');

  useEffect(() => {
    Promise.all([
      api.get(`/doctors/${id}`),
      api.get(`/reviews/${id}`)
    ]).then(([dRes, rRes]) => {
      setDoctor(dRes.data.doctor);
      setReviews(rRes.data.reviews || []);
      document.title = `${dRes.data.doctor.name} | Dr. Appointment`;
    }).finally(() => setLoading(false));
  }, [id]);

  const handleDateSelect = async (dateStr) => {
    setSelectedDate(dateStr);
    setSelectedSlot('');
    try {
      const { data } = await api.get(`/doctors/${id}/slots/${dateStr}`);
      setSlots(data.slots || []);
    } catch { setSlots([]); }
  };

  const handleBook = async (type = 'regular') => {
    if (!user) { toast.error('Please login to book appointment'); navigate('/login'); return; }
    if (user.role !== 'patient') { toast.error('Only patients can book appointments'); return; }
    if (!selectedDate || !selectedSlot) { toast.error('Please select date and time slot'); return; }
    setBooking(true);
    try {
      // Step 1: Create the appointment
      const { data } = await api.post('/appointments', {
        doctorId: id, date: selectedDate, timeSlot: selectedSlot, symptoms, type
      });

      // Step 2: Process payment (mock mode — instant confirmation)
      await api.post('/payment/mock-pay', { appointmentId: data.appointment._id });

      setBooked(true);
      toast.success('🎉 Appointment booked & payment confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loader" style={{ minHeight: '80vh' }}><div className="spinner" /></div>;
  if (!doctor) return <div className="container" style={{ padding: '3rem', textAlign: 'center' }}><h2>Doctor not found</h2></div>;

  const nextDates = getNextDates();

  return (
    <>
      {/* Profile Hero */}
      <div className="profile-hero">
        <div className="container">
          <div className="profile-header">
            <div className="profile-avatar">
              {doctor.profileImage ? <img src={doctor.profileImage} alt={doctor.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 20 }} /> : getInitials(doctor.name)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <h1 className="profile-name" style={{ margin: 0 }}>{doctor.name}</h1>
                {doctor.isVerified && <span className="badge badge-success">✓ Verified</span>}
              </div>
              <div className="profile-spec">{SPEC_ICONS[doctor.specialization]} {doctor.specialization}</div>
              <div className="profile-tags">
                <span className="badge badge-primary">🏥 {doctor.hospital || 'Private Practice'}</span>
                <span className="badge badge-secondary">📍 {doctor.location}</span>
                <span className="badge badge-warning">⏱️ {doctor.experience} years experience</span>
              </div>
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--warning)' }}>{renderStars(doctor.rating)}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{Number(doctor.rating).toFixed(1)} ({doctor.reviewCount} reviews)</div>
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--primary)' }}>{doctor.totalAppointments}+</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Patients treated</div>
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.75rem' }}>{formatCurrency(doctor.fees)}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Per consultation</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', alignItems: 'start' }}>
          {/* Left column */}
          <div>
            <div className="tabs">
              {['about', 'reviews'].map(t => (
                <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {t === 'about' ? '👤 About' : `⭐ Reviews (${reviews.length})`}
                </button>
              ))}
            </div>

            {tab === 'about' && (
              <div className="animate-fadeIn">
                {doctor.bio && (
                  <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '0.75rem' }}>About</h3>
                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{doctor.bio}</p>
                  </div>
                )}
                <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Availability</h3>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {(doctor.availableDays || []).map(day => (
                      <span key={day} className="badge badge-primary" style={{ padding: '0.4rem 0.75rem' }}>{day}</span>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>☀️</div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Morning</div>
                      <div style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{doctor.timing?.morning?.from} – {doctor.timing?.morning?.to}</div>
                    </div>
                    <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>🌆</div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Evening</div>
                      <div style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{doctor.timing?.evening?.from} – {doctor.timing?.evening?.to}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="animate-fadeIn">
                {reviews.length > 0 ? reviews.map(r => (
                  <div key={r._id} className="glass-card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>
                        {getInitials(r.patient?.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.patient?.name}</div>
                        <div style={{ color: 'var(--warning)', fontSize: '0.85rem' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                      </div>
                      <div style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.78rem' }}>{formatDate(r.createdAt)}</div>
                    </div>
                    {r.comment && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{r.comment}</p>}
                  </div>
                )) : (
                  <div className="empty-state">
                    <div className="empty-icon">⭐</div>
                    <div className="empty-title">No Reviews Yet</div>
                    <div className="empty-desc">Be the first to review this doctor</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Booking Card */}
          {booked ? (
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', position: 'sticky', top: '80px' }}>
              <div className="success-checkmark">✓</div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--success)' }}>Appointment Confirmed!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Your appointment with <strong>{doctor.name}</strong> is booked for {formatDate(selectedDate)} at {selectedSlot}.
              </p>
              <button className="btn btn-primary w-full" onClick={() => navigate('/patient')}>View My Appointments</button>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '1.5rem', position: 'sticky', top: '80px' }}>
              <h3 style={{ marginBottom: '1.25rem' }}>📅 Book Appointment</h3>

              <div className="form-group">
                <label className="form-label">Select Date</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  {nextDates.slice(0, 7).map(d => {
                    const dayName = DAYS[d.getDay()];
                    const isAvail = (doctor.availableDays || []).includes(dayName);
                    const dateStr = d.toISOString().split('T')[0];
                    return (
                      <button
                        key={dateStr}
                        onClick={() => isAvail && handleDateSelect(dateStr)}
                        style={{
                          padding: '0.5rem 0.625rem',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${selectedDate === dateStr ? 'var(--primary)' : 'var(--border-color)'}`,
                          background: selectedDate === dateStr ? 'var(--primary)' : isAvail ? 'var(--bg-card)' : 'transparent',
                          color: selectedDate === dateStr ? '#000' : isAvail ? 'var(--text-secondary)' : 'var(--text-muted)',
                          cursor: isAvail ? 'pointer' : 'not-allowed',
                          opacity: isAvail ? 1 : 0.4,
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          textAlign: 'center',
                          minWidth: 44,
                        }}
                      >
                        <div>{dayName.slice(0, 3)}</div>
                        <div>{d.getDate()}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="form-group animate-fadeInUp">
                  <label className="form-label">Available Slots</label>
                  {slots.length > 0 ? (
                    <div className="slot-grid">
                      {slots.map(slot => (
                        <div key={slot} className={`time-slot ${selectedSlot === slot ? 'selected' : ''}`} onClick={() => setSelectedSlot(slot)} id={`slot-${slot.replace(/\s|:/g, '-')}`}>
                          {slot}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--accent)', fontSize: '0.875rem', background: 'var(--accent-light)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)' }}>
                      No slots available for this date
                    </p>
                  )}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Symptoms / Reason (optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Describe your symptoms or reason for consultation..."
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                  style={{ minHeight: 80 }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-primary w-full"
                  onClick={() => handleBook('regular')}
                  disabled={booking || !selectedDate || !selectedSlot}
                  id="book-btn"
                >
                  {booking ? 'Booking...' : `Book — ${formatCurrency(doctor.fees)}`}
                </button>
              </div>
              <button
                className="btn btn-danger w-full mt-1"
                style={{ background: 'rgba(255,107,107,0.1)', color: 'var(--accent)', border: '1px solid rgba(255,107,107,0.3)' }}
                onClick={() => handleBook('emergency')}
                disabled={booking}
                id="emergency-book-btn"
              >
                🚨 Emergency Booking
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
