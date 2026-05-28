import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export function MySubjects() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  useEffect(() => { api.get('/sections/my-sections').then(r => setSections(r.data)); }, []);

  const subjects = [];
  const seen = new Set();
  sections.forEach(sec => {
    sec.subjects?.forEach(ss => {
      if (ss.instructor?._id === user?._id && ss.subject && !seen.has(ss.subject._id + sec._id)) {
        seen.add(ss.subject._id + sec._id);
        subjects.push({ ...ss.subject, section: sec, schedule: ss.schedule, room: ss.room });
      }
    });
  });

  return (
    <>
      <div className="page-header"><div><h1>My Subjects</h1><p>{subjects.length} subject assignment(s)</p></div></div>
      <div className="page-body">
        {subjects.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📚</div><h3>No subjects assigned</h3><p>Contact the admin if you believe this is incorrect.</p></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {subjects.map((s, i) => (
              <div key={i} className="card" style={{ borderTop: '3px solid var(--primary)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)', marginBottom: 6 }}>{s.code}</div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{s.name}</div>
                {s.description && <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>{s.description}</div>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {[
                    ['Section', s.section?.name],
                    ['Units', `${s.units} unit(s)`],
                    ['Type', s.type],
                    ['Schedule', s.schedule || '—'],
                    ['Room', s.room || '—'],
                    ['Semester', s.section?.semester?.name],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text2)' }}>{k}</span>
                      <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function MySections() {
  const [sections, setSections] = useState([]);
  const [selected, setSelected] = useState(null);
  useEffect(() => { api.get('/sections/my-sections').then(r => setSections(r.data)); }, []);

  return (
    <>
      <div className="page-header"><div><h1>My Sections</h1><p>{sections.length} section(s) assigned</p></div></div>
      <div className="page-body">
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 20 }}>
          <div className="card">
            {sections.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🏫</div><h3>No sections assigned</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Section</th><th>Year Level</th><th>Semester</th><th>Adviser</th><th>Students</th><th></th></tr></thead>
                  <tbody>
                    {sections.map(s => (
                      <tr key={s._id} style={{ cursor: 'pointer', background: selected?._id === s._id ? 'var(--primary-glow)' : '' }} onClick={() => setSelected(s)}>
                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                        <td>{s.yearLevel}{['','st','nd','rd','th'][s.yearLevel]} Year</td>
                        <td style={{ fontSize: 12, color: 'var(--text2)' }}>{s.semester?.name} · {s.academicYear?.year}</td>
                        <td style={{ fontSize: 12 }}>{s.adviser ? `${s.adviser.firstName} ${s.adviser.lastName}` : '—'}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{s.students?.length || 0}</td>
                        <td><button className="btn btn-primary btn-sm">View</button></td>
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
                <div><div className="card-title">{selected.name}</div><div className="card-subtitle">{selected.semester?.name}</div></div>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 8 }}>Subjects in This Section</div>
                {selected.subjects?.map(ss => (
                  <div key={ss._id} style={{ padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6, marginBottom: 6 }}>
                    <div style={{ fontWeight: 600, fontSize: 12, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{ss.subject?.code}</div>
                    <div style={{ fontSize: 12 }}>{ss.subject?.name}</div>
                    {ss.schedule && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{ss.schedule}</div>}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 8 }}>Students ({selected.students?.length})</div>
                {selected.students?.map(s => (
                  <div key={s._id} style={{ padding: '7px 10px', background: 'var(--bg3)', borderRadius: 6, marginBottom: 4, fontSize: 13 }}>
                    <div style={{ fontWeight: 500 }}>{s.firstName} {s.lastName}</div>
                    {s.studentId && <div style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{s.studentId}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function InstructorStudents() {
  const [sections, setSections] = useState([]);
  const [search, setSearch] = useState('');
  const [filterSection, setFilterSection] = useState('');
  useEffect(() => { api.get('/sections/my-sections').then(r => setSections(r.data)); }, []);

  const allStudents = [];
  const seen = new Set();
  sections.forEach(sec => {
    if (filterSection && sec._id !== filterSection) return;
    sec.students?.forEach(s => {
      if (!seen.has(s._id)) { seen.add(s._id); allStudents.push({ ...s, section: sec.name, semester: sec.semester?.name }); }
    });
  });

  const filtered = allStudents.filter(s =>
    `${s.firstName} ${s.lastName} ${s.studentId}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header"><div><h1>My Students</h1><p>{filtered.length} student(s) in your sections</p></div></div>
      <div className="page-body">
        <div className="card">
          <div className="toolbar">
            <div className="search-wrap" style={{ flex: 1 }}>
              <input className="search-input" placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="form-control" style={{ maxWidth: 200 }} value={filterSection} onChange={e => setFilterSection(e.target.value)}>
              <option value="">All Sections</option>
              {sections.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🎓</div><h3>No students found</h3></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Student</th><th>Student ID</th><th>Email</th><th>Section</th><th>Semester</th></tr></thead>
                <tbody>
                  {filtered.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 500 }}>{s.firstName} {s.lastName}</td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{s.studentId || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text2)' }}>{s.email}</td>
                      <td><span className="badge badge-active">{s.section}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text2)' }}>{s.semester}</td>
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

export default MySubjects;
