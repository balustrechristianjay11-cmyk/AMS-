import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

export default function Monitoring() {
  const [semesters, setSemesters] = useState([]);
  const [years, setYears] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ academicYear: '', semester: '', section: '' });
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/academic-years').then(r => setYears(r.data));
    api.get('/semesters').then(r => setSemesters(r.data));
    api.get('/sections').then(r => setSections(r.data));
  }, []);

  const applyFilters = async () => {
    setLoading(true);
    const q = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([,v]) => v))).toString();
    const r = await api.get(`/reports/student-performance${q ? '?' + q : ''}`);
    setPerformance(r.data);
    setLoading(false);
  };

  const setFilter = k => e => setFilters({ ...filters, [k]: e.target.value });

  const filtered = performance.filter(p =>
    `${p.student?.firstName} ${p.student?.lastName} ${p.student?.studentId}`.toLowerCase().includes(search.toLowerCase())
  );

  const failing = filtered.filter(p => p.failingCount > 0);

  return (
    <>
      <div className="page-header">
        <div><h1>Academic Monitoring</h1><p>Track student performance, failing grades, and academic standing</p></div>
      </div>
      <div className="page-body">
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 14 }}>Filter Options</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label className="form-label">Academic Year</label>
              <select className="form-control" value={filters.academicYear} onChange={setFilter('academicYear')}>
                <option value="">All Years</option>
                {years.map(y => <option key={y._id} value={y._id}>{y.year}</option>)}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label className="form-label">Semester</label>
              <select className="form-control" value={filters.semester} onChange={setFilter('semester')}>
                <option value="">All Semesters</option>
                {semesters.map(s => <option key={s._id} value={s._id}>{s.name} · {s.academicYear?.year}</option>)}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label className="form-label">Section</label>
              <select className="form-control" value={filters.section} onChange={setFilter('section')}>
                <option value="">All Sections</option>
                {sections.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>
        ) : performance.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📊</div><h3>No data to display</h3><p>Apply filters and click "Apply Filters" to load student performance data.</p></div>
        ) : (
          <>
            <div className="stats-grid" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <div className="stat-icon blue">👥</div>
                <div className="stat-info"><div className="value" style={{ color: 'var(--primary)' }}>{filtered.length}</div><div className="label">Total Students</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon red">⚠️</div>
                <div className="stat-info"><div className="value" style={{ color: 'var(--danger)' }}>{failing.length}</div><div className="label">Students with Failing Grades</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">✅</div>
                <div className="stat-info"><div className="value" style={{ color: 'var(--success)' }}>{filtered.length - failing.length}</div><div className="label">Students Passing</div></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon yellow">📚</div>
                <div className="stat-info">
                  <div className="value" style={{ color: 'var(--warning)' }}>
                    {filtered.length ? (filtered.reduce((a,p) => a + Number(p.gwa||0), 0) / filtered.length).toFixed(2) : '—'}
                  </div>
                  <div className="label">Average GWA</div>
                </div>
              </div>
            </div>

            {failing.length > 0 && (
              <div className="card" style={{ marginBottom: 20, borderColor: 'rgba(248,113,113,0.4)' }}>
                <div className="card-header">
                  <div>
                    <div className="card-title" style={{ color: 'var(--danger)' }}>⚠️ Students with Failing Grades</div>
                    <div className="card-subtitle">{failing.length} student(s) need attention</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {failing.map(p => (
                    <div key={p.student._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(248,113,113,0.06)', borderRadius: 8, border: '1px solid rgba(248,113,113,0.2)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{p.student.firstName} {p.student.lastName}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>{p.student.studentId}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ background: 'rgba(248,113,113,0.15)', color: 'var(--danger)', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{p.failingCount} failing</span>
                        <span style={{ fontSize: 12, color: 'var(--text2)' }}>GWA: {p.gwa}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card">
              <div className="card-header">
                <div className="card-title">All Students Performance</div>
                <div className="search-wrap" style={{ minWidth: 200 }}>
                  <input className="search-input" placeholder="Search student…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Student</th><th>Student ID</th><th>Subjects</th><th>GWA</th><th>Failing</th><th>Standing</th></tr></thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.student._id}>
                        <td style={{ fontWeight: 500 }}>{p.student.firstName} {p.student.lastName}</td>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{p.student.studentId || '—'}</td>
                        <td style={{ textAlign: 'center' }}>{p.subjects.length}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, fontFamily: 'var(--mono)' }}>{p.gwa || '—'}</td>
                        <td style={{ textAlign: 'center' }}>
                          {p.failingCount > 0
                            ? <span style={{ color: 'var(--danger)', fontWeight: 700 }}>{p.failingCount}</span>
                            : <span style={{ color: 'var(--success)' }}>0</span>}
                        </td>
                        <td><span className={`badge badge-${p.failingCount > 0 ? 'rejected' : 'approved'}`}>{p.failingCount > 0 ? 'At Risk' : 'Good Standing'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
