import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { formatDate, formatCurrency, getInitials, SPEC_ICONS } from '../../utils/api';
import toast from 'react-hot-toast';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [view, setView] = useState('appointments'); // appointments | profile
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '', gender: user?.gender || 'other', address: user?.address || '', bloodGroup: user?.bloodGroup || '' });

  useEffect(() => {
    document.title = 'Patient Dashboard | Dr. Appointment';
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to cancel'); }
  };

  const handleReschedule = async () => {
    if (!rescheduleModal?.date || !rescheduleModal?.slot) { toast.error('Select date and time'); return; }
    try {
      await api.put(`/appointments/${rescheduleModal.id}/reschedule`, { date: rescheduleModal.date, timeSlot: rescheduleModal.slot });
      toast.success('Appointment rescheduled!');
      setRescheduleModal(null);
      fetchAppointments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleReview = async () => {
    try {
      await api.post('/reviews', { doctorId: reviewModal.doctorId, appointmentId: reviewModal.appointmentId, ...reviewData });
      toast.success('Review submitted! ⭐');
      setReviewModal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleProfileSave = async () => {
    try {
      await api.put('/auth/update-profile', profileForm);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
  };

  const now = new Date();
  const upcoming = appointments.filter(a => new Date(a.date) >= now && a.status !== 'cancelled');
  const past = appointments.filter(a => new Date(a.date) < now || a.status === 'completed');
  const cancelled = appointments.filter(a => a.status === 'cancelled');

  const displayList = activeTab === 'upcoming' ? upcoming : activeTab === 'past' ? past : cancelled;

  const SLOTS = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <div className="sidebar-profile">
          <div className="sidebar-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-name">{user?.name}</div>
          <div className="sidebar-role">Patient Account</div>
        </div>
        <nav className="sidebar-nav">
          {[
            { icon: '📅', label: 'My Appointments', key: 'appointments' },
            { icon: '👤', label: 'My Profile', key: 'profile' },
            { icon: '🔍', label: 'Find Doctors', action: () => navigate('/doctors') },
            { icon: '🩺', label: 'Symptom Checker', action: () => navigate('/symptom-checker') },
          ].map(item => (
            <button key={item.label} className={`sidebar-nav-item ${view === item.key ? 'active' : ''}`}
              onClick={item.action || (() => setView(item.key))}>
              <span className="sidebar-nav-icon">{item.icon}</span> {item.label}
            </button>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />
          <button className="sidebar-nav-item" onClick={() => { logout(); navigate('/'); }} style={{ color: 'var(--accent)' }}>
            <span className="sidebar-nav-icon">🚪</span> Logout
          </button>
        </nav>
      </div>

      {/* Main */}
      <div className="dashboard-main">
        {view === 'appointments' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>My Appointments</h2>
              <button className="btn btn-primary" onClick={() => navigate('/doctors')}>+ Book New</button>
            </div>

            {/* Stats row */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: '1.5rem' }}>
              {[
                { icon: '📅', label: 'Upcoming', value: upcoming.length, class: 'teal' },
                { icon: '✅', label: 'Completed', value: past.length, class: 'purple' },
                { icon: '❌', label: 'Cancelled', value: cancelled.length, class: 'red' },
              ].map(s => (
                <div key={s.label} className={`stat-card ${s.class}`}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="tabs">
              {[['upcoming', '📅 Upcoming', upcoming.length], ['past', '✅ Past', past.length], ['cancelled', '❌ Cancelled', cancelled.length]].map(([key, label, count]) => (
                <button key={key} className={`tab ${activeTab === key ? 'active' : ''}`} onClick={() => setActiveTab(key)}>
                  {label} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 4 }}>({count})</span>
                </button>
              ))}
            </div>

            {loading ? <div className="loader"><div className="spinner" /></div> : displayList.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📅</div>
                <div className="empty-title">No {activeTab} appointments</div>
                <div className="empty-desc">Book an appointment to get started</div>
                <button className="btn btn-primary" onClick={() => navigate('/doctors')}>Find Doctors</button>
              </div>
            ) : displayList.map(appt => (
              <div key={appt._id} className="appointment-card">
                <div className="appointment-avatar">{getInitials(appt.doctor?.name)}</div>
                <div className="appointment-info">
                  <div className="appointment-name">{appt.doctor?.name}</div>
                  <div className="appointment-spec">{SPEC_ICONS[appt.doctor?.specialization]} {appt.doctor?.specialization}</div>
                  <div className="appointment-date">📅 {formatDate(appt.date)} · ⏰ {appt.timeSlot} · {formatCurrency(appt.fees)}</div>
                  {appt.type === 'emergency' && <span className="badge badge-danger" style={{ marginTop: 4 }}>🚨 Emergency</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', alignItems: 'flex-end' }}>
                  <span className={`badge badge-${appt.status === 'confirmed' ? 'success' : appt.status === 'cancelled' ? 'danger' : appt.status === 'completed' ? 'primary' : 'warning'}`}>
                    {appt.status}
                  </span>
                  {appt.status === 'confirmed' && new Date(appt.date) >= now && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => setRescheduleModal({ id: appt._id, date: '', slot: '' })}>Reschedule</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleCancel(appt._id)}>Cancel</button>
                    </>
                  )}
                  {(appt.status === 'completed' || new Date(appt.date) < now) && (
                    <button className="btn btn-secondary btn-sm" onClick={() => setReviewModal({ appointmentId: appt._id, doctorId: appt.doctor?._id, doctorName: appt.doctor?.name })}>
                      ⭐ Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}

        {view === 'profile' && (
          <>
            <h2 style={{ marginBottom: '1.5rem' }}>My Profile</h2>
            <div className="glass-card" style={{ padding: '2rem', maxWidth: 600 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                  {getInitials(user?.name)}
                </div>
                <div>
                  <h3>{user?.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{user?.email}</p>
                </div>
              </div>
              <div className="grid-2" style={{ gap: '1rem' }}>
                {[['name', 'Full Name', 'text'], ['phone', 'Phone Number', 'tel'], ['address', 'Address', 'text']].map(([key, label, type]) => (
                  <div key={key} className="form-group">
                    <label className="form-label">{label}</label>
                    <input type={type} className="form-input" value={profileForm[key]} onChange={e => setProfileForm(f => ({ ...f, [key]: e.target.value }))} />
                  </div>
                ))}
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={profileForm.gender} onChange={e => setProfileForm(f => ({ ...f, gender: e.target.value }))}>
                    <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select className="form-select" value={profileForm.bloodGroup} onChange={e => setProfileForm(f => ({ ...f, bloodGroup: e.target.value }))}>
                    <option value="">Not specified</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>
              <button className="btn btn-primary w-full" onClick={handleProfileSave}>💾 Save Profile</button>
            </div>
          </>
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleModal && (
        <div className="modal-overlay" onClick={() => setRescheduleModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Reschedule Appointment</h3>
            <div className="form-group">
              <label className="form-label">New Date</label>
              <input type="date" className="form-input" min={new Date().toISOString().split('T')[0]}
                value={rescheduleModal.date} onChange={e => setRescheduleModal(m => ({ ...m, date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">New Time Slot</label>
              <select className="form-select" value={rescheduleModal.slot} onChange={e => setRescheduleModal(m => ({ ...m, slot: e.target.value }))}>
                <option value="">Select slot</option>
                {SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setRescheduleModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleReschedule}>Confirm Reschedule</button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="modal-overlay" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Rate Dr. {reviewModal.doctorName}</h3>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[1,2,3,4,5].map(r => (
                  <button key={r} onClick={() => setReviewData(d => ({ ...d, rating: r }))}
                    style={{ fontSize: '2rem', background: 'none', border: 'none', cursor: 'pointer', color: r <= reviewData.rating ? 'var(--warning)' : 'var(--border-color)', transition: 'var(--transition)' }}>
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comment (optional)</label>
              <textarea className="form-textarea" placeholder="Share your experience..." value={reviewData.comment} onChange={e => setReviewData(d => ({ ...d, comment: e.target.value }))} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setReviewModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleReview}>Submit Review ⭐</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
