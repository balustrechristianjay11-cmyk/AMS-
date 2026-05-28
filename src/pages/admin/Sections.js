import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const EMPTY_SECTION = { name: '', yearLevel: 1, semester: '', academicYear: '', adviser: '', maxStudents: 40, strand: '' };

export default function Sections({ department = 'cs' }) {
  const isSHS = department === 'shs';
  const departmentValue = isSHS ? 'SHS' : 'Computer Science';
  const [sections, setSections] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [years, setYears] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [strands, setStrands] = useState([]);
  const [modal, setModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [form, setForm] = useState(EMPTY_SECTION);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [filterSem, setFilterSem] = useState('');
  const [addStudentId, setAddStudentId] = useState('');
  const [subjectModal, setSubjectModal] = useState(false);
  const [newSubject, setNewSubject] = useState({ subject: '', instructor: '' });
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const load = () => {
    const q = filterSem ? `?semester=${filterSem}` : '';
    api.get(`/sections${q}`).then(r => {
      const list = r.data.filter(s => isSHS ? [11, 12].includes(s.yearLevel) : [1, 2, 3, 4].includes(s.yearLevel));
      setSections(list);
    });
  };

  const refreshInstructors = () => {
    api.get(`/users/instructors?department=${encodeURIComponent(departmentValue)}`).then(r => setInstructors(r.data));
  };

  useEffect(() => {
    Promise.all([
      api.get('/semesters'), api.get('/academic-years'),
      api.get(`/users/instructors?department=${encodeURIComponent(departmentValue)}`), api.get(`/users/students?department=${encodeURIComponent(departmentValue)}`),
      api.get('/subjects'), api.get('/strands')
    ]).then(([sem, ay, ins, stu, sub, st]) => {
      setSemesters(sem.data); setYears(ay.data);
      setInstructors(ins.data); setAllStudents(stu.data);
      setAllSubjects(sub.data.filter(s => isSHS ? [11, 12].includes(s.yearLevel) : [1, 2, 3, 4].includes(s.yearLevel)));
      setStrands(st.data || []);
    });
  }, [departmentValue, isSHS]);

  useEffect(() => { load(); }, [filterSem, departmentValue]);

  useEffect(() => {
    // Auto-refresh sections every 3 seconds to pick up changes
    const interval = setInterval(() => {
      load();
      refreshInstructors();
    }, 3000);
    
    // Also refresh when the page becomes visible (user switches back to this tab)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        load();
        refreshInstructors();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [filterSem]);

  const openAdd = () => {
    setForm({ ...EMPTY_SECTION, yearLevel: isSHS ? 11 : 1, semester: semesters[0]?._id || '', academicYear: years[0]?._id || '', strand: '' });
    setEditing(null); setModal(true);
  };
  const openEdit = s => {
    setForm({ name: s.name, yearLevel: s.yearLevel, semester: s.semester?._id || '', academicYear: s.academicYear?._id || '', adviser: s.adviser?._id || '', maxStudents: s.maxStudents, strand: s.strand?._id || '' });
    setEditing(s._id); setModal(true);
  };

  const save = async e => {
    e.preventDefault();
    try {
      const saveData = { ...form, adviser: form.adviser && form.adviser.trim() ? form.adviser : null };
      console.log('Saving section:', form.name, 'with adviser:', saveData.adviser);
      
      let response;
      if (editing) {
        response = await api.put(`/sections/${editing}`, saveData);
        console.log('Backend response adviser:', response.data.adviser);
        // Immediately update the sections array with fresh data
        const updatedSections = sections.map(s => s._id === editing ? { ...response.data } : s);
        setSections(updatedSections);
      } else {
        response = await api.post('/sections', saveData);
        setSections([...sections, response.data]);
      }
      setMsg({ text: 'Section saved successfully', type: 'success' }); 
      setModal(false);
      setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    } catch (err) { 
      console.error('Error saving:', err);
      setMsg({ text: err.response?.data?.message || 'Error saving section', type: 'error' }); 
    }
  };

  const remove = async id => { if (!window.confirm('Delete section?')) return; await api.delete(`/sections/${id}`); load(); };

  const viewDetail = async s => {
    const r = await api.get(`/sections/${s._id}`);
    setSelected(r.data); setDetailModal(true);
  };

  const addStudent = async () => {
    if (!addStudentId) return;
    try {
      await api.post(`/sections/${selected._id}/students`, { studentId: addStudentId });
      const r = await api.get(`/sections/${selected._id}`); setSelected(r.data);
      setAddStudentId(''); setMsg({ text: 'Student added', type: 'success' });
    } catch (err) { setMsg({ text: err.response?.data?.message || 'Error', type: 'error' }); }
  };

  const removeStudent = async (studentId) => {
    await api.delete(`/sections/${selected._id}/students/${studentId}`);
    const r = await api.get(`/sections/${selected._id}`); setSelected(r.data);
  };

  const addSubjectToSection = async e => {
    e.preventDefault();
    if (!selected) return;
    const subjects = [...(selected.subjects || []), newSubject];
    await api.put(`/sections/${selected._id}`, { subjects });
    const r = await api.get(`/sections/${selected._id}`); setSelected(r.data);
    setSubjectModal(false); setNewSubject({ subject: '', instructor: '' });
    load();
  };

  const removeSubject = async (subjectId) => {
    const subjects = selected.subjects.filter(ss => ss._id !== subjectId);
    await api.put(`/sections/${selected._id}`, { subjects: subjects.map(ss => ({ subject: ss.subject?._id, instructor: ss.instructor?._id, schedule: ss.schedule, room: ss.room })) });
    const r = await api.get(`/sections/${selected._id}`); setSelected(r.data); load();
  };

  return (
    <>
      <div className="page-header">
        <div><h1>{isSHS ? 'SHS Sections' : 'CS Sections'}</h1><p>{isSHS ? 'Manage SHS sections, strands, students, and subject assignments' : 'Manage CS sections, students, and subject assignments'}</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Create Section</button>
      </div>
      <div className="page-body">
        {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>}
        <div className="card">
          <div className="toolbar">
            <select className="form-control" style={{ maxWidth: 220 }} value={filterSem} onChange={e => setFilterSem(e.target.value)}>
              <option value="">All Semesters</option>
              {semesters.map(s => <option key={s._id} value={s._id}>{s.name} {s.academicYear?.year}</option>)}
            </select>
            <span style={{ color: 'var(--text2)', fontSize: 13 }}>{sections.length} section(s)</span>
          </div>
          {sections.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🏫</div><h3>No sections found</h3><p>Create a section to get started.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Section</th><th>Year Level</th><th>Strand</th><th>Semester</th><th>Adviser</th><th>Students</th><th>Subjects</th><th>Actions</th></tr></thead>
                <tbody>
                  {sections.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td style={{ textAlign: 'center' }}>{s.yearLevel}{s.yearLevel >= 11 ? '' : ['','st','nd','rd','th'][s.yearLevel]} {s.yearLevel >= 11 ? '' : 'Year'}</td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>{s.strand?.name || '-'}</td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>{s.semester?.name} · {s.academicYear?.year}</td>
                      <td style={{ fontSize: 12 }}>{s.adviser ? `${s.adviser.firstName} ${s.adviser.lastName}` : <span style={{ color: 'var(--text2)' }}>None</span>}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{s.students?.length || 0}</span>
                        <span style={{ color: 'var(--text2)', fontSize: 11, marginLeft: 3 }}>/ {s.maxStudents}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}><span className="badge badge-active">{s.subjects?.length || 0}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-primary btn-sm" onClick={() => viewDetail(s)}>Manage</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => remove(s._id)}>Del</button>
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

      {/* Create/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit' : 'Create'} Section</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Section Name</label>
                    <input className="form-control" placeholder="e.g. BSCS-1A" value={form.name} onChange={set('name')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year Level</label>
                    <select className="form-control" value={form.yearLevel} onChange={set('yearLevel')}>
                      {(isSHS ? [11,12] : [1,2,3,4]).map(y => <option key={y} value={y}>{y >= 11 ? `Grade ${y}` : `${y}${['','st','nd','rd','th'][y]} Year`}</option>)}
                    </select>
                  </div>
                </div>
                {isSHS && (
                  <div className="form-group">
                    <label className="form-label">Strand (optional)</label>
                    <select className="form-control" value={form.strand} onChange={set('strand')}>
                      <option value="">General / None</option>
                      {strands.map(st => <option key={st._id} value={st._id}>{st.name}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Academic Year</label>
                  <select className="form-control" value={form.academicYear} onChange={set('academicYear')} required>
                    <option value="">Select...</option>
                    {years.map(y => <option key={y._id} value={y._id}>{y.year}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select className="form-control" value={form.semester} onChange={set('semester')} required>
                    <option value="">Select...</option>
                    {semesters.map(s => <option key={s._id} value={s._id}>{s.name} · {s.academicYear?.year}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Adviser (Optional)</label>
                  <select className="form-control" value={form.adviser} onChange={set('adviser')}>
                    <option value="">No Adviser</option>
                    {instructors.map(i => <option key={i._id} value={i._id}>{i.firstName} {i.lastName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Max Students</label>
                  <input className="form-control" type="number" min="1" max="60" value={form.maxStudents} onChange={set('maxStudents')} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Section</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail / Manage Modal */}
      {detailModal && selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && (() => { load(); refreshInstructors(); setDetailModal(false); })()}>
          <div className="modal modal-xl">
            <div className="modal-header">
              <div>
                <div className="modal-title">Section: {selected.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{selected.semester?.name} · {selected.academicYear?.year} · Year {selected.yearLevel}</div>
              </div>
              <button className="modal-close" onClick={() => { load(); refreshInstructors(); setDetailModal(false); }}>✕</button>
            </div>
            <div className="modal-body">
              <div className="grid-2" style={{ gap: 20 }}>
                {/* Students */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Students ({selected.students?.length}/{selected.maxStudents})</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <select className="form-control" style={{ flex: 1 }} value={addStudentId} onChange={e => setAddStudentId(e.target.value)}>
                      <option value="">Add a student...</option>
                      {allStudents.filter(s => !selected.students?.some(ss => ss._id === s._id)).map(s => (
                        <option key={s._id} value={s._id}>{s.firstName} {s.lastName} {s.studentId ? `(${s.studentId})` : ''}</option>
                      ))}
                    </select>
                    <button className="btn btn-primary btn-sm" onClick={addStudent}>Add</button>
                  </div>
                  <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {selected.students?.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text2)' }}>No students enrolled</p> : selected.students?.map(s => (
                      <div key={s._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--bg3)', borderRadius: 6 }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{s.firstName} {s.lastName}</div>
                          {s.studentId && <div style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{s.studentId}</div>}
                        </div>
                        <button className="btn btn-danger btn-sm" onClick={() => removeStudent(s._id)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subjects */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Subjects ({selected.subjects?.length})</div>
                    <button className="btn btn-primary btn-sm" onClick={() => setSubjectModal(true)}>+ Assign</button>
                  </div>
                  <div style={{ maxHeight: 290, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {selected.subjects?.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text2)' }}>No subjects assigned</p> : selected.subjects?.map(ss => (
                      <div key={ss._id} style={{ padding: '9px 12px', background: 'var(--bg3)', borderRadius: 6, border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono)' }}>{ss.subject?.code}</div>
                            <div style={{ fontSize: 13, fontWeight: 500, marginTop: 1 }}>{ss.subject?.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>
                              {ss.instructor ? `👨‍🏫 ${ss.instructor.firstName} ${ss.instructor.lastName}` : '⚠️ No instructor'}
                            </div>
                          </div>
                          <button className="btn btn-danger btn-sm" style={{ marginLeft: 8 }} onClick={() => removeSubject(ss._id)}>✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {subjectModal && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={e => e.target === e.currentTarget && setSubjectModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Assign Subject to {selected?.name}</div>
              <button className="modal-close" onClick={() => setSubjectModal(false)}>✕</button>
            </div>
            <form onSubmit={addSubjectToSection}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select className="form-control" value={newSubject.subject} onChange={e => setNewSubject({ ...newSubject, subject: e.target.value })} required>
                    <option value="">Select Subject...</option>
                    {allSubjects
                      .filter(s => !selected || s.yearLevel === selected.yearLevel)
                      .map(s => <option key={s._id} value={s._id}>{s.code} — {s.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Instructor</label>
                  <select className="form-control" value={newSubject.instructor} onChange={e => setNewSubject({ ...newSubject, instructor: e.target.value })}>
                    <option value="">Assign Later</option>
                    {instructors.map(i => <option key={i._id} value={i._id}>{i.firstName} {i.lastName}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSubjectModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
