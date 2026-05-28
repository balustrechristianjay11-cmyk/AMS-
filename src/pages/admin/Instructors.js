import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function Instructors({ department = 'cs' }) {
  const { user } = useAuth();
  const isSHS = department === 'shs';
  const departmentLabel = isSHS ? 'SHS' : 'CS';
  const departmentValue = isSHS ? 'SHS' : 'Computer Science';
  const [instructors, setInstructors] = useState([]);
  const [registrars, setRegistrars] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [sections, setSections] = useState([]);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('assigned'); // 'assigned' or 'available'
  const [createModal, setCreateModal] = useState(false);
  const [createType, setCreateType] = useState('instructor'); // 'instructor' or 'registrar'
  const [createForm, setCreateForm] = useState({ firstName: '', lastName: '', employeeId: '', email: '', contactNumber: '', department: departmentValue, password: '' });
  const [passwordModal, setPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const load = () => {
    api.get(`/users?role=instructor&status=approved&department=${encodeURIComponent(departmentValue)}`)
      .then(r => setInstructors(r.data));
    api.get('/users?role=registrar&status=approved')
      .then(r => setRegistrars(r.data));
  };

  useEffect(() => { load(); }, [departmentValue]);

  const viewInstructor = async i => {
    setSelected(i);
    const s = await api.get('/sections');
    setSections(s.data.filter(sec => sec.subjects?.some(ss => ss.instructor?._id === i._id)));
  };

  const assignAsInstructor = async (userId) => {
    try {
      await api.post(`/users/assign-instructor`, { userId });
      setMsg('User assigned as instructor'); 
      load(); 
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const unassignAsInstructor = async (userId) => {
    try {
      await api.post(`/users/unassign-instructor`, { userId });
      setMsg('User unassigned as instructor'); 
      load(); 
      setTimeout(() => setMsg(''), 3000);
      if (selected?._id === userId) setSelected(null);
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const createAccount = async e => {
    e.preventDefault();
    try {
      const endpoint = createType === 'instructor' ? '/users/instructor' : '/users/registrar';
      const payload = { ...createForm };
      if (createType === 'instructor') payload.department = departmentValue;
      if (createType === 'registrar' && !payload.department) payload.department = 'Registrar';
      await api.post(endpoint, payload);
      setMsg(`${createType.charAt(0).toUpperCase() + createType.slice(1)} created successfully`);
      setCreateModal(false);
      setCreateForm({ firstName: '', lastName: '', employeeId: '', email: '', contactNumber: '', department: departmentValue, password: '' });
      load();
      setTimeout(() => setMsg(''), 5000);
    } catch (err) { 
      setMsg(err.response?.data?.message || 'Error creating account'); 
    }
  };

  const changePassword = async e => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setMsg('Password must be at least 6 characters');
      return;
    }
    try {
      await api.patch(`/users/${selected._id}/password`, { userId: selected._id, newPassword });
      setMsg('Password changed successfully');
      setPasswordModal(false);
      setNewPassword('');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error changing password');
    }
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/users/${id}/status`, { status });
    setMsg(`Status updated`); load(); setTimeout(() => setMsg(''), 3000);
    if (selected?._id === id) setSelected({ ...selected, status });
  };

  const displayed = (tab === 'assigned' ? instructors : registrars).filter(i =>
    `${i.firstName} ${i.lastName} ${i.employeeId} ${i.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnits = (inst) => {
    let units = 0;
    sections.forEach(sec => sec.subjects?.forEach(ss => { if (ss.instructor?._id === inst._id && ss.subject) units += ss.subject.units || 0; }));
    return units;
  };

  return (
    <>
      <div className="page-header">
        <div><h1>{departmentLabel} Instructors</h1><p>{instructors.filter(i=>i.status==='approved').length} assigned instructors</p></div>
        {user?.role === 'admin' && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={() => { setCreateType('instructor'); setCreateForm({ firstName: '', lastName: '', employeeId: '', email: '', contactNumber: '', department: departmentValue, password: '' }); setCreateModal(true); }}>+ Create Instructor</button>
            <button className="btn btn-primary" onClick={() => { setCreateType('registrar'); setCreateForm({ firstName: '', lastName: '', employeeId: '', email: '', contactNumber: '', department: 'Registrar', password: '' }); setCreateModal(true); }}>+ Create Registrar</button>
          </div>
        )}
      </div>
      <div className="page-body">
        {msg && <div className="alert alert-success">{msg}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 360px' : '1fr', gap: 20 }}>
          <div className="card">
            <div className="tabs">
              <div className={`tab${tab === 'assigned' ? ' active' : ''}`} onClick={() => { setTab('assigned'); setSelected(null); }}>
                👨‍🏫 Assigned {departmentLabel} ({instructors.length})
              </div>
              <div className={`tab${tab === 'available' ? ' active' : ''}`} onClick={() => { setTab('available'); setSelected(null); }}>
                📋 Available Registrars ({registrars.length})
              </div>
            </div>
            <div className="toolbar">
              <div className="search-wrap" style={{ flex: 1 }}>
                <input className="search-input" placeholder={tab === 'assigned' ? "Search instructors…" : "Search registrars…"} value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>
            {displayed.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">👨‍🏫</div><h3>No {tab === 'assigned' ? 'assigned instructors' : 'available registrars'}</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Name</th><th>Employee ID</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {displayed.map(i => (
                      <tr key={i._id} style={{ cursor: 'pointer', background: selected?._id === i._id ? 'var(--primary-glow)' : '' }} onClick={() => viewInstructor(i)}>
                        <td><div style={{ fontWeight: 500 }}>{i.firstName} {i.lastName}</div></td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{i.employeeId || '—'}</td>
                        <td style={{ color: 'var(--text2)', fontSize: 12 }}>{i.email}</td>
                        <td><span className={`badge badge-${i.status}`}>{i.status}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                            {tab === 'assigned' && i.status === 'approved' && <button className="btn btn-danger btn-sm" onClick={() => unassignAsInstructor(i._id)}>Unassign</button>}
                            {tab === 'available' && i.status === 'approved' && <button className="btn btn-success btn-sm" onClick={() => assignAsInstructor(i._id)}>Assign</button>}
                            {i.status !== 'approved' && <button className="btn btn-success btn-sm" onClick={() => updateStatus(i._id, 'approved')}>Approve</button>}
                            {i.status === 'approved' && <button className="btn btn-warning btn-sm" onClick={() => updateStatus(i._id, 'disabled')}>Disable</button>}
                            {i.status === 'disabled' && <button className="btn btn-success btn-sm" onClick={() => updateStatus(i._id, 'approved')}>Enable</button>}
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
                  <div className="card-subtitle">{selected.employeeId || 'No employee ID'}</div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {[['Email', selected.email], ['Contact', selected.contactNumber || '—'], ['Department', selected.department || departmentValue]].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>{l}</span>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>Status</span>
                  <span className={`badge badge-${selected.status}`}>{selected.status}</span>
                </div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ width: '100%', marginBottom: 12 }} onClick={() => setPasswordModal(true)}>🔐 Change Password</button>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 10 }}>
                  Teaching Load — {sections.length} section(s)
                </div>
                {sections.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text2)' }}>No assigned sections</p> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {sections.map(sec => (
                      <div key={sec._id} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '8px 10px' }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{sec.name}</div>
                        {sec.subjects?.filter(ss => ss.instructor?._id === selected._id).map(ss => (
                          <div key={ss._id} style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>
                            {ss.subject?.code} — {ss.subject?.name}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {passwordModal && selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPasswordModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Change Password - {selected.firstName} {selected.lastName}</div>
              <button className="modal-close" onClick={() => setPasswordModal(false)}>✕</button>
            </div>
            <form onSubmit={changePassword}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-control" type="password" placeholder="Enter new password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                </div>
                <div style={{ background: 'var(--info-glow)', padding: 12, borderRadius: 6, marginTop: 12, fontSize: 13, color: 'var(--text2)' }}>
                  <strong>Note:</strong> Password must be at least 6 characters long.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPasswordModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Change Password</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {createModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setCreateModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Create {createType.charAt(0).toUpperCase() + createType.slice(1)}</div>
              <button className="modal-close" onClick={() => setCreateModal(false)}>✕</button>
            </div>
            <form onSubmit={createAccount}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input className="form-control" placeholder="First name" value={createForm.firstName} onChange={e => setCreateForm({ ...createForm, firstName: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input className="form-control" placeholder="Last name" value={createForm.lastName} onChange={e => setCreateForm({ ...createForm, lastName: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" placeholder="example@school.edu" value={createForm.email} onChange={e => setCreateForm({ ...createForm, email: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Employee ID {createType === 'registrar' ? '(Optional)' : '(Optional)'}</label>
                    <input className="form-control" placeholder="e.g. EMP001" value={createForm.employeeId} onChange={e => setCreateForm({ ...createForm, employeeId: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Number (Optional)</label>
                    <input className="form-control" placeholder="+63 9XX XXXX XXXX" value={createForm.contactNumber} onChange={e => setCreateForm({ ...createForm, contactNumber: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input
                    className="form-control"
                    placeholder={createType === 'instructor' ? departmentValue : 'Registrar'}
                    value={createForm.department}
                    readOnly={createType === 'instructor'}
                    onChange={e => setCreateForm({ ...createForm, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-control" type="password" placeholder="Enter password" value={createForm.password} onChange={e => setCreateForm({ ...createForm, password: e.target.value })} required />
                </div>
                <div style={{ background: 'var(--info-glow)', padding: 12, borderRadius: 6, marginTop: 12, fontSize: 13, color: 'var(--text2)' }}>
                  <strong>Note:</strong> Share the credentials with the {createType}. They can change the password anytime in their account settings.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create {createType.charAt(0).toUpperCase() + createType.slice(1)}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
