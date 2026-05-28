import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

export default function Students({ department = 'cs' }) {
  const isSHS = department === 'shs';
  const departmentLabel = isSHS ? 'SHS' : 'CS';
  const departmentValue = isSHS ? 'SHS' : 'Computer Science';
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [grades, setGrades] = useState([]);
  const [msg, setMsg] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', studentId: '', email: '', contactNumber: '', department: departmentValue });
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get(`/users?role=student&department=${encodeURIComponent(departmentValue)}`).then(r => setStudents(r.data));
  useEffect(() => { load(); }, [departmentValue]);

  const viewStudent = async s => {
    setSelected(s);
    const g = await api.get(`/grades?student=${s._id}`);
    setGrades(g.data);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/users/${id}/status`, { status });
    setMsg(`Status updated to ${status}`);
    load(); setTimeout(() => setMsg(''), 3000);
    if (selected?._id === id) setSelected({ ...selected, status });
  };

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName} ${s.studentId} ${s.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const saveStudent = async e => {
    e.preventDefault();
    try {
      await api.post('/users/student', form);
      setMsg(`${departmentLabel} student created successfully`);
      setModal(false);
      setForm({ firstName: '', lastName: '', studentId: '', email: '', contactNumber: '', department: departmentValue });
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { 
      setMsg(err.response?.data?.message || 'Error creating student'); 
      setTimeout(() => setMsg(''), 5000);
    }
  };

  const deleteStudent = async id => {
    if (!window.confirm('Delete this student? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${id}`);
      setMsg('Student deleted successfully');
      setSelected(null);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error deleting student');
      setTimeout(() => setMsg(''), 5000);
    }
  };

  return (
    <>
      <div className="page-header">
        <div><h1>{departmentLabel} Students</h1><p>{students.filter(s=>s.status==='approved').length} enrolled · {students.filter(s=>s.status==='pending').length} pending</p></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>+ Add {departmentLabel} Student</button>
      </div>
      <div className="page-body">
        {msg && <div className={`alert ${msg.includes('successfully') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 20 }}>
          <div className="card">
            <div className="toolbar">
              <div className="search-wrap" style={{ flex: 1 }}>
                <input className="search-input" placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🎓</div><h3>No students found</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Student</th><th>Student ID</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(s => (
                      <tr key={s._id} style={{ cursor: 'pointer', background: selected?._id === s._id ? 'var(--primary-glow)' : '' }} onClick={() => viewStudent(s)}>
                        <td><div style={{ fontWeight: 500 }}>{s.firstName} {s.lastName}</div></td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{s.studentId || '—'}</td>
                        <td style={{ color: 'var(--text2)', fontSize: 12 }}>{s.email}</td>
                        <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                            <button className="btn btn-secondary btn-sm" onClick={() => { /* Edit functionality */ }}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteStudent(s._id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selected && (
            <div className="card" style={{ position: 'sticky', top: 80, height: 'fit-content' }}>
              <div className="card-header">
                <div>
                  <div className="card-title">{selected.firstName} {selected.lastName}</div>
                  <div className="card-subtitle">{selected.studentId || 'No student ID'}</div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {[['Email', selected.email], ['Contact', selected.contactNumber || '—'], ['Department', selected.department || departmentValue], ['Status', null]].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>{label}</span>
                    {val ? <span style={{ fontWeight: 500 }}>{val}</span> : <span className={`badge badge-${selected.status}`}>{selected.status}</span>}
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 10 }}>Grade Records ({grades.length})</div>
                {grades.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text2)' }}>No grades recorded yet</p> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflowY: 'auto' }}>
                    {grades.map(g => (
                      <div key={g._id} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>{g.subject?.code}</div>
                          <div style={{ fontSize: 11, color: 'var(--text2)' }}>{g.semester?.name}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{g.grade ?? '—'}</div>
                          <span className={`badge badge-${g.remarks === 'Passed' ? 'approved' : g.remarks === 'Failed' ? 'rejected' : 'pending'}`} style={{ fontSize: 10 }}>{g.remarks}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Student</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={saveStudent}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input className="form-control" value={form.firstName} onChange={set('firstName')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-control" value={form.lastName} onChange={set('lastName')} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Student ID</label>
                  <input className="form-control" value={form.studentId} onChange={set('studentId')} placeholder="e.g. 2021-12345" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" value={form.email} onChange={set('email')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Number</label>
                  <input className="form-control" value={form.contactNumber} onChange={set('contactNumber')} placeholder="09XX-XXX-XXXX" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
