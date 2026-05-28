const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  units: { type: Number, required: true, min: 1, max: 6 },
  type: { type: String, enum: ['lecture', 'laboratory', 'both'], default: 'lecture' },
  yearLevel: { type: Number, enum: [1, 2, 3, 4, 11, 12], required: true },
  strand: { type: mongoose.Schema.Types.ObjectId, ref: 'Strand' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
