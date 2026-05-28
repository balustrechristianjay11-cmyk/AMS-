import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const EMPTY = { name: '1st Semester', academicYear: '', startDate: '', endDate: '', status: 'active' };

export default function Semesters() {
  const [sems, setSems] = useState([]);
  const [years, setYears] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const load = () => {
    const q = filterYear ? `?academicYear=${filterYear}` : '';
    api.get(`/semesters${q}`).then(r => setSems(r.data));
  };
  useEffect(() => { api.get('/academic-years').then(r => setYears(r.data)); }, []);
  useEffect(() => { load(); }, [filterYear]);

  const openAdd = () => { setForm({ ...EMPTY, academicYear: years[0]?._id || '' }); setEditing(null); setModal(true); };
  const openEdit = s => {
    setForm({ name: s.name, academicYear: s.academicYear?._id || '', startDate: s.startDate?.slice(0,10)||'', endDate: s.endDate?.slice(0,10)||'', status: s.status });
    setEditing(s._id); setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/semesters/${editing}`, form);
      else await api.post('/semesters', form);
      setMsg('Saved'); setModal(false); load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const remove = async id => { if (!window.confirm('Delete?')) return; await api.delete(`/semesters/${id}`); load(); };

  return (
    <>
      <div className="page-header">
        <div><h1>Semesters</h1><p>Manage semester records per academic year</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Semester</button>
      </div>
      <div className="page-body">
        {msg && <div className="alert alert-success">{msg}</div>}
        <div className="card">
          <div className="toolbar">
            <select className="form-control" style={{ maxWidth: 220 }} value={filterYear} onChange={e => setFilterYear(e.target.value)}>
              <option value="">All Academic Years</option>
              {years.map(y => <option key={y._id} value={y._id}>{y.year}</option>)}
            </select>
          </div>
          {sems.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🗓</div><h3>No semesters found</h3><p>Add your first semester.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Semester</th><th>Academic Year</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {sems.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.academicYear?.year}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.startDate ? new Date(s.startDate).toLocaleDateString() : '—'}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.endDate ? new Date(s.endDate).toLocaleDateString() : '—'}</td>
                      <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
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
              <div className="modal-title">{editing ? 'Edit' : 'Add'} Semester</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Semester Name</label>
                  <select className="form-control" value={form.name} onChange={set('name')}>
                    <option>1st Semester</option>
                    <option>2nd Semester</option>
                    <option>Summer</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Academic Year</label>
                  <select className="form-control" value={form.academicYear} onChange={set('academicYear')} required>
                    <option value="">Select Academic Year</option>
                    {years.map(y => <option key={y._id} value={y._id}>{y.year}</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Start Date</label><input className="form-control" type="date" value={form.startDate} onChange={set('startDate')} /></div>
                  <div className="form-group"><label className="form-label">End Date</label><input className="form-control" type="date" value={form.endDate} onChange={set('endDate')} /></div>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status} onChange={set('status')}>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
