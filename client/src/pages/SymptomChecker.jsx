import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SPEC_ICONS } from '../utils/api';
import DoctorCard from '../components/DoctorCard';

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const EXAMPLE_SYMPTOMS = [
    'headache and dizziness', 'chest pain and shortness of breath',
    'skin rash and itching', 'stomach pain and nausea', 'joint pain and swelling',
    'anxiety and insomnia', 'fever and cough', 'back pain'
  ];

  const checkSymptoms = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.post('/ai/symptom-check', { symptoms });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const getSeverityColor = (sev) => sev === 'high' ? 'var(--accent)' : sev === 'moderate' ? 'var(--warning)' : 'var(--success)';
  const getSeverityIcon = (sev) => sev === 'high' ? '🔴' : sev === 'moderate' ? '🟡' : '🟢';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '2.5rem' }}>🩺</div>
            <div>
              <h1>AI <span className="gradient-text">Symptom Checker</span></h1>
              <p>Describe your symptoms and our AI will suggest the right specialist</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <span className="badge badge-primary">🤖 AI-Powered</span>
            <span className="badge badge-secondary">Instant Results</span>
            <span className="badge badge-warning">⚠️ Not a medical diagnosis</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '4rem' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          {/* Input Card */}
          <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.375rem' }}>Describe Your Symptoms</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              Be as specific as possible. For example: "I have a severe headache, dizziness, and nausea since yesterday"
            </p>
            <textarea
              className="form-textarea"
              style={{ minHeight: 120, marginBottom: '1rem' }}
              placeholder="Type your symptoms here... e.g., headache, chest pain, fever, rash..."
              value={symptoms}
              onChange={e => setSymptoms(e.target.value)}
              id="symptoms-input"
            />

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Try:</span>
              {EXAMPLE_SYMPTOMS.slice(0, 4).map(ex => (
                <button key={ex} onClick={() => setSymptoms(ex)} style={{ padding: '0.3rem 0.75rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'var(--transition)' }}>{ex}</button>
              ))}
            </div>

            <button className="btn btn-primary w-full btn-lg" onClick={checkSymptoms} disabled={loading || !symptoms.trim()} id="check-symptoms-btn">
              {loading ? '⏳ Analyzing symptoms...' : '🔍 Check Symptoms'}
            </button>
          </div>

          {/* Result */}
          {loading && (
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: 'var(--text-secondary)' }}>AI is analyzing your symptoms...</p>
            </div>
          )}

          {result && !loading && (
            <div className="animate-fadeInUp">
              {/* Main Result */}
              <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1rem', borderColor: getSeverityColor(result.severity), borderWidth: 1.5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '2.5rem' }}>{getSeverityIcon(result.severity)}</div>
                  <div>
                    <h3 style={{ marginBottom: '0.25rem' }}>Analysis Result</h3>
                    <span className="badge" style={{ background: `${getSeverityColor(result.severity)}20`, color: getSeverityColor(result.severity) }}>
                      {result.severity?.toUpperCase()} SEVERITY
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Possible Condition</div>
                    <div style={{ fontWeight: 700 }}>{result.primaryCondition || 'Consult a General Physician'}</div>
                  </div>
                  <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Recommended Specialist</div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {SPEC_ICONS[result.recommendedSpecialty]} {result.recommendedSpecialty}
                    </div>
                  </div>
                </div>

                {result.allSpecialties?.length > 1 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>You may also consider:</div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {result.allSpecialties.slice(1).map(s => (
                        <span key={s} className="badge badge-secondary">{SPEC_ICONS[s]} {s}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ padding: '0.875rem 1rem', background: result.severity === 'high' ? 'var(--accent-light)' : 'var(--primary-light)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: result.severity === 'high' ? 'var(--accent)' : 'var(--primary)' }}>
                  {result.advice}
                </div>
              </div>

              {/* Disclaimer */}
              <div style={{ padding: '0.875rem 1rem', background: 'rgba(255,217,61,0.08)', border: '1px solid rgba(255,217,61,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                ⚠️ <strong>Disclaimer:</strong> This is an AI-based analysis for guidance only. It is NOT a medical diagnosis. Always consult a qualified doctor for proper diagnosis and treatment.
              </div>

              {/* Matching Doctors */}
              {result.doctors?.length > 0 && (
                <>
                  <h3 style={{ marginBottom: '1rem' }}>
                    Recommended {result.recommendedSpecialty}s <span style={{ color: 'var(--primary)' }}>({result.doctors.length} found)</span>
                  </h3>
                  <div className="grid-2">
                    {result.doctors.map(d => <DoctorCard key={d._id} doctor={d} />)}
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <button className="btn btn-outline" onClick={() => navigate(`/doctors?spec=${encodeURIComponent(result.recommendedSpecialty)}`)}>
                      View All {result.recommendedSpecialty}s →
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* How it works info */}
          {!result && !loading && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>How the AI Symptom Checker Works</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { icon: '✍️', text: 'Type your symptoms clearly (e.g., "headache and dizziness")' },
                  { icon: '🤖', text: 'Our AI analyzes patterns across 50+ common conditions' },
                  { icon: '🩺', text: 'Get instant specialist recommendation with severity assessment' },
                  { icon: '📅', text: 'Book an appointment with matching doctors instantly' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{item.icon}</span>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
