const mongoose = require('mongoose');

const sectionSubjectSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  schedule: { type: String },
  room: { type: String },
});

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  yearLevel: { type: Number, enum: [1, 2, 3, 4, 11, 12], required: true },
  semester: { type: mongoose.Schema.Types.ObjectId, ref: 'Semester', required: true },
  academicYear: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
  adviser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  strand: { type: mongoose.Schema.Types.ObjectId, ref: 'Strand' },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  subjects: [sectionSubjectSchema],
  maxStudents: { type: Number, default: 40 },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Section', sectionSchema);
