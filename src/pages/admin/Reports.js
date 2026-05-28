import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

export default function Reports() {
  const [tab, setTab] = useState('summary');
  const [semesters, setSemesters] = useState([]);
  const [years, setYears] = useState([]);
  const [sections, setSections] = useState([]);
  const [filters, setFilters] = useState({ semester: '', academicYear: '', section: '' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const setF = k => e => setFilters({ ...filters, [k]: e.target.value });

  useEffect(() => {
    Promise.all([api.get('/semesters'), api.get('/academic-years'), api.get('/sections')]).then(([s, y, sec]) => {
      setSemesters(s.data); setYears(y.data); setSections(sec.data);
    });
  }, []);

  const q = () => new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([,v]) => v))).toString();

  const loadReport = async () => {
    setLoading(true);
    try {
      let r;
      if (tab === 'summary') r = await api.get(`/reports/semester-summary?${q()}`);
      else if (tab === 'performance') r = await api.get(`/reports/student-performance?${q()}`);
      else if (tab === 'distribution') r = await api.get(`/reports/grade-distribution?${q()}`);
      else if (tab === 'teaching') r = await api.get(`/reports/teaching-load?${q()}`);
      else if (tab === 'section' && filters.section) r = await api.get(`/reports/section/${filters.section}`);
      setData(r?.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const exportCSV = () => {
    if (!data) return;
    let rows = [], headers = [];
    if (tab === 'performance' && Array.isArray(data)) {
      headers = ['Name', 'Student ID', 'GWA', 'Failing Count', 'Subjects'];
      rows = data.map(p => [
        `${p.student?.firstName} ${p.student?.lastName}`,
        p.student?.studentId || '',
        p.gwa, p.failingCount, p.subjects?.length
      ]);
    } else if (tab === 'teaching' && Array.isArray(data)) {
      headers = ['Instructor', 'Subjects Assigned', 'Total Units'];
      rows = data.map(d => [`${d.instructor?.firstName} ${d.instructor?.lastName}`, d.subjects?.length, d.totalUnits]);
    } else if (tab === 'distribution' && data?.overall) {
      headers = ['Remarks', 'Count'];
      rows = Object.entries(data.overall).map(([k, v]) => [k, v]);
    }
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `report-${tab}-${Date.now()}.csv`; a.click();
  };

  const exportPDF = () => {
    if (!data) return;
    const w = window.open('', '_blank');
    let html = `<html><head><title>AMS Report</title><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#f0f0f0}</style></head><body>`;
    html += `<h2>AMS Report — ${tab.charAt(0).toUpperCase()+tab.slice(1)}</h2>`;
    html += `<p>Generated: ${new Date().toLocaleString()}</p>`;
    if (tab === 'summary' && data) {
      html += `<table><tr><th>Metric</th><th>Value</th></tr>`;
      Object.entries(data).forEach(([k,v]) => { html += `<tr><td>${k}</td><td>${v}</td></tr>`; });
      html += `</table>`;
    } else if (tab === 'performance' && Array.isArray(data)) {
      html += `<table><tr><th>Name</th><th>ID</th><th>GWA</th><th>Failing</th></tr>`;
      data.forEach(p => { html += `<tr><td>${p.student?.firstName} ${p.student?.lastName}</td><td>${p.student?.studentId||''}</td><td>${p.gwa||'—'}</td><td>${p.failingCount}</td></tr>`; });
      html += `</table>`;
    } else if (tab === 'teaching' && Array.isArray(data)) {
      html += `<table><tr><th>Instructor</th><th>Subjects</th><th>Total Units</th></tr>`;
      data.forEach(d => { html += `<tr><td>${d.instructor?.firstName} ${d.instructor?.lastName}</td><td>${d.subjects?.length}</td><td>${d.totalUnits}</td></tr>`; });
      html += `</table>`;
    }
    html += `</body></html>`;
    w.document.write(html); w.document.close(); w.print();
  };

  return (
    <>
      <div className="page-header">
        <div><h1>Reports</h1><p>Generate and export academic reports</p></div>
        {data && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={exportCSV}>⬇ CSV</button>
            <button className="btn btn-primary" onClick={exportPDF}>🖨 Print / PDF</button>
          </div>
        )}
      </div>
      <div className="page-body">
        <div className="tabs">
          {[['summary','📋 Semester Summary'],['performance','🎓 Student Performance'],['distribution','📊 Grade Distribution'],['teaching','👨‍🏫 Teaching Load'],['section','🏫 Section Report']].map(([val,label]) => (
            <div key={val} className={`tab${tab===val?' active':''}`} onClick={() => { setTab(val); setData(null); }}>{label}</div>
          ))}
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 150 }}>
              <label className="form-label">Academic Year</label>
              <select className="form-control" value={filters.academicYear} onChange={setF('academicYear')}>
                <option value="">All</option>
                {years.map(y => <option key={y._id} value={y._id}>{y.year}</option>)}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: 180 }}>
              <label className="form-label">Semester</label>
              <select className="form-control" value={filters.semester} onChange={setF('semester')}>
                <option value="">All</option>
                {semesters.map(s => <option key={s._id} value={s._id}>{s.name} · {s.academicYear?.year}</option>)}
              </select>
            </div>
            {['performance','section','distribution'].includes(tab) && (
              <div style={{ flex: 1, minWidth: 150 }}>
                <label className="form-label">Section</label>
                <select className="form-control" value={filters.section} onChange={setF('section')}>
                  <option value="">All</option>
                  {sections.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <button className="btn btn-primary" onClick={loadReport}>Generate Report</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>
        ) : !data ? (
          <div className="empty-state"><div className="empty-icon">📋</div><h3>No report generated</h3><p>Set filters and click "Generate Report".</p></div>
        ) : (
          <div className="card">
            {tab === 'summary' && (
              <div>
                <div className="card-title" style={{ marginBottom: 16 }}>Semester Summary</div>
                <div className="stats-grid">
                  {[
                    ['Total Sections', data.totalSections, 'blue','🏫'],
                    ['Total Students', data.totalStudents, 'green','🎓'],
                    ['Grades Recorded', data.totalGrades, 'yellow','📝'],
                    ['Passing Grades', data.passingGrades, 'green','✅'],
                    ['Failing Grades', data.failingGrades, 'red','❌'],
                    ['Pass Rate', `${data.passRate}%`, 'purple','📈'],
                  ].map(([label, val, color, icon]) => (
                    <div className="stat-card" key={label}>
                      <div className={`stat-icon ${color}`}>{icon}</div>
                      <div className="stat-info"><div className="value">{val}</div><div className="label">{label}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'performance' && Array.isArray(data) && (
              <div>
                <div className="card-title" style={{ marginBottom: 16 }}>Student Performance Report ({data.length} students)</div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Student</th><th>ID</th><th>Subjects</th><th>GWA</th><th>Failing</th><th>Standing</th></tr></thead>
                    <tbody>
                      {data.map(p => (
                        <tr key={p.student?._id}>
                          <td style={{ fontWeight: 500 }}>{p.student?.firstName} {p.student?.lastName}</td>
                          <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{p.student?.studentId || '—'}</td>
                          <td style={{ textAlign: 'center' }}>{p.subjects?.length}</td>
                          <td style={{ textAlign: 'center', fontWeight: 700, fontFamily: 'var(--mono)' }}>{p.gwa || '—'}</td>
                          <td style={{ textAlign: 'center', color: p.failingCount > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>{p.failingCount}</td>
                          <td><span className={`badge badge-${p.failingCount > 0 ? 'rejected' : 'approved'}`}>{p.failingCount > 0 ? 'At Risk' : 'Good Standing'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'distribution' && data.overall && (
              <div>
                <div className="card-title" style={{ marginBottom: 16 }}>Grade Distribution ({data.total} total grades)</div>
                <div className="stats-grid">
                  {Object.entries(data.overall).map(([k,v]) => (
                    <div className="stat-card" key={k}>
                      <div className={`stat-icon ${k === 'Passed' ? 'green' : k === 'Failed' ? 'red' : 'yellow'}`}>
                        {k === 'Passed' ? '✅' : k === 'Failed' ? '❌' : '📋'}
                      </div>
                      <div className="stat-info"><div className="value">{v}</div><div className="label">{k}</div></div>
                    </div>
                  ))}
                </div>
                {data.bySubject?.length > 0 && (
                  <>
                    <div style={{ fontSize: 14, fontWeight: 600, margin: '20px 0 12px' }}>Distribution by Subject</div>
                    <div className="table-wrapper">
                      <table>
                        <thead><tr><th>Subject</th><th>Passed</th><th>Failed</th><th>Incomplete</th><th>Dropped</th></tr></thead>
                        <tbody>
                          {data.bySubject.map(b => (
                            <tr key={b.subject?._id}>
                              <td><span style={{ fontFamily: 'var(--mono)', color: 'var(--primary)', fontWeight: 600 }}>{b.subject?.code}</span> {b.subject?.name}</td>
                              <td style={{ color: 'var(--success)', fontWeight: 600 }}>{b.dist.Passed}</td>
                              <td style={{ color: 'var(--danger)', fontWeight: 600 }}>{b.dist.Failed}</td>
                              <td style={{ color: 'var(--warning)' }}>{b.dist.Incomplete}</td>
                              <td style={{ color: 'var(--text2)' }}>{b.dist.Dropped}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === 'teaching' && Array.isArray(data) && (
              <div>
                <div className="card-title" style={{ marginBottom: 16 }}>Instructor Teaching Load</div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Instructor</th><th>Subjects</th><th>Sections</th><th>Total Units</th></tr></thead>
                    <tbody>
                      {data.map(d => (
                        <tr key={d.instructor?._id}>
                          <td style={{ fontWeight: 500 }}>{d.instructor?.firstName} {d.instructor?.lastName}</td>
                          <td>
                            {d.subjects?.map((s, i) => (
                              <div key={i} style={{ fontSize: 12 }}><span style={{ color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{s.subject?.code}</span> — {s.section?.name}</div>
                            ))}
                          </td>
                          <td style={{ textAlign: 'center' }}>{[...new Set(d.subjects?.map(s => s.section?._id))].length}</td>
                          <td style={{ textAlign: 'center', fontWeight: 700 }}>{d.totalUnits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'section' && data.section && (
              <div>
                <div className="card-title" style={{ marginBottom: 4 }}>Section Report: {data.section.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 16 }}>
                  Adviser: {data.section.adviser ? `${data.section.adviser.firstName} ${data.section.adviser.lastName}` : 'None'} · {data.section.semester?.name} · {data.section.academicYear?.year}
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Student</th><th>Subject</th><th>Grade</th><th>Remarks</th></tr></thead>
                    <tbody>
                      {data.grades?.map(g => (
                        <tr key={g._id}>
                          <td>{g.student?.firstName} {g.student?.lastName}</td>
                          <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--primary)' }}>{g.subject?.code}</td>
                          <td style={{ fontWeight: 700 }}>{g.grade ?? '—'}</td>
                          <td><span className={`badge badge-${g.remarks === 'Passed' ? 'approved' : g.remarks === 'Failed' ? 'rejected' : 'pending'}`}>{g.remarks}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
