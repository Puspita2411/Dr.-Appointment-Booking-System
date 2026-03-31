import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { formatDate, formatCurrency, getInitials, SPEC_ICONS } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [view, setView] = useState('overview');
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Admin Panel | Dr. Appointment';
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, doctorsRes, usersRes, apptRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/doctors'),
        api.get('/admin/users'),
        api.get('/admin/appointments'),
      ]);
      setStats(statsRes.data.stats);
      setDoctors(doctorsRes.data.doctors || []);
      setUsers(usersRes.data.users || []);
      setAppointments(apptRes.data.appointments || []);
    } catch { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  const verifyDoctor = async (id) => {
    try {
      await api.put(`/admin/doctors/${id}/verify`);
      toast.success('Doctor verified!');
      loadData();
    } catch { toast.error('Failed'); }
  };

  const deleteDoctor = async (id) => {
    if (!window.confirm('Remove this doctor?')) return;
    try {
      await api.delete(`/admin/doctors/${id}`);
      toast.success('Doctor removed');
      loadData();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="dashboard-layout">
      <div className="dashboard-sidebar">
        <div className="sidebar-profile">
          <div className="sidebar-avatar" style={{ background: 'linear-gradient(135deg, #7b61ff, #ff6b6b)' }}>⚙️</div>
          <div className="sidebar-name">Admin Panel</div>
          <div className="sidebar-role">{user?.email}</div>
        </div>
        <nav className="sidebar-nav">
          {[
            { icon: '📊', label: 'Overview', key: 'overview' },
            { icon: '👨‍⚕️', label: 'Manage Doctors', key: 'doctors' },
            { icon: '🧑', label: 'Manage Users', key: 'users' },
            { icon: '📅', label: 'All Appointments', key: 'appointments' },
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
        {loading ? <div className="loader"><div className="spinner" /></div> : (
          <>
            {view === 'overview' && stats && (
              <>
                <h2 style={{ marginBottom: '1.5rem' }}>📊 System Overview</h2>
                <div className="stats-grid">
                  {[
                    { icon: '🧑', label: 'Total Patients', value: stats.totalPatients, class: 'teal' },
                    { icon: '👨‍⚕️', label: 'Active Doctors', value: stats.totalDoctors, class: 'purple' },
                    { icon: '📅', label: 'Total Bookings', value: stats.totalAppointments, class: 'yellow' },
                    { icon: '💰', label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString() || 0}`, class: 'red' },
                  ].map(s => (
                    <div key={s.label} className={`stat-card ${s.class}`}>
                      <div className="stat-icon">{s.icon}</div>
                      <div className="stat-value" style={{ fontSize: s.label === 'Total Revenue' ? '1.3rem' : '2rem' }}>{s.value}</div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>

                {stats.pendingDoctors > 0 && (
                  <div style={{ background: 'rgba(255,217,61,0.1)', border: '1px solid rgba(255,217,61,0.3)', borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--warning)' }}>⚠️ <strong>{stats.pendingDoctors}</strong> doctor(s) pending verification</span>
                    <button className="btn btn-sm" style={{ background: 'var(--warning)', color: '#000', fontWeight: 700 }} onClick={() => setView('doctors')}>
                      Review Now
                    </button>
                  </div>
                )}

                <h3 style={{ marginBottom: '1rem' }}>Recent Appointments</h3>
                {appointments.slice(0, 5).map(appt => (
                  <div key={appt._id} className="appointment-card">
                    <div className="appointment-avatar">{getInitials(appt.patient?.name)}</div>
                    <div className="appointment-info">
                      <div className="appointment-name">{appt.patient?.name} → Dr. {appt.doctor?.name}</div>
                      <div className="appointment-spec">{SPEC_ICONS[appt.doctor?.specialization]} {appt.doctor?.specialization}</div>
                      <div className="appointment-date">{formatDate(appt.date)}</div>
                    </div>
                    <span className={`badge badge-${appt.status === 'confirmed' ? 'success' : appt.status === 'cancelled' ? 'danger' : 'primary'}`}>{appt.status}</span>
                  </div>
                ))}
              </>
            )}

            {view === 'doctors' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2>👨‍⚕️ Manage Doctors ({doctors.length})</h2>
                </div>
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>Specialization</th>
                        <th>Location</th>
                        <th>Fees</th>
                        <th>Rating</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doctors.map(doc => (
                        <tr key={doc._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{getInitials(doc.name)}</div>
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{doc.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ color: 'var(--primary)' }}>{SPEC_ICONS[doc.specialization]} {doc.specialization}</td>
                          <td>{doc.location || '—'}</td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(doc.fees)}</td>
                          <td>{'★'.repeat(Math.round(doc.rating))} {Number(doc.rating).toFixed(1)}</td>
                          <td>
                            {doc.isVerified
                              ? <span className="badge badge-success">✓ Verified</span>
                              : <span className="badge badge-warning">⏳ Pending</span>}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              {!doc.isVerified && (
                                <button className="btn btn-sm btn-primary" onClick={() => verifyDoctor(doc._id)}>Verify</button>
                              )}
                              <button className="btn btn-sm btn-danger" onClick={() => deleteDoctor(doc._id)}>Remove</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {view === 'users' && (
              <>
                <h2 style={{ marginBottom: '1.5rem' }}>🧑 Manage Users ({users.length})</h2>
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Patient</th><th>Email</th><th>Phone</th><th>Gender</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u._id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--secondary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--secondary)' }}>{getInitials(u.name)}</div>
                              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</span>
                            </div>
                          </td>
                          <td>{u.email}</td>
                          <td>{u.phone || '—'}</td>
                          <td style={{ textTransform: 'capitalize' }}>{u.gender || '—'}</td>
                          <td>{formatDate(u.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {view === 'appointments' && (
              <>
                <h2 style={{ marginBottom: '1.5rem' }}>📅 All Appointments ({appointments.length})</h2>
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Fees</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {appointments.map(appt => (
                        <tr key={appt._id}>
                          <td style={{ fontWeight: 600 }}>{appt.patient?.name}</td>
                          <td>
                            <div style={{ color: 'var(--primary)', fontWeight: 600 }}>{appt.doctor?.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{appt.doctor?.specialization}</div>
                          </td>
                          <td>{formatDate(appt.date)}</td>
                          <td>{appt.timeSlot}</td>
                          <td style={{ fontWeight: 700 }}>{formatCurrency(appt.fees)}</td>
                          <td><span className={`badge badge-${appt.status === 'confirmed' ? 'success' : appt.status === 'cancelled' ? 'danger' : appt.status === 'completed' ? 'primary' : 'warning'}`}>{appt.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
