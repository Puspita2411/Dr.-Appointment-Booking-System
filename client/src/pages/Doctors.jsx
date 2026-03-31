import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { SPECIALIZATIONS } from '../utils/api';
import DoctorCard from '../components/DoctorCard';

export default function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [spec, setSpec] = useState(searchParams.get('spec') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');

  // Autocomplete states
  const [allDocCache, setAllDocCache] = useState([]);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  
  const searchRef = useRef(null);
  const locRef = useRef(null);

  useEffect(() => {
    document.title = 'Find Doctors | Dr. Appointment';
    fetchDoctors();
    
    // Fetch all for autocomplete offline cache (since DB is small for this project)
    api.get('/doctors', { params: { limit: 100 } })
      .then(res => setAllDocCache(res.data.doctors || []))
      .catch(err => console.error(err));
      
    // Handle outside clicks
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearchSuggestions(false);
      if (locRef.current && !locRef.current.contains(e.target)) setShowLocationSuggestions(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchParams]);

  // Autocompletion logic for Search Name/Hospital
  useEffect(() => {
    if (search.length > 0) {
      const query = search.toLowerCase();
      const matches = allDocCache.filter(d => 
        d.name.toLowerCase().includes(query) || 
        d.hospital.toLowerCase().includes(query) ||
        d.specialization.toLowerCase().includes(query)
      );
      // Get unique names and hospitals
      const suggestions = [];
      matches.forEach(d => {
        if (d.name.toLowerCase().includes(query) && !suggestions.includes(d.name)) suggestions.push(d.name);
        if (d.hospital.toLowerCase().includes(query) && !suggestions.includes(d.hospital)) suggestions.push(d.hospital);
      });
      setSearchSuggestions(suggestions.slice(0, 5)); // show top 5
    } else {
      setSearchSuggestions([]);
    }
  }, [search, allDocCache]);

  // Autocompletion logic for Location
  useEffect(() => {
    if (location.length > 0) {
      const query = location.toLowerCase();
      const uniqueLocs = [...new Set(allDocCache.map(d => d.location))];
      const matches = uniqueLocs.filter(loc => loc.toLowerCase().includes(query));
      setLocationSuggestions(matches.slice(0, 5));
    } else {
      setLocationSuggestions([]);
    }
  }, [location, allDocCache]);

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

  const applyFilters = (overrides = {}) => {
    const p = {};
    const finalSearch = overrides.search !== undefined ? overrides.search : search;
    const finalSpec = overrides.spec !== undefined ? overrides.spec : spec;
    const finalLocation = overrides.location !== undefined ? overrides.location : location;
    
    if (finalSearch) p.search = finalSearch;
    if (finalSpec) p.spec = finalSpec;
    if (finalLocation) p.location = finalLocation;
    
    setSearchParams(p);
  };

  const handleSearch = () => applyFilters();

  const handleSelectSearchSuggestion = (val) => {
    setSearch(val);
    setShowSearchSuggestions(false);
    applyFilters({ search: val });
  };

  const handleSelectLocationSuggestion = (val) => {
    setLocation(val);
    setShowLocationSuggestions(false);
    applyFilters({ location: val });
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
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', overflow: 'visible' }}>
          <div className="search-grid">
            
            <div className="search-input-wrapper" ref={searchRef}>
              <input 
                className="form-input" 
                placeholder="Search name, hospital..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                onFocus={() => setShowSearchSuggestions(true)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()} 
                id="doctor-search" 
              />
              {showSearchSuggestions && searchSuggestions.length > 0 && (
                <div className="suggestions-dropdown">
                  {searchSuggestions.map((sug, i) => (
                    <div key={i} className="suggestion-item" onClick={() => handleSelectSearchSuggestion(sug)}>
                      {sug}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <select className="form-select" value={spec} onChange={e => { setSpec(e.target.value); applyFilters({ spec: e.target.value }); }} id="spec-filter">
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <div className="search-input-wrapper" ref={locRef}>
              <input 
                className="form-input" 
                placeholder="Location (city)" 
                value={location} 
                onChange={e => setLocation(e.target.value)} 
                onFocus={() => setShowLocationSuggestions(true)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                id="location-filter" 
              />
              {showLocationSuggestions && locationSuggestions.length > 0 && (
                <div className="suggestions-dropdown">
                  {locationSuggestions.map((sug, i) => (
                    <div key={i} className="suggestion-item" onClick={() => handleSelectLocationSuggestion(sug)}>
                      {sug}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSearch} id="apply-filters-btn">Search</button>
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
