const Semester = require('../models/Semester');

exports.getAll = async (req, res) => {
  try {
    console.log('semesterController.getAll called');
    const filter = {};
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    const semesters = await Semester.find(filter).populate('academicYear', 'year').sort('-createdAt');
    console.log('semesterController.getAll found', semesters.length, 'semesters');
    res.json(semesters);
  } catch (err) { 
    console.error('semesterController.getAll error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.create = async (req, res) => {
  try {
    const { name, academicYear, startDate, endDate } = req.body;
    const semester = await Semester.create({ name, academicYear, startDate, endDate });
    await semester.populate('academicYear', 'year');
    res.status(201).json(semester);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('academicYear', 'year');
    if (!semester) return res.status(404).json({ message: 'Not found' });
    res.json(semester);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await Semester.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
