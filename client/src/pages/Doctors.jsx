import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { SPECIALIZATIONS } from '../utils/api';
import DoctorCard from '../components/DoctorCard';

export default function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [spec, setSpec] = useState(searchParams.get('spec') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');

  useEffect(() => {
    document.title = 'Find Doctors | Dr. Appointment';
    fetchDoctors();
  }, [searchParams]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchParams.get('search')) params.search = searchParams.get('search');
      if (searchParams.get('spec')) params.specialization = searchParams.get('spec');
      if (searchParams.get('location')) params.location = searchParams.get('location');
      params.limit = 12;
      const { data } = await api.get('/doctors', { params });
      setDoctors(data.doctors || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const p = {};
    if (search) p.search = search;
    if (spec) p.spec = spec;
    if (location) p.location = location;
    setSearchParams(p);
  };

  const clearFilters = () => {
    setSearch(''); setSpec(''); setLocation('');
    setSearchParams({});
  };

  const activeSpec = searchParams.get('spec');

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Find <span className="gradient-text">Doctors</span></h1>
          <p>Browse through our verified specialists and book an appointment instantly</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '3rem' }}>
        {/* Filters */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div className="search-grid">
            <input className="form-input" placeholder="Search name, hospital..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} id="doctor-search" />
            <select className="form-select" value={spec} onChange={e => setSpec(e.target.value)} id="spec-filter">
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input className="form-input" placeholder="Location (city)" value={location} onChange={e => setLocation(e.target.value)} id="location-filter" />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSearch} id="apply-filters-btn">Filter</button>
              <button className="btn btn-outline" onClick={clearFilters}>✕</button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {(activeSpec || searchParams.get('search') || searchParams.get('location')) && (
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Active filters:</span>
            {activeSpec && <span className="badge badge-primary">{activeSpec} ✕</span>}
            {searchParams.get('search') && <span className="badge badge-secondary">"{searchParams.get('search')}" ✕</span>}
            {searchParams.get('location') && <span className="badge badge-warning">{searchParams.get('location')} ✕</span>}
          </div>
        )}

        {/* Results count */}
        {!loading && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Showing <strong style={{ color: 'var(--primary)' }}>{doctors.length}</strong> of {total} doctors
          </p>
        )}

        {/* Doctor Grid */}
        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : doctors.length > 0 ? (
          <div className="grid-3">
            {doctors.map(d => <DoctorCard key={d._id} doctor={d} />)}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No Doctors Found</div>
            <div className="empty-desc">Try adjusting your search filters</div>
            <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
          </div>
        )}
      </div>
    </>
  );
}
