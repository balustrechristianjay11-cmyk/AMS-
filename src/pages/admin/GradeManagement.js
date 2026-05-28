import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const REMARKS_OPTS = ['N/A', 'Passed', 'Failed', 'Incomplete', 'Dropped'];

export default function GradeManagement() {
  const [sections, setSections] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState(null);
  const [sectionData, setSectionData] = useState(null);
  const [grades, setGrades] = useState({});
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/sections').then(r => setSections(r.data));
    api.get('/semesters').then(r => setSemesters(r.data));
  }, []);

  const loadSection = async id => {
    if (!id) return;
    const r = await api.get(`/sections/${id}`);
    setSectionData(r.data);
    setSelectedSubjectIdx(null);
    setGrades({});
  };

  const loadGrades = async (subjectIdx) => {
    if (!sectionData) return;
    setSelectedSubjectIdx(subjectIdx);
    const ss = sectionData.subjects[subjectIdx];
    if (!ss) return;
    const r = await api.get(`/grades?section=${sectionData._id}&subject=${ss.subject?._id}`);
    const map = {};
    r.data.forEach(g => { 
      map[g.student._id] = { 
        prelimGrade: g.prelimGrade ?? '', 
        midtermGrade: g.midtermGrade ?? '', 
        preFinalGrade: g.preFinalGrade ?? '', 
        finalGrade: g.finalGrade ?? '', 
        grade: g.grade ?? '', 
        remarks: (typeof g.remarks === 'string' && REMARKS_OPTS.includes(g.remarks)) ? g.remarks : 'N/A', 
        _id: g._id 
      }; 
    });
    // Init missing students
    sectionData.students.forEach(s => {
      if (!map[s._id]) map[s._id] = { prelimGrade: '', midtermGrade: '', preFinalGrade: '', finalGrade: '', grade: '', remarks: 'N/A' };
    });
    setGrades(map);
  };

  const setGradeField = (studentId, field, value) => {
    setGrades(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: value } }));
  };

  const saveGrades = async () => {
    if (!sectionData || selectedSubjectIdx === null) return;
    setSaving(true);
    const ss = sectionData.subjects[selectedSubjectIdx];
    const payload = sectionData.students.map(s => {
      const g = grades[s._id] || {};
      const prelim = g.prelimGrade !== '' ? Number(g.prelimGrade) : undefined;
      const midterm = g.midtermGrade !== '' ? Number(g.midtermGrade) : undefined;
      const preFinal = g.preFinalGrade !== '' ? Number(g.preFinalGrade) : undefined;
      const final = g.finalGrade !== '' ? Number(g.finalGrade) : undefined;
      
      // Auto-calculate average
      const gradeArray = [prelim, midterm, preFinal, final].filter(v => v !== undefined);
      const average = gradeArray.length > 0 ? (gradeArray.reduce((a, b) => a + b, 0) / gradeArray.length) : undefined;
      
      // Ensure remarks is a valid string
      const remarks = (typeof g.remarks === 'string' && REMARKS_OPTS.includes(g.remarks)) ? g.remarks : 'N/A';
      
      return {
        student: s._id,
        subject: ss.subject._id,
        section: sectionData._id,
        semester: sectionData.semester._id,
        academicYear: sectionData.academicYear._id,
        instructor: ss.instructor?._id,
        prelimGrade: prelim,
        midtermGrade: midterm,
        preFinalGrade: preFinal,
        finalGrade: final,
        grade: average !== undefined ? (average / 20).toFixed(2) : undefined,
        remarks: remarks,
      };
    });
    try {
      await api.post('/grades/bulk', { grades: payload });
      setMsg({ text: 'Grades saved successfully!', type: 'success' });
    } catch (err) { setMsg({ text: err.response?.data?.message || 'Error saving', type: 'error' }); }
    finally { setSaving(false); setTimeout(() => setMsg({ text: '', type: '' }), 4000); }
  };

  const deleteGrade = async (gradeId) => {
    if (!window.confirm('Delete this grade record?')) return;
    try {
      await api.delete(`/grades/${gradeId}`);
      setMsg({ text: 'Grade deleted', type: 'success' });
      if (selectedSubjectIdx !== null) loadGrades(selectedSubjectIdx);
    } catch (err) { setMsg({ text: 'Error deleting grade', type: 'error' }); }
  };

  const saveSingleGrade = async (studentId) => {
    if (!sectionData || selectedSubjectIdx === null) return;
    const ss = sectionData.subjects[selectedSubjectIdx];
    const g = grades[studentId] || {};
    const prelim = g.prelimGrade !== '' ? Number(g.prelimGrade) : undefined;
    const midterm = g.midtermGrade !== '' ? Number(g.midtermGrade) : undefined;
    const preFinal = g.preFinalGrade !== '' ? Number(g.preFinalGrade) : undefined;
    const final = g.finalGrade !== '' ? Number(g.finalGrade) : undefined;
    
    const gradeArray = [prelim, midterm, preFinal, final].filter(v => v !== undefined);
    const average = gradeArray.length > 0 ? (gradeArray.reduce((a, b) => a + b, 0) / gradeArray.length) : undefined;
    
    // Ensure remarks is a valid string
    const remarks = (typeof g.remarks === 'string' && REMARKS_OPTS.includes(g.remarks)) ? g.remarks : 'N/A';
    
    try {
      await api.post('/grades', {
        student: studentId,
        subject: ss.subject._id,
        section: sectionData._id,
        semester: sectionData.semester._id,
        academicYear: sectionData.academicYear._id,
        instructor: ss.instructor?._id,
        prelimGrade: prelim,
        midtermGrade: midterm,
        preFinalGrade: preFinal,
        finalGrade: final,
        grade: average !== undefined ? (average / 20).toFixed(2) : undefined,
        remarks: remarks,
      });
      setMsg({ text: 'Grade saved', type: 'success' });
      if (selectedSubjectIdx !== null) loadGrades(selectedSubjectIdx);
      setTimeout(() => setMsg({ text: '', type: '' }), 2000);
    } catch (err) { 
      setMsg({ text: err.response?.data?.message || 'Error saving', type: 'error' });
      setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    }
  };

  const clearGradeRow = (studentId) => {
    setGrades(prev => ({ 
      ...prev, 
      [studentId]: { prelimGrade: '', midtermGrade: '', preFinalGrade: '', finalGrade: '', grade: '', remarks: 'N/A' } 
    }));
  };

  const clearAllGrades = async () => {
    if (!window.confirm('Delete ALL grade records? This cannot be undone!')) return;
    try {
      await api.delete('/grades-clear/all');
      setMsg({ text: 'All grades cleared', type: 'success' });
      setSectionData(null);
      setGrades({});
      setSelectedSubjectIdx(null);
    } catch (err) { setMsg({ text: 'Error clearing grades', type: 'error' }); }
  };

  const currentSubject = sectionData && selectedSubjectIdx !== null ? sectionData.subjects[selectedSubjectIdx] : null;

  return (
    <>
      <div className="page-header">
        <div><h1>Grade Management</h1><p>Enter and manage student grades per section and subject</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          {currentSubject && sectionData && (
            <button className="btn btn-primary" onClick={saveGrades} disabled={saving}>
              {saving ? '⏳ Saving...' : '💾 Save Grades'}
            </button>
          )}
          <button className="btn btn-danger" onClick={clearAllGrades} style={{ opacity: 0.8 }}>🗑️ Clear All Grades</button>
        </div>
      </div>
      <div className="page-body">
        {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20 }}>
          {/* Left panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom: 12 }}>Select Section</div>
              <select className="form-control" value={selectedSection} onChange={e => { setSelectedSection(e.target.value); loadSection(e.target.value); }}>
                <option value="">Choose a section...</option>
                {sections.map(s => <option key={s._id} value={s._id}>{s.name} ({s.semester?.name})</option>)}
              </select>
            </div>

            {sectionData && sectionData.subjects?.length > 0 && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 12 }}>Subjects</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {sectionData.subjects.map((ss, i) => (
                    <div key={ss._id || i} onClick={() => loadGrades(i)} style={{
                      padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                      border: '1px solid', borderColor: selectedSubjectIdx === i ? 'var(--primary)' : 'var(--border)',
                      background: selectedSubjectIdx === i ? 'var(--primary-glow)' : 'var(--bg3)',
                      transition: 'var(--transition)'
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: selectedSubjectIdx === i ? 'var(--primary)' : 'var(--text2)', fontFamily: 'var(--mono)' }}>{ss.subject?.code}</div>
                      <div style={{ fontSize: 12, fontWeight: 500, marginTop: 2 }}>{ss.subject?.name}</div>
                      {ss.instructor && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{ss.instructor.firstName} {ss.instructor.lastName}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right panel - grade table */}
          <div className="card">
            {!sectionData ? (
              <div className="empty-state"><div className="empty-icon">📝</div><h3>Select a section</h3><p>Choose a section from the left to manage grades.</p></div>
            ) : selectedSubjectIdx === null ? (
              <div className="empty-state"><div className="empty-icon">📚</div><h3>Select a subject</h3><p>Click a subject on the left to enter grades.</p></div>
            ) : (
              <>
                <div className="card-header" style={{ marginBottom: 16 }}>
                  <div>
                    <div className="card-title">{currentSubject?.subject?.code} — {currentSubject?.subject?.name}</div>
                    <div className="card-subtitle">
                      {sectionData.name} · {sectionData.semester?.name} · {sectionData.academicYear?.year}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>{sectionData.students?.length} students</div>
                </div>
                {sectionData.students?.length === 0 ? (
                  <div className="empty-state"><div className="empty-icon">🎓</div><h3>No students in this section</h3></div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Student ID</th>
                          <th style={{ textAlign: 'center' }}>Prelim</th>
                          <th style={{ textAlign: 'center' }}>Midterm</th>
                          <th style={{ textAlign: 'center' }}>Pre-Final</th>
                          <th style={{ textAlign: 'center' }}>Final</th>
                          <th style={{ textAlign: 'center' }}>Average</th>
                          <th>Remarks</th>
                          <th style={{ textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sectionData.students.map(s => {
                          const g = grades[s._id] || { prelimGrade: '', midtermGrade: '', preFinalGrade: '', finalGrade: '', grade: '', remarks: 'N/A' };
                          const prelim = g.prelimGrade !== '' ? Number(g.prelimGrade) : undefined;
                          const midterm = g.midtermGrade !== '' ? Number(g.midtermGrade) : undefined;
                          const preFinal = g.preFinalGrade !== '' ? Number(g.preFinalGrade) : undefined;
                          const final = g.finalGrade !== '' ? Number(g.finalGrade) : undefined;
                          const gradeArray = [prelim, midterm, preFinal, final].filter(v => v !== undefined);
                          const average = gradeArray.length > 0 ? (gradeArray.reduce((a, b) => a + b, 0) / gradeArray.length).toFixed(2) : '—';
                          
                          const inp = (field, w = 65) => (
                            <input type="number" min="0" max="100" step="0.01"
                              style={{ width: w, textAlign: 'center', padding: '5px 6px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontFamily: 'var(--mono)', fontSize: 13 }}
                              value={g[field]}
                              onChange={e => setGradeField(s._id, field, e.target.value)}
                            />
                          );
                          return (
                            <tr key={s._id}>
                              <td style={{ fontWeight: 500 }}>{s.firstName} {s.lastName}</td>
                              <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{s.studentId || '—'}</td>
                              <td style={{ textAlign: 'center' }}>{inp('prelimGrade')}</td>
                              <td style={{ textAlign: 'center' }}>{inp('midtermGrade')}</td>
                              <td style={{ textAlign: 'center' }}>{inp('preFinalGrade')}</td>
                              <td style={{ textAlign: 'center' }}>{inp('finalGrade')}</td>
                              <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--primary)' }}>{average}</td>
                              <td>
                                <select
                                  style={{ padding: '5px 8px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 12, fontFamily: 'var(--font)' }}
                                  value={g.remarks}
                                  onChange={e => setGradeField(s._id, 'remarks', e.target.value)}
                                >
                                  {REMARKS_OPTS.map(r => <option key={r}>{r}</option>)}
                                </select>
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                                  <button className="btn btn-primary btn-sm" onClick={() => saveSingleGrade(s._id)}>Save</button>
                                  <button className="btn btn-secondary btn-sm" onClick={() => clearGradeRow(s._id)}>Clear</button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
