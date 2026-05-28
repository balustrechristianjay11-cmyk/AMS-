const Section = require('../models/Section');

exports.getAll = async (req, res) => {
  try {
    console.log('sectionController.getAll called');
    const filter = {};
    if (req.query.semester) filter.semester = req.query.semester;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.yearLevel) filter.yearLevel = req.query.yearLevel;
    const sections = await Section.find(filter)
      .populate('adviser', 'firstName lastName')
      .populate('strand', 'name code')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('students', 'firstName lastName studentId')
      .populate('subjects.subject', 'code name units')
      .populate('subjects.instructor', 'firstName lastName')
      .sort('name');
    console.log('sectionController.getAll found', sections.length, 'sections');
    res.json(sections);
  } catch (err) { 
    console.error('sectionController.getAll error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.getById = async (req, res) => {
  try {
    const section = await Section.findById(req.params.id)
      .populate('adviser', 'firstName lastName email')
      .populate('strand', 'name code')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('students', 'firstName lastName studentId email')
      .populate('subjects.subject', 'code name units type')
      .populate('subjects.instructor', 'firstName lastName');
    if (!section) return res.status(404).json({ message: 'Not found' });
    res.json(section);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const section = await Section.create(req.body);
    await section.populate('adviser', 'firstName lastName');
    await section.populate('strand', 'name code');
    await section.populate('semester', 'name');
    await section.populate('academicYear', 'year');
    res.status(201).json(section);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const { adviser, ...otherData } = req.body;
    
    // Explicitly handle adviser field - set to null if not provided or if explicitly null
    const updateData = {
      ...otherData,
      adviser: adviser === '' || adviser === null || !adviser ? null : adviser
    };
    
    const section = await Section.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('adviser', 'firstName lastName')
      .populate('strand', 'name code')
      .populate('subjects.subject', 'code name units')
      .populate('subjects.instructor', 'firstName lastName');
    if (!section) return res.status(404).json({ message: 'Not found' });
    res.json(section);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await Section.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.addStudent = async (req, res) => {
  try {
    const section = await Section.findById(req.params.id);
    if (!section) return res.status(404).json({ message: 'Section not found' });
    if (section.students.includes(req.body.studentId)) return res.status(400).json({ message: 'Student already in section' });
    section.students.push(req.body.studentId);
    await section.save();
    await section.populate('students', 'firstName lastName studentId');
    res.json(section);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.removeStudent = async (req, res) => {
  try {
    await Section.findByIdAndUpdate(req.params.id, { $pull: { students: req.params.studentId } });
    res.json({ message: 'Student removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getInstructorSections = async (req, res) => {
  try {
    const sections = await Section.find({ 'subjects.instructor': req.user._id })
      .populate('strand', 'name code')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('students', 'firstName lastName studentId')
      .populate('subjects.subject', 'code name units')
      .populate('subjects.instructor', 'firstName lastName');
    res.json(sections);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getStudentSection = async (req, res) => {
  try {
    const sections = await Section.find({ students: req.user._id })
      .populate('adviser', 'firstName lastName')
      .populate('strand', 'name code')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('subjects.subject', 'code name units type')
      .populate('subjects.instructor', 'firstName lastName');
    res.json(sections);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
