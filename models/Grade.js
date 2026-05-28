const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  semester: { type: mongoose.Schema.Types.ObjectId, ref: 'Semester', required: true },
  academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  prelimGrade: { type: Number, min: 0, max: 100 },
  midtermGrade: { type: Number, min: 0, max: 100 },
  preFinalGrade: { type: Number, min: 0, max: 100 },
  finalGrade: { type: Number, min: 0, max: 100 },
  grade: { type: Number, min: 0, max: 5 },
  remarks: { type: String, enum: ['Passed', 'Failed', 'Incomplete', 'Dropped', 'N/A'], default: 'N/A' },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

gradeSchema.index({ student: 1, subject: 1, section: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Grade', gradeSchema);
