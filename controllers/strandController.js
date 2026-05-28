const Strand = require('../models/Strand');

exports.getAll = async (req, res) => {
  try {
    const strands = await Strand.find({}).sort('name');
    res.json(strands);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    const strand = await Strand.create({ name, code, description });
    res.status(201).json(strand);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const strand = await Strand.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!strand) return res.status(404).json({ message: 'Not found' });
    res.json(strand);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await Strand.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
