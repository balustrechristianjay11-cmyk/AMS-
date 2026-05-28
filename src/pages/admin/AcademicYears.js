import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const EMPTY = { year: '', startDate: '', endDate: '', status: 'active' };

export default function AcademicYears() {
  const [years, setYears] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get('/academic-years').then(r => setYears(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (y) => { setForm({ year: y.year, startDate: y.startDate?.slice(0,10)||'', endDate: y.endDate?.slice(0,10)||'', status: y.status }); setEditing(y._id); setModal(true); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/academic-years/${editing}`, form);
      else await api.post('/academic-years', form);
      setMsg('Saved successfully'); setModal(false); load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this academic year?')) return;
    await api.delete(`/academic-years/${id}`); load();
  };

  const endYear = async (id, year) => {
    if (!window.confirm(`Archive school year ${year}? All grades, sections, and related records will be archived.`)) return;
    try {
      await api.post(`/academic-years/${id}/end`);
      setMsg(`School year ${year} ended and archived successfully`);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error ending year'); }
  };

  return (
    <>
      <div className="page-header">
        <div><h1>Academic Years</h1><p>Manage school year records</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Academic Year</button>
      </div>
      <div className="page-body">
        {msg && <div className="alert alert-success">{msg}</div>}
        <div className="card">
          {years.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📅</div><h3>No academic years yet</h3><p>Add your first academic year to get started.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Academic Year</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
                <tbody>
                  {years.map(y => (
                    <tr key={y._id}>
                      <td style={{ fontWeight: 600, fontSize: 15 }}>{y.year}</td>
                      <td style={{ color: 'var(--text2)' }}>{y.startDate ? new Date(y.startDate).toLocaleDateString() : '—'}</td>
                      <td style={{ color: 'var(--text2)' }}>{y.endDate ? new Date(y.endDate).toLocaleDateString() : '—'}</td>
                      <td><span className={`badge badge-${y.status}`}>{y.status}</span></td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>{new Date(y.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(y)}>Edit</button>
                          {y.status === 'active' && (
                            <button className="btn btn-warning btn-sm" onClick={() => endYear(y._id, y.year)}>End Year</button>
                          )}
                          <button className="btn btn-danger btn-sm" onClick={() => remove(y._id)}>Delete</button>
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
              <div className="modal-title">{editing ? 'Edit' : 'Add'} Academic Year</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Academic Year</label>
                  <select className="form-control" value={form.year} onChange={set('year')} required>
                    <option value="">-- Select Year --</option>
                    {Array.from({ length: 10 }, (_, i) => {
                      const year = new Date().getFullYear() - 5 + i;
                      return `${year}-${year + 1}`;
                    }).map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input className="form-control" type="date" value={form.startDate} onChange={set('startDate')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input className="form-control" type="date" value={form.endDate} onChange={set('endDate')} />
                  </div>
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
