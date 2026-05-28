import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const EMPTY = { name: '', code: '', description: '' };

export default function Strands() {
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/strands').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const openEdit = s => { setForm({ name: s.name, code: s.code || '', description: s.description || '' }); setEditing(s._id); setModal(true); };

  const save = async e => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/strands/${editing}`, form);
      else await api.post('/strands', form);
      setMsg('Saved'); setModal(false); load(); setEditing(null);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error saving'); }
  };

  const remove = async id => { if (!window.confirm('Delete strand?')) return; await api.delete(`/strands/${id}`); load(); };

  return (
    <>
      <div className="page-header">
        <div><h1>Strands</h1><p>Manage SHS strands/programs (STEM, HUMSS, ABM, etc.)</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setEditing(null); setModal(true); }}>+ Add Strand</button>
      </div>
      <div className="page-body">
        {msg && <div className={`alert ${msg.includes('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
        <div className="card">
          {list.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🔖</div><h3>No strands found</h3><p>Add strands to support SHS programs.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Code</th><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
                <tbody>
                  {list.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>{s.code}</td>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.description}</td>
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
              <div className="modal-title">{editing ? 'Edit' : 'Add'} Strand</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-control" value={form.name} onChange={set('name')} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Code</label>
                    <input className="form-control" value={form.code} onChange={set('code')} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} value={form.description} onChange={set('description')} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Strand</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
