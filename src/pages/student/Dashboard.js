import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export function StudentDashboard() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/sections/my-section'), api.get('/grades/my-grades')]).then(([s, g]) => {
      setSections(s.data); setGrades(g.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const currentSection = sections[0];
  const passing = grades.filter(g => g.remarks === 'Passed').length;
  const failing = grades.filter(g => g.remarks === 'Failed').length;
  const gwa = grades.filter(g => g.grade).length
    ? (grades.filter(g => g.grade).reduce((a, g) => a + g.grade, 0) / grades.filter(g => g.grade).length).toFixed(2)
    : null;

  return (
    <>
      <div className="page-header">
        <div><h1>Welcome, {user?.firstName}!</h1><p>Student Portal — CS Department</p></div>
        {currentSection && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{currentSection.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{currentSection.semester?.name} · {currentSection.academicYear?.year}</div>
          </div>
        )}
      </div>
      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon blue">📚</div><div className="stat-info"><div className="value" style={{ color: 'var(--primary)' }}>{currentSection?.subjects?.length || 0}</div><div className="label">Enrolled Subjects</div></div></div>
          <div className="stat-card"><div className="stat-icon green">✅</div><div className="stat-info"><div className="value" style={{ color: 'var(--success)' }}>{passing}</div><div className="label">Subjects Passed</div></div></div>
          <div className="stat-card"><div className="stat-icon red">❌</div><div className="stat-info"><div className="value" style={{ color: 'var(--danger)' }}>{failing}</div><div className="label">Subjects Failed</div></div></div>
          <div className="stat-card"><div className="stat-icon purple">📊</div><div className="stat-info"><div className="value" style={{ color: 'var(--accent)' }}>{gwa || '—'}</div><div className="label">Current GWA</div></div></div>
        </div>

        <div className="grid-2">
          {currentSection && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 14 }}>Current Enrollment</div>
              <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '14px', marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{currentSection.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>
                  {currentSection.semester?.name} · {currentSection.academicYear?.year}
                </div>
                {currentSection.adviser && (
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>
                    Adviser: {currentSection.adviser.firstName} {currentSection.adviser.lastName}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 8 }}>
                Subjects
              </div>
              {currentSection.subjects?.map(ss => (
                <div key={ss._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6, marginBottom: 4 }}>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{ss.subject?.code}</span>
                    <span style={{ fontSize: 12, marginLeft: 8 }}>{ss.subject?.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{ss.subject?.units}u</span>
                </div>
              ))}
            </div>
          )}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Recent Grades</div>
            {grades.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}><div className="empty-icon">📝</div><p>No grades recorded yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {grades.slice(0, 8).map(g => {
                  const badgeColor = 
                    g.remarks === 'Passed' ? 'approved' :
                    g.remarks === 'Failed' ? 'rejected' :
                    g.remarks === 'Incomplete' ? 'pending' :
                    'secondary';
                  return (
                    <div key={g._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{g.subject?.code}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{g.semester?.name}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className={`badge badge-${badgeColor}`} style={{ fontSize: 10 }}>
                          {String(g.remarks)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export function StudentSubjects() {
  const [sections, setSections] = useState([]);
  useEffect(() => { api.get('/sections/my-section').then(r => setSections(r.data)); }, []);
  const section = sections[0];

  return (
    <>
      <div className="page-header"><div><h1>My Subjects</h1><p>Current semester enrolled subjects</p></div></div>
      <div className="page-body">
        {!section ? (
          <div className="empty-state"><div className="empty-icon">📚</div><h3>No section assigned</h3><p>You haven't been assigned to a section yet.</p></div>
        ) : (
          <>
            <div className="card" style={{ marginBottom: 20, borderLeft: '3px solid var(--primary)' }}>
              <div style={{ fontSize: 13 }}>
                <span style={{ fontWeight: 700 }}>{section.name}</span>
                <span style={{ color: 'var(--text2)', marginLeft: 12 }}>{section.semester?.name} · {section.academicYear?.year}</span>
                {section.adviser && <span style={{ color: 'var(--text2)', marginLeft: 12 }}>Adviser: {section.adviser.firstName} {section.adviser.lastName}</span>}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {section.subjects?.map(ss => (
                <div key={ss._id} className="card" style={{ borderTop: '3px solid var(--primary)' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)', marginBottom: 4 }}>{ss.subject?.code}</div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>{ss.subject?.name}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {[
                      ['Instructor', ss.instructor ? `${ss.instructor.firstName} ${ss.instructor.lastName}` : 'TBA'],
                      ['Units', `${ss.subject?.units} unit(s)`],
                      ['Schedule', ss.schedule || '—'],
                      ['Room', ss.room || '—'],
                    ].map(([k, v]) => (
                      <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                        <span style={{ color: 'var(--text2)' }}>{k}</span>
                        <span style={{ fontWeight: 500 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export function StudentGrades() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/grades/my-grades').then(r => setGrades(r.data)).finally(() => setLoading(false)); }, []);

  const bySemester = {};
  grades.forEach(g => {
    const key = g.semester?._id || 'unknown';
    if (!bySemester[key]) bySemester[key] = { label: `${g.semester?.name} ${g.academicYear?.year || ''}`, grades: [] };
    bySemester[key].grades.push(g);
  });

  const gwa = grades.filter(g => g.grade).length
    ? (grades.filter(g => g.grade).reduce((a, g) => a + g.grade, 0) / grades.filter(g => g.grade).length).toFixed(2) : null;

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <>
      <div className="page-header">
        <div><h1>My Grades</h1><p>Academic performance record</p></div>
        {gwa && <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Overall GWA</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{gwa}</div>
        </div>}
      </div>
      <div className="page-body">
        {grades.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📝</div><h3>No grades recorded</h3><p>Your grades will appear here once entered by your instructors.</p></div>
        ) : (
          Object.values(bySemester).map((sem, i) => {
            const semGwa = sem.grades.filter(g => g.grade).length
              ? (sem.grades.filter(g => g.grade).reduce((a, g) => a + g.grade, 0) / sem.grades.filter(g => g.grade).length).toFixed(2) : null;
            return (
              <div key={i} className="card" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <div><div className="card-title">{sem.label}</div><div className="card-subtitle">{sem.grades.length} subject(s)</div></div>
                  {semGwa && <div style={{ fontFamily: 'var(--mono)', fontWeight: 700, fontSize: 18, color: 'var(--primary)' }}>GWA: {semGwa}</div>}
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Subject</th><th>Subject Name</th><th style={{textAlign:'center'}}>Midterm</th><th style={{textAlign:'center'}}>Final</th><th style={{textAlign:'center'}}>Grade</th><th>Remarks</th><th>Instructor</th></tr></thead>
                    <tbody>
                      {sem.grades.map(g => (
                        <tr key={g._id}>
                          <td style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: 'var(--primary)', fontSize: 12 }}>{g.subject?.code}</td>
                          <td style={{ fontWeight: 500 }}>{g.subject?.name}</td>
                          <td style={{ textAlign: 'center', fontFamily: 'var(--mono)' }}>{g.midtermGrade ?? '—'}</td>
                          <td style={{ textAlign: 'center', fontFamily: 'var(--mono)' }}>{g.finalGrade ?? '—'}</td>
                          <td style={{ textAlign: 'center', fontWeight: 700, fontFamily: 'var(--mono)', fontSize: 16 }}>{g.grade ?? '—'}</td>
                          <td><span className={`badge badge-${g.remarks === 'Passed' ? 'approved' : g.remarks === 'Failed' ? 'rejected' : 'pending'}`}>{g.remarks}</span></td>
                          <td style={{ fontSize: 12, color: 'var(--text2)' }}>{g.instructor ? `${g.instructor.firstName} ${g.instructor.lastName}` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

export function StudentProfile() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  useEffect(() => { api.get('/sections/my-section').then(r => setSections(r.data)); }, []);
  const section = sections[0];

  return (
    <>
      <div className="page-header"><div><h1>My Profile</h1><p>Personal academic information</p></div></div>
      <div className="page-body">
        <div style={{ maxWidth: 600 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--primary-glow)', border: '2px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{user?.email}</div>
                <span className="badge badge-approved" style={{ marginTop: 6 }}>Student</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                ['Student ID', user?.studentId || '—'],
                ['Email', user?.email],
                ['Contact', user?.contactNumber || '—'],
                ['Department', user?.department || 'Computer Science'],
                ['Account Status', null],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '12px 14px', background: 'var(--bg3)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text2)', marginBottom: 4 }}>{k}</div>
                  {v ? <div style={{ fontWeight: 500 }}>{v}</div> : <span className={`badge badge-${user?.status}`}>{user?.status}</span>}
                </div>
              ))}
            </div>
          </div>
          {section && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 12 }}>Current Section</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{section.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{section.semester?.name} · {section.academicYear?.year}</div>
                </div>
                <span style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '6px 14px', borderRadius: 20, fontWeight: 600, fontSize: 13 }}>
                  Year {section.yearLevel}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default StudentDashboard;
