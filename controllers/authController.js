const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, employeeId, studentId, contactNumber } = req.body;
    if (!['instructor', 'registrar'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role for registration' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ firstName, lastName, email, password, role, employeeId, studentId, contactNumber, status: 'pending' });
    res.status(201).json({ message: 'Registration successful. Awaiting admin approval.', userId: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.status === 'pending') return res.status(403).json({ message: 'Account pending admin approval' });
    if (user.status === 'rejected') return res.status(403).json({ message: 'Account has been rejected' });
    if (user.status === 'disabled') return res.status(403).json({ message: 'Account has been disabled' });
    res.json({
      token: generateToken(user._id),
      user: { _id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role, status: user.status }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json(req.user);
};

exports.createAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) return res.status(400).json({ message: 'Admin already exists' });
    const { firstName, lastName, email, password } = req.body;
    const admin = await User.create({ firstName, lastName, email, password, role: 'admin', status: 'approved' });
    res.status(201).json({ message: 'Admin created', token: generateToken(admin._id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
