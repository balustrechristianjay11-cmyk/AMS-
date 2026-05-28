const Subject = require('../models/Subject');

exports.getAll = async (req, res) => {
  try {
    console.log('subjectController.getAll called');
    const subjects = await Subject.find().populate('strand', 'name code').sort('code');
    console.log('subjectController.getAll found', subjects.length, 'subjects');
    res.json(subjects);
  } catch (err) { 
    console.error('subjectController.getAll error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.create = async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    await subject.populate('strand', 'name code');
    res.status(201).json(subject);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Subject code already exists' });
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (subject) await subject.populate('strand', 'name code');
    if (!subject) return res.status(404).json({ message: 'Not found' });
    res.json(subject);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
