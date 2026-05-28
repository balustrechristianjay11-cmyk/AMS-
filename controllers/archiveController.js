const Archive = require('../models/Archive');
const Section = require('../models/Section');
const Grade = require('../models/Grade');
const Semester = require('../models/Semester');
const AcademicYear = require('../models/AcademicYear');

exports.archiveAcademicYear = async (req, res) => {
  try {
    const { academicYearId } = req.params;
    const academicYear = await AcademicYear.findById(academicYearId);
    if (!academicYear) return res.status(404).json({ message: 'Academic year not found' });

    const sections = await Section.find({ academicYear: academicYearId })
      .populate('adviser students subjects.subject subjects.instructor semester');
    const grades = await Grade.find({ academicYear: academicYearId })
      .populate('student subject section instructor semester');
    const semesters = await Semester.find({ academicYear: academicYearId });

    const archiveData = { academicYear, semesters, sections, grades };
    const label = `Academic Year ${academicYear.year}`;

    const existing = await Archive.findOne({ referenceId: academicYearId, type: 'academicYear' });
    if (existing) return res.status(400).json({ message: 'Already archived' });

    const archive = await Archive.create({
      type: 'academicYear',
      referenceId: academicYearId,
      data: archiveData,
      archivedBy: req.user._id,
      label
    });

    await AcademicYear.findByIdAndUpdate(academicYearId, { status: 'archived', isArchived: true });
    await Semester.updateMany({ academicYear: academicYearId }, { isArchived: true });
    await Section.updateMany({ academicYear: academicYearId }, { isArchived: true });
    await Grade.updateMany({ academicYear: academicYearId }, { isArchived: true });

    res.json({ message: 'Academic year archived successfully', archive });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.archiveSemester = async (req, res) => {
  try {
    const { semesterId } = req.params;
    const semester = await Semester.findById(semesterId).populate('academicYear');
    if (!semester) return res.status(404).json({ message: 'Semester not found' });

    const sections = await Section.find({ semester: semesterId })
      .populate('adviser students subjects.subject subjects.instructor');
    const grades = await Grade.find({ semester: semesterId })
      .populate('student subject section instructor');

    const archiveData = { semester, sections, grades };
    const label = `${semester.name} - ${semester.academicYear?.year || ''}`;

    const existing = await Archive.findOne({ referenceId: semesterId, type: 'semester' });
    if (existing) return res.status(400).json({ message: 'Already archived' });

    const archive = await Archive.create({
      type: 'semester',
      referenceId: semesterId,
      data: archiveData,
      archivedBy: req.user._id,
      label
    });

    await Semester.findByIdAndUpdate(semesterId, { status: 'archived', isArchived: true });
    await Section.updateMany({ semester: semesterId }, { isArchived: true });
    await Grade.updateMany({ semester: semesterId }, { isArchived: true });

    res.json({ message: 'Semester archived', archive });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getAll = async (req, res) => {
  try {
    const archives = await Archive.find()
      .populate('archivedBy', 'firstName lastName')
      .sort('-archivedAt');
    res.json(archives);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const archive = await Archive.findById(req.params.id).populate('archivedBy', 'firstName lastName');
    if (!archive) return res.status(404).json({ message: 'Not found' });
    res.json(archive);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
