import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

export default function Archive() {
  const [archives, setArchives] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [archiving, setArchiving] = useState(false);
  const [semToArchive, setSemToArchive] = useState('');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/archives'), api.get('/semesters')]).then(([a, s]) => {
      setArchives(a.data);
      setSemesters(s.data.filter(sem => sem.status !== 'archived'));
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const doArchive = async () => {
    if (!semToArchive) return;
    if (!window.confirm('Archive this semester? This will mark the semester, its sections, and grades as read-only.')) return;
    setArchiving(true);
    try {
      await api.post(`/archives/semester/${semToArchive}`);
      setMsg({ text: 'Semester archived successfully!', type: 'success' });
      setSemToArchive(''); load();
    } catch (err) { setMsg({ text: err.response?.data?.message || 'Error archiving', type: 'error' }); }
    finally { setArchiving(false); setTimeout(() => setMsg({ text: '', type: '' }), 4000); }
  };

  const viewArchive = async id => {
    const r = await api.get(`/archives/${id}`);
    setSelected(r.data);
  };

  return (
    <>
      <div className="page-header">
        <div><h1>Archive</h1><p>Archive completed semesters and view historical academic records</p></div>
      </div>
      <div className="page-body">
        {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 4 }}>Archive a Semester</div>
          <div className="card-subtitle" style={{ marginBottom: 14 }}>Archiving a semester locks its sections, grades, and student assignments as read-only historical records.</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Select Semester to Archive</label>
              <select className="form-control" value={semToArchive} onChange={e => setSemToArchive(e.target.value)}>
                <option value="">Choose a semester...</option>
                {semesters.map(s => <option key={s._id} value={s._id}>{s.name} · {s.academicYear?.year}</option>)}
              </select>
            </div>
            <button className="btn btn-warning" onClick={doArchive} disabled={!semToArchive || archiving}>
              {archiving ? '⏳ Archiving...' : '🗃 Archive Semester'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 420px' : '1fr', gap: 20 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Archived Records ({archives.length})</div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
            ) : archives.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🗃</div><h3>No archived records</h3><p>Archive a completed semester above.</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {archives.map(a => (
                  <div key={a._id} style={{
                    padding: '14px 16px', borderRadius: 8, border: '1px solid',
                    borderColor: selected?._id === a._id ? 'var(--primary)' : 'var(--border)',
                    background: selected?._id === a._id ? 'var(--primary-glow)' : 'var(--bg3)',
                    cursor: 'pointer', transition: 'var(--transition)'
                  }} onClick={() => viewArchive(a._id)}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{a.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 3 }}>
                          Archived by {a.archivedBy?.firstName} {a.archivedBy?.lastName} · {new Date(a.archivedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className="badge badge-archived">{a.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected && (
            <div className="card" style={{ position: 'sticky', top: 80, height: 'fit-content', maxHeight: 'calc(100vh - 140px)', overflowY: 'auto' }}>
              <div className="card-header">
                <div><div className="card-title">{selected.label}</div><div className="card-subtitle">Read-only archive</div></div>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text2)' }}>Type</span>
                  <span className="badge badge-archived">{selected.type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text2)' }}>Archived On</span>
                  <span>{new Date(selected.archivedAt).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text2)' }}>Sections</span>
                  <span style={{ fontWeight: 600 }}>{selected.data?.sections?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text2)' }}>Grade Records</span>
                  <span style={{ fontWeight: 600 }}>{selected.data?.grades?.length || 0}</span>
                </div>
              </div>

              {selected.data?.sections?.length > 0 && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 8 }}>Sections</div>
                  {selected.data.sections.map((sec, i) => (
                    <div key={i} style={{ padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6, marginBottom: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{sec.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)' }}>{sec.students?.length || 0} students · {sec.subjects?.length || 0} subjects</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
