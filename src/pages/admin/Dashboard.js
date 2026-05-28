import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, instructors: 0, sections: 0, subjects: 0, pending: 0, activeYear: null, activeSem: null });
  const [recentGrades, setRecentGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calls = [
      api.get('/users?role=student&status=approved').catch(err => { console.error('[0] Students error:', err); throw err; }),
      api.get('/users?role=instructor&status=approved').catch(err => { console.error('[1] Instructors error:', err); throw err; }),
      api.get('/sections').catch(err => { console.error('[2] Sections error:', err); throw err; }),
      api.get('/subjects').catch(err => { console.error('[3] Subjects error:', err); throw err; }),
      user?.role === 'admin' ? api.get('/users/pending').catch(err => { console.error('[4] Pending error:', err); throw err; }) : Promise.resolve({ data: [] }),
      api.get('/academic-years').catch(err => { console.error('[5] Academic years error:', err); throw err; }),
      api.get('/semesters').catch(err => { console.error('[6] Semesters error:', err); throw err; }),
      api.get('/grades?_limit=5').catch(err => { console.error('[7] Grades error:', err); throw err; }),
    ];

    Promise.all(calls)
      .then(([students, instructors, sections, subjects, pending, years, sems, grades]) => {
        const activeYear = years.data.find(y => y.status === 'active');
        const activeSem = sems.data.find(s => s.status === 'active');
        setStats({
          students: students.data.length,
          instructors: instructors.data.length,
          sections: sections.data.length,
          subjects: subjects.data.length,
          pending: pending.data.length || 0,
          activeYear, activeSem
        });
        setRecentGrades(grades.data.slice(0, 8));
      })
      .catch(err => console.error('Dashboard Promise.all failed:', err))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Academic Monitoring System — CS + SHS Department Management</p>
        </div>
        {stats.activeSem && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>● Active Semester</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
              {stats.activeSem.name} · {stats.activeYear?.year}
            </div>
          </div>
        )}
      </div>
      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">🎓</div>
            <div className="stat-info">
              <div className="value" style={{ color: 'var(--primary)' }}>{stats.students}</div>
              <div className="label">Students Enrolled</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">👨‍🏫</div>
            <div className="stat-info">
              <div className="value" style={{ color: 'var(--success)' }}>{stats.instructors}</div>
              <div className="label">Instructors</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">🏫</div>
            <div className="stat-info">
              <div className="value" style={{ color: 'var(--warning)' }}>{stats.sections}</div>
              <div className="label">Sections</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">📚</div>
            <div className="stat-info">
              <div className="value" style={{ color: 'var(--accent)' }}>{stats.subjects}</div>
              <div className="label">Subjects</div>
            </div>
          </div>
          {stats.pending > 0 && (
            <div className="stat-card" style={{ borderColor: 'var(--warning)', cursor: 'pointer' }} onClick={() => window.location.href = '/admin/pending'}>
              <div className="stat-icon yellow">⏳</div>
              <div className="stat-info">
                <div className="value" style={{ color: 'var(--warning)' }}>{stats.pending}</div>
                <div className="label">Pending Approvals</div>
              </div>
            </div>
          )}
        </div>

        <div className="grid-2" style={{ gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Quick Actions</div>
                <div className="card-subtitle">Common administrative tasks</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { to: '/admin/pending', icon: '⏳', label: 'Approve Accounts', color: 'var(--warning)' },
                { to: '/admin/sections', icon: '🏫', label: 'Manage Sections', color: 'var(--primary)' },
                { to: '/admin/grades', icon: '📝', label: 'Enter Grades', color: 'var(--success)' },
                { to: '/admin/reports', icon: '📋', label: 'View Reports', color: 'var(--accent)' },
                { to: '/admin/monitoring', icon: '📊', label: 'Monitoring', color: 'var(--info)' },
                { to: '/admin/archive', icon: '🗃', label: 'Archive Data', color: 'var(--text2)' },
              ].map(item => (
                <Link key={item.to} to={item.to} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                  background: 'var(--bg3)', borderRadius: 8, border: '1px solid var(--border)',
                  textDecoration: 'none', color: 'var(--text)', fontSize: 13, fontWeight: 500,
                  transition: 'var(--transition)'
                }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Recent Grade Entries</div>
              <Link to="/admin/grades" style={{ fontSize: 12, color: 'var(--primary)' }}>View all →</Link>
            </div>
            {recentGrades.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="empty-icon">📝</div>
                <p>No grades recorded yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentGrades.map(g => (
                  <div key={g._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{g.student?.firstName} {g.student?.lastName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)' }}>{g.subject?.code} — {g.section?.name}</div>
                    </div>
                    <span className={`badge badge-${g.remarks === 'Passed' ? 'approved' : g.remarks === 'Failed' ? 'rejected' : 'pending'}`}>
                      {g.grade || g.remarks}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
