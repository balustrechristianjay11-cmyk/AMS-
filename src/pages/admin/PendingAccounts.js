import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

export default function PendingAccounts() {
  const [pending, setPending] = useState([]);
  const [all, setAll] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/users/pending'),
      api.get('/users')
    ]).then(([p, a]) => {
      setPending(p.data);
      setAll(a.data);
    }).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      setMsg(`Account ${status} successfully`);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Error'); }
  };

  const displayed = (tab === 'pending' ? pending : all.filter(u => u.status === tab)).filter(u => u.role !== 'student');

  const StatusBadge = ({ status }) => <span className={`badge badge-${status}`}>{status}</span>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Account Management</h1>
          <p>Approve, reject, or manage user accounts</p>
        </div>
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 14px', fontSize: 13 }}>
          <span style={{ color: 'var(--warning)', fontWeight: 700 }}>{pending.filter(u => u.role !== 'student').length}</span>
          <span style={{ color: 'var(--text2)', marginLeft: 6 }}>awaiting approval</span>
        </div>
      </div>
      <div className="page-body">
        {msg && <div className={`alert ${msg.includes('successfully') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}
        <div className="card">
          <div className="tabs">
            {[['pending','⏳ Pending'], ['approved','✅ Approved'], ['rejected','❌ Rejected'], ['disabled','🚫 Disabled']].map(([val, label]) => (
              <div key={val} className={`tab${tab === val ? ' active' : ''}`} onClick={() => setTab(val)}>
                {label}
                {val === 'pending' && pending.filter(u => u.role !== 'student').length > 0 && (
                  <span style={{ marginLeft: 6, background: 'var(--warning)', color: '#000', fontSize: 10, fontWeight: 700, borderRadius: 10, padding: '1px 6px' }}>{pending.filter(u => u.role !== 'student').length}</span>
                )}
              </div>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : displayed.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3>No {tab} accounts</h3>
              <p>There are no accounts with this status.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>ID</th>
                    <th>Registered</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</td>
                      <td style={{ color: 'var(--text2)' }}>{u.email}</td>
                      <td>
                        <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>
                          {u.role === 'instructor' ? '👨‍🏫 ' : '🎓 '}{u.role}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>
                        {u.studentId || u.employeeId || '—'}
                      </td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td><StatusBadge status={u.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {u.status !== 'approved' && (
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(u._id, 'approved')}>✓ Approve</button>
                          )}
                          {u.status !== 'rejected' && (
                            <button className="btn btn-danger btn-sm" onClick={() => updateStatus(u._id, 'rejected')}>✗ Reject</button>
                          )}
                          {u.status === 'approved' && (
                            <button className="btn btn-warning btn-sm" onClick={() => updateStatus(u._id, 'disabled')}>Disable</button>
                          )}
                          {u.status === 'disabled' && (
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(u._id, 'approved')}>Enable</button>
                          )}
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
    </>
  );
}
