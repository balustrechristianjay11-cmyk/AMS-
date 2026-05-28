import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const EMPTY = { code: '', name: '', description: '', units: 3, type: 'lecture', yearLevel: 1, strand: '' };

export default function Subjects({ department = 'cs' }) {
  const isSHS = department === 'shs';
  const [subjects, setSubjects] = useState([]);
  const [strands, setStrands] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get('/subjects').then(r => {
    const list = r.data.filter(s => isSHS ? [11, 12].includes(s.yearLevel) : [1, 2, 3, 4].includes(s.yearLevel));
    setSubjects(list);
  });
  useEffect(() => { load(); }, [department]);

  useEffect(() => { api.get('/strands').then(r => setStrands(r.data)).catch(() => setStrands([])); }, []);

  const openEdit = s => { setForm({ code: s.code, name: s.name, description: s.description || '', units: s.units, type: s.type, yearLevel: s.yearLevel, strand: s.strand?._id || '' }); setEditing(s._id); setModal(true); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/subjects/${editing}`, form);
      else await api.post('/subjects', form);
      setMsg('Saved'); setModal(false); load(); setEditing(null);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error saving'); }
  };

  const remove = async id => { if (!window.confirm('Delete subject?')) return; await api.delete(`/subjects/${id}`); load(); };

  const filtered = subjects.filter(s =>
    (s.code || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div><h1>{isSHS ? 'SHS Subjects' : 'CS Subjects'}</h1><p>{isSHS ? 'Manage SHS subjects, grade 11/12 curriculum, and strands' : 'Manage CS subjects and curriculum for years 1-4'}</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY, yearLevel: isSHS ? 11 : 1 }); setEditing(null); setModal(true); }}>+ Add Subject</button>
      </div>
      <div className="page-body">
        {msg && <div className={`alert ${msg.includes('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
        <div className="card">
          <div className="toolbar">
            <div className="search-wrap" style={{ flex: 1 }}>
              <input className="search-input" placeholder="Search by code or name…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📚</div><h3>No subjects found</h3><p>Add subjects to the curriculum.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Code</th><th>Subject Name</th><th>Units</th><th>Type</th><th>Year Level</th><th>Strand</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(s => (
                    <tr key={s._id}>
                      <td><span style={{ fontFamily: 'var(--mono)', fontWeight: 600, color: 'var(--primary)', fontSize: 13 }}>{s.code}</span></td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        {s.description && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{s.description}</div>}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{s.units}</span>
                        <span style={{ color: 'var(--text2)', fontSize: 11, marginLeft: 3 }}>units</span>
                      </td>
                      <td><span className={`badge badge-${s.type === 'lecture' ? 'approved' : s.type === 'laboratory' ? 'pending' : 'active'}`} style={{ textTransform: 'capitalize' }}>{s.type}</span></td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{s.yearLevel}</span>
                        <span style={{ color: 'var(--text2)', fontSize: 11, marginLeft: 3 }}>{s.yearLevel >= 11 ? 'Grade' : ['','st','nd','rd','th'][s.yearLevel] + ' Yr'}</span>
                      </td>
                      <td>{s.strand?.name || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => remove(s._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit' : 'Add'} Subject</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Subject Code</label>
                    <input className="form-control" placeholder="e.g. CS101" value={form.code} onChange={set('code')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Units</label>
                    <input className="form-control" type="number" min="1" max="6" value={form.units} onChange={set('units')} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Name</label>
                  <input className="form-control" placeholder="Introduction to Computing" value={form.name} onChange={set('name')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} placeholder="Optional description…" value={form.description} onChange={set('description')} style={{ resize: 'vertical' }} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-control" value={form.type} onChange={set('type')}>
                      <option value="lecture">Lecture</option>
                      <option value="laboratory">Laboratory</option>
                      <option value="both">Lecture + Lab</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year Level</label>
                    <select className="form-control" value={form.yearLevel} onChange={set('yearLevel')}>
                      {(isSHS ? [11,12] : [1,2,3,4]).map(y => <option key={y} value={y}>{y >= 11 ? `Grade ${y}` : `${y}${['','st','nd','rd','th'][y]} Year`}</option>)}
                    </select>
                  </div>
                </div>
                {isSHS && (
                  <div className="form-group">
                    <label className="form-label">Strand (optional)</label>
                    <select className="form-control" value={form.strand} onChange={set('strand')}>
                      <option value="">General / None</option>
                      {strands.map(st => <option key={st._id} value={st._id}>{st.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
