const mongoose = require('mongoose');

const academicYearSchema = new mongoose.Schema({
  year: { type: String, required: true, unique: true },
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('AcademicYear', academicYearSchema);
