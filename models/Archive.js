const mongoose = require('mongoose');

const archiveSchema = new mongoose.Schema({
  type: { type: String, enum: ['semester', 'academicYear'], required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  data: { type: mongoose.Schema.Types.Mixed },
  archivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  archivedAt: { type: Date, default: Date.now },
  label: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Archive', archiveSchema);
