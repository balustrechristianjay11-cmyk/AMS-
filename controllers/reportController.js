const Grade = require('../models/Grade');
const Section = require('../models/Section');
const User = require('../models/User');
const Subject = require('../models/Subject');

exports.studentPerformance = async (req, res) => {
  try {
    const { academicYear, semester, section } = req.query;
    const filter = {};
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (section) filter.section = section;

    const grades = await Grade.find(filter)
      .populate('student', 'firstName lastName studentId')
      .populate('subject', 'code name units')
      .populate('section', 'name')
      .populate('semester', 'name')
      .populate('academicYear', 'year');

    const studentMap = {};
    grades.forEach(g => {
      const sid = g.student._id.toString();
      if (!studentMap[sid]) {
        studentMap[sid] = { student: g.student, subjects: [], totalUnits: 0, gwa: 0, failingCount: 0 };
      }
      studentMap[sid].subjects.push({ subject: g.subject, grade: g.grade, remarks: g.remarks });
      if (g.remarks === 'Failed') studentMap[sid].failingCount++;
    });

    Object.values(studentMap).forEach(s => {
      const validGrades = s.subjects.filter(sg => sg.grade);
      if (validGrades.length) {
        s.gwa = (validGrades.reduce((sum, sg) => sum + sg.grade, 0) / validGrades.length).toFixed(2);
      }
    });

    res.json(Object.values(studentMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.sectionReport = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const section = await Section.findById(sectionId)
      .populate('adviser', 'firstName lastName')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('students', 'firstName lastName studentId')
      .populate('subjects.subject', 'code name units')
      .populate('subjects.instructor', 'firstName lastName');

    const grades = await Grade.find({ section: sectionId })
      .populate('student', 'firstName lastName studentId')
      .populate('subject', 'code name');

    res.json({ section, grades });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.teachingLoad = async (req, res) => {
  try {
    const instructors = await User.find({ role: 'instructor', status: 'approved' }).select('-password');
    const { semester, academicYear } = req.query;
    const filter = {};
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;

    const sections = await Section.find(filter)
      .populate('subjects.subject', 'code name units')
      .populate('subjects.instructor', 'firstName lastName')
      .populate('semester', 'name')
      .populate('academicYear', 'year');

    const loadMap = {};
    instructors.forEach(i => { loadMap[i._id.toString()] = { instructor: i, subjects: [], totalUnits: 0 }; });

    sections.forEach(sec => {
      sec.subjects.forEach(ss => {
        if (ss.instructor) {
          const iid = ss.instructor._id.toString();
          if (loadMap[iid]) {
            loadMap[iid].subjects.push({ subject: ss.subject, section: { _id: sec._id, name: sec.name }, schedule: ss.schedule });
            if (ss.subject) loadMap[iid].totalUnits += ss.subject.units || 0;
          }
        }
      });
    });

    res.json(Object.values(loadMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.gradeDistribution = async (req, res) => {
  try {
    const filter = {};
    if (req.query.semester) filter.semester = req.query.semester;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.section) filter.section = req.query.section;

    const grades = await Grade.find(filter).populate('subject', 'code name');
    const dist = { Passed: 0, Failed: 0, Incomplete: 0, Dropped: 0, 'N/A': 0 };
    grades.forEach(g => { if (dist[g.remarks] !== undefined) dist[g.remarks]++; });

    const bySubject = {};
    grades.forEach(g => {
      if (!g.subject) return;
      const key = g.subject._id.toString();
      if (!bySubject[key]) bySubject[key] = { subject: g.subject, dist: { Passed: 0, Failed: 0, Incomplete: 0, Dropped: 0 } };
      if (bySubject[key].dist[g.remarks] !== undefined) bySubject[key].dist[g.remarks]++;
    });

    res.json({ overall: dist, bySubject: Object.values(bySubject), total: grades.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.semesterSummary = async (req, res) => {
  try {
    const { semester, academicYear } = req.query;
    const filter = {};
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;

    const [sections, grades, students] = await Promise.all([
      Section.find(filter).populate('semester academicYear'),
      Grade.find(filter),
      User.find({ role: 'student', status: 'approved' })
    ]);

    const passing = grades.filter(g => g.remarks === 'Passed').length;
    const failing = grades.filter(g => g.remarks === 'Failed').length;

    res.json({
      totalSections: sections.length,
      totalStudents: students.length,
      totalGrades: grades.length,
      passingGrades: passing,
      failingGrades: failing,
      passRate: grades.length ? ((passing / grades.length) * 100).toFixed(1) : 0
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
