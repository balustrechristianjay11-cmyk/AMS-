const AcademicYear = require('../models/AcademicYear');
const Archive = require('../models/Archive');
const Semester = require('../models/Semester');
const Section = require('../models/Section');
const Grade = require('../models/Grade');

exports.getAll = async (req, res) => {
  try {
    console.log('academicYearController.getAll called');
    const years = await AcademicYear.find().sort('-year');
    console.log('academicYearController.getAll found', years.length, 'years');
    res.json(years);
  } catch (err) { 
    console.error('academicYearController.getAll error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.create = async (req, res) => {
  try {
    const { year, startDate, endDate } = req.body;
    const exists = await AcademicYear.findOne({ year });
    if (exists) return res.status(400).json({ message: 'Academic year already exists' });
    const ay = await AcademicYear.create({ year, startDate, endDate });
    res.status(201).json(ay);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const ay = await AcademicYear.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ay) return res.status(404).json({ message: 'Not found' });
    res.json(ay);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await AcademicYear.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.endYear = async (req, res) => {
  try {
    const { id } = req.params;
    const academicYear = await AcademicYear.findById(id);
    if (!academicYear) return res.status(404).json({ message: 'Academic year not found' });

    if (academicYear.isArchived) return res.status(400).json({ message: 'Academic year already archived' });

    const sections = await Section.find({ academicYear: id })
      .populate('adviser students subjects.subject subjects.instructor semester');
    const grades = await Grade.find({ academicYear: id })
      .populate('student subject section instructor semester');
    const semesters = await Semester.find({ academicYear: id });

    const archiveData = { academicYear, semesters, sections, grades };
    const label = `Academic Year ${academicYear.year}`;

    const archive = await Archive.create({
      type: 'academicYear',
      referenceId: id,
      data: archiveData,
      archivedBy: req.user._id,
      label
    });

    await AcademicYear.findByIdAndUpdate(id, { status: 'archived', isArchived: true });
    await Semester.updateMany({ academicYear: id }, { isArchived: true });
    await Section.updateMany({ academicYear: id }, { isArchived: true });
    await Grade.updateMany({ academicYear: id }, { isArchived: true });

    res.json({ message: 'Academic year ended and archived successfully', archive });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
