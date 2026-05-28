const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const users = require('../controllers/userController');
const ay = require('../controllers/academicYearController');
const sem = require('../controllers/semesterController');
const subj = require('../controllers/subjectController');
const sec = require('../controllers/sectionController');
const strand = require('../controllers/strandController');
const grades = require('../controllers/gradeController');
const reports = require('../controllers/reportController');
const archive = require('../controllers/archiveController');
const { protect, authorize } = require('../middleware/auth');

// Auth
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.getMe);
router.post('/auth/setup-admin', auth.createAdmin);

// Users (admin only for write operations)
router.get('/users', protect, authorize('admin', 'registrar'), users.getAllUsers);
router.get('/users/pending', protect, authorize('admin'), users.getPendingUsers);
router.get('/users/instructors', protect, authorize('admin', 'registrar'), users.getInstructors);
router.get('/users/students', protect, authorize('admin', 'registrar'), users.getStudents);
router.post('/users/student', protect, authorize('admin'), users.createStudent);
router.post('/users/instructor', protect, authorize('admin'), users.createInstructor);
router.post('/users/registrar', protect, authorize('admin'), users.createRegistrar);
router.post('/users/assign-instructor', protect, authorize('admin'), users.assignInstructor);
router.post('/users/unassign-instructor', protect, authorize('admin'), users.unassignInstructor);
router.get('/users/:id', protect, users.getUserById);
router.put('/users/:id', protect, authorize('admin'), users.updateUser);
router.patch('/users/:id/status', protect, authorize('admin'), users.updateUserStatus);
router.patch('/users/:id/password', protect, authorize('admin'), users.changePassword);
router.delete('/users/:id', protect, authorize('admin'), users.deleteUser);

// Academic Years
router.get('/academic-years', protect, ay.getAll);
router.post('/academic-years', protect, authorize('admin', 'registrar'), ay.create);
router.put('/academic-years/:id', protect, authorize('admin', 'registrar'), ay.update);
router.delete('/academic-years/:id', protect, authorize('admin', 'registrar'), ay.remove);
router.post('/academic-years/:id/end', protect, authorize('admin', 'registrar'), ay.endYear);

// Semesters
router.get('/semesters', protect, sem.getAll);
router.post('/semesters', protect, authorize('admin', 'registrar'), sem.create);
router.put('/semesters/:id', protect, authorize('admin', 'registrar'), sem.update);
router.delete('/semesters/:id', protect, authorize('admin', 'registrar'), sem.remove);

// Subjects
router.get('/subjects', protect, subj.getAll);
router.post('/subjects', protect, authorize('admin', 'registrar'), subj.create);
router.put('/subjects/:id', protect, authorize('admin', 'registrar'), subj.update);
router.delete('/subjects/:id', protect, authorize('admin', 'registrar'), subj.remove);

// Strands (SHS)
router.get('/strands', protect, authorize('admin', 'registrar'), strand.getAll);
router.post('/strands', protect, authorize('admin', 'registrar'), strand.create);
router.put('/strands/:id', protect, authorize('admin', 'registrar'), strand.update);
router.delete('/strands/:id', protect, authorize('admin', 'registrar'), strand.remove);

// Sections
router.get('/sections', protect, sec.getAll);
router.get('/sections/my-sections', protect, authorize('instructor'), sec.getInstructorSections);
router.get('/sections/my-section', protect, authorize('student'), sec.getStudentSection);
router.get('/sections/:id', protect, sec.getById);
router.post('/sections', protect, authorize('admin', 'registrar'), sec.create);
router.put('/sections/:id', protect, authorize('admin', 'registrar'), sec.update);
router.delete('/sections/:id', protect, authorize('admin', 'registrar'), sec.remove);
router.post('/sections/:id/students', protect, authorize('admin', 'registrar'), sec.addStudent);
router.delete('/sections/:id/students/:studentId', protect, authorize('admin', 'registrar'), sec.removeStudent);

// Grades
router.get('/grades', protect, grades.getAll);
router.get('/grades/my-grades', protect, authorize('student'), grades.getStudentGrades);
router.get('/grades/section/:sectionId', protect, grades.getSectionGrades);
router.post('/grades', protect, authorize('admin', 'instructor', 'registrar'), grades.upsert);
router.post('/grades/bulk', protect, authorize('admin', 'instructor', 'registrar'), grades.bulkUpsert);
router.delete('/grades/:id', protect, authorize('admin', 'instructor', 'registrar'), grades.remove);
router.delete('/grades-clear/all', protect, authorize('admin'), grades.clearAll);
router.post('/grades/cleanup/invalid', protect, authorize('admin'), grades.cleanupInvalidGrades);
router.post('/grades/fix-remarks', protect, authorize('admin'), grades.fixCorruptedRemarks);

// Reports
router.get('/reports/student-performance', protect, authorize('admin', 'registrar'), reports.studentPerformance);
router.get('/reports/section/:sectionId', protect, authorize('admin', 'registrar'), reports.sectionReport);
router.get('/reports/teaching-load', protect, authorize('admin', 'instructor', 'registrar'), reports.teachingLoad);
router.get('/reports/grade-distribution', protect, authorize('admin', 'registrar'), reports.gradeDistribution);
router.get('/reports/semester-summary', protect, authorize('admin', 'registrar'), reports.semesterSummary);

// Archive
router.get('/archives', protect, authorize('admin'), archive.getAll);
router.get('/archives/:id', protect, authorize('admin'), archive.getById);
router.post('/archives/semester/:semesterId', protect, authorize('admin'), archive.archiveSemester);
router.post('/archives/academic-year/:academicYearId', protect, authorize('admin'), archive.archiveAcademicYear);

module.exports = router;
