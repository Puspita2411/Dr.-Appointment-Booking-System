import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { formatDate, formatCurrency, getInitials } from '../../utils/api';
import toast from 'react-hot-toast';

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('schedule');
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    bio: user?.bio || '', fees: user?.fees || '',
    location: user?.location || '', hospital: user?.hospital || ''
  });

  useEffect(() => {
    document.title = 'Doctor Dashboard | Dr. Appointment';
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } catch { toast.error('Failed to load schedule'); }
    finally { setLoading(false); }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/appointments/${id}/complete`);
      toast.success('Marked as completed');
      fetchAppointments();
    } catch { toast.error('Failed'); }
  };

  const today = new Date().toDateString();
  const todayAppts = appointments.filter(a => new Date(a.date).toDateString() === today && a.status !== 'cancelled');
  const upcoming = appointments.filter(a => new Date(a.date) >= new Date() && a.status === 'confirmed');
  const totalRevenue = appointments.filter(a => a.paymentStatus === 'paid').reduce((sum, a) => sum + (a.fees || 0), 0);

  return (
    <div className="dashboard-layout">
      <div className="dashboard-sidebar">
        <div className="sidebar-profile">
          <div className="sidebar-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-name">{user?.name}</div>
          <div style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600 }}>{user?.specialization}</div>
          {user?.isVerified ? (
            <span className="badge badge-success" style={{ marginTop: '0.5rem' }}>✓ Verified</span>
          ) : (
            <span className="badge badge-warning" style={{ marginTop: '0.5rem' }}>⏳ Pending Verification</span>
          )}
        </div>
        <nav className="sidebar-nav">
          {[
            { icon: '📅', label: 'My Schedule', key: 'schedule' },
            { icon: '👤', label: 'My Profile', key: 'profile' },
          ].map(item => (
            <button key={item.label} className={`sidebar-nav-item ${view === item.key ? 'active' : ''}`} onClick={() => setView(item.key)}>
              <span className="sidebar-nav-icon">{item.icon}</span> {item.label}
            </button>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />
          <button className="sidebar-nav-item" onClick={() => { logout(); navigate('/'); }} style={{ color: 'var(--accent)' }}>
            <span className="sidebar-nav-icon">🚪</span> Logout
          </button>
        </nav>
      </div>

      <div className="dashboard-main">
        {view === 'schedule' && (
          <>
            <h2 style={{ marginBottom: '1.5rem' }}>My Schedule</h2>

            <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
              {[
                { icon: '📅', label: "Today's Patients", value: todayAppts.length, class: 'teal' },
                { icon: '⏳', label: 'Upcoming', value: upcoming.length, class: 'purple' },
                { icon: '👥', label: 'Total Patients', value: user?.totalAppointments || 0, class: 'yellow' },
                { icon: '💰', label: 'Total Earned', value: `₹${totalRevenue.toLocaleString()}`, class: 'red' },
              ].map(s => (
                <div key={s.label} className={`stat-card ${s.class}`}>
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-value" style={{ fontSize: s.label === 'Total Earned' ? '1.4rem' : '2rem' }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            <h3 style={{ marginBottom: '1rem' }}>📋 All Appointments</h3>
            {loading ? <div className="loader"><div className="spinner" /></div>
              : appointments.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📅</div>
                  <div className="empty-title">No appointments yet</div>
                  <div className="empty-desc">Patients will appear here once they book with you</div>
                </div>
              ) : appointments.map(appt => (
                <div key={appt._id} className="appointment-card">
                  <div className="appointment-avatar">{getInitials(appt.patient?.name)}</div>
                  <div className="appointment-info">
                    <div className="appointment-name">{appt.patient?.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{appt.patient?.email}</div>
                    <div className="appointment-date">📅 {formatDate(appt.date)} · ⏰ {appt.timeSlot} · {formatCurrency(appt.fees)}</div>
                    {appt.symptoms && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>🩺 {appt.symptoms.slice(0, 60)}...</div>}
                    {appt.type === 'emergency' && <span className="badge badge-danger" style={{ marginTop: 4 }}>🚨 Emergency</span>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                    <span className={`badge badge-${appt.status === 'confirmed' ? 'success' : appt.status === 'cancelled' ? 'danger' : appt.status === 'completed' ? 'primary' : 'warning'}`}>
                      {appt.status}
                    </span>
                    {appt.status === 'confirmed' && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleComplete(appt._id)}>Mark Complete</button>
                    )}
                  </div>
                </div>
              ))
            }
          </>
        )}

        {view === 'profile' && (
          <>
            <h2 style={{ marginBottom: '1.5rem' }}>My Profile</h2>
            <div className="glass-card" style={{ padding: '2rem', maxWidth: 600 }}>
              <div className="grid-2" style={{ gap: '1rem' }}>
                {[['name','Full Name','text'],['phone','Phone','tel'],['location','Location','text'],['hospital','Hospital','text'],['fees','Consultation Fee (₹)','number']].map(([key,label,type]) => (
                  <div key={key} className="form-group">
                    <label className="form-label">{label}</label>
                    <input type={type} className="form-input" value={profileForm[key]} onChange={e => setProfileForm(f => ({ ...f, [key]: e.target.value }))} />
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label className="form-label">Bio / About</label>
                <textarea className="form-textarea" value={profileForm.bio} onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))} />
              </div>
              <button className="btn btn-primary w-full" onClick={async () => {
                try {
                  await api.put(`/doctors/${user._id}`, profileForm);
                  toast.success('Profile updated!');
                } catch { toast.error('Failed'); }
              }}>💾 Save Profile</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
