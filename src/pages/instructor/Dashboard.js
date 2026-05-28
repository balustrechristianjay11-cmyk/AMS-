import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sections/my-sections').then(r => setSections(r.data)).finally(() => setLoading(false));
  }, []);

  const allSubjects = [];
  const seen = new Set();
  sections.forEach(sec => {
    sec.subjects?.forEach(ss => {
      if (ss.instructor?._id === user?._id && ss.subject && !seen.has(ss.subject._id)) {
        seen.add(ss.subject._id);
        allSubjects.push({ ...ss.subject, section: sec.name, schedule: ss.schedule });
      }
    });
  });

  const totalStudents = [...new Set(sections.flatMap(s => s.students?.map(st => st._id) || []))].length;
  const totalUnits = allSubjects.reduce((a, s) => a + (s.units || 0), 0);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.firstName}!</h1>
          <p>Instructor Dashboard — CS Department</p>
        </div>
      </div>
      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon blue">📚</div><div className="stat-info"><div className="value" style={{ color: 'var(--primary)' }}>{allSubjects.length}</div><div className="label">Subjects Assigned</div></div></div>
          <div className="stat-card"><div className="stat-icon green">🏫</div><div className="stat-info"><div className="value" style={{ color: 'var(--success)' }}>{sections.length}</div><div className="label">Sections Handled</div></div></div>
          <div className="stat-card"><div className="stat-icon yellow">🎓</div><div className="stat-info"><div className="value" style={{ color: 'var(--warning)' }}>{totalStudents}</div><div className="label">Total Students</div></div></div>
          <div className="stat-card"><div className="stat-icon purple">🔢</div><div className="stat-info"><div className="value" style={{ color: 'var(--accent)' }}>{totalUnits}</div><div className="label">Total Teaching Units</div></div></div>
        </div>

        <div className="grid-2">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>My Subjects</div>
            {allSubjects.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}><div className="empty-icon">📚</div><p>No subjects assigned yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {allSubjects.map(s => (
                  <div key={s._id} style={{ padding: '10px 14px', background: 'var(--bg3)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{s.code}</div>
                        <div style={{ fontWeight: 500, fontSize: 13, marginTop: 2 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>Section: {s.section}{s.schedule ? ` · ${s.schedule}` : ''}</div>
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600 }}>{s.units}u</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>My Sections</div>
            {sections.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}><div className="empty-icon">🏫</div><p>No sections assigned yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {sections.map(s => (
                  <div key={s._id} style={{ padding: '10px 14px', background: 'var(--bg3)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{s.semester?.name} · {s.academicYear?.year}</div>
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{s.students?.length || 0} students</span>
                    </div>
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
