const User = require('../models/User');
const Section = require('../models/Section');

exports.getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ status: 'pending', role: { $ne: 'admin' } }).sort('-createdAt');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, status, department } = req.query;
    console.log('getAllUsers called with role:', role, 'status:', status, 'department:', department);
    const filter = { role: { $ne: 'admin' } };
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (department) filter.department = department;
    console.log('getAllUsers filter:', filter);
    const users = await User.find(filter).sort('-createdAt');
    console.log('getAllUsers found', users.length, 'users');
    res.json(users);
  } catch (err) { 
    console.error('getAllUsers error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // If rejecting a pending instructor account, delete from database
    if (status === 'rejected' && user.role === 'instructor') {
      try {
        // Delete the user account
        await User.findByIdAndDelete(req.params.id);
        return res.json({ message: 'Instructor account rejected and deleted from system' });
      } catch (cleanupErr) {
        console.error('Error deleting rejected instructor:', cleanupErr);
        return res.status(500).json({ message: 'Error deleting instructor: ' + cleanupErr.message });
      }
    }

    // If disabling an instructor, remove them from all section assignments
    if (status === 'disabled' && user.role === 'instructor') {
      try {
        // Remove as adviser from sections
        await Section.updateMany({ adviser: user._id }, { adviser: null });
        
        // Remove from all subject assignments in sections
        const sections = await Section.find({ 'subjects.instructor': user._id });
        for (const section of sections) {
          section.subjects = section.subjects.map(subj => {
            if (subj.instructor && subj.instructor.toString() === user._id.toString()) {
              subj.instructor = null;
            }
            return subj;
          });
          await section.save();
        }
        
        // Update the user status to disabled
        const updatedUser = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-password');
        return res.json({ message: 'Instructor disabled and unassigned from all sections/subjects', user: updatedUser });
      } catch (cleanupErr) {
        console.error('Error disabling instructor:', cleanupErr);
        return res.status(500).json({ message: 'Error disabling instructor: ' + cleanupErr.message });
      }
    }

    // For other roles/statuses, just update status
    const updatedUser = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-password');
    res.json({ message: `User ${status}`, user: updatedUser });
  } catch (err) { 
    console.error('updateUserStatus error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { firstName, lastName, contactNumber, address, employeeId, studentId } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { firstName, lastName, contactNumber, address, employeeId, studentId }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getInstructors = async (req, res) => {
  try {
    console.log('getInstructors called');
    const { department } = req.query;
    const filter = { role: 'instructor', status: 'approved' };
    if (department) filter.department = department;
    const instructors = await User.find(filter).select('-password').sort('lastName');
    console.log('getInstructors found', instructors.length, 'instructors');
    res.json(instructors);
  } catch (err) { 
    console.error('getInstructors error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.getStudents = async (req, res) => {
  try {
    console.log('getStudents called');
    const { department } = req.query;
    const filter = { role: 'student', status: 'approved' };
    if (department) filter.department = department;
    const students = await User.find(filter).select('-password').sort('lastName');
    console.log('getStudents found', students.length, 'students');
    res.json(students);
  } catch (err) { 
    console.error('getStudents error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { firstName, lastName, studentId, email, contactNumber, department } = req.body;
    
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: 'First name, last name, and email are required' });
    }
    
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    
    const tempPassword = Math.random().toString(36).substring(2, 10);
    const user = await User.create({ 
      firstName, 
      lastName, 
      studentId: studentId || '', 
      email, 
      contactNumber: contactNumber || '',
      department: department || 'Computer Science',
      password: tempPassword,
      role: 'student', 
      status: 'approved' 
    });
    
    const userObj = user.toObject();
    delete userObj.password;
    
    res.status(201).json({ 
      message: `Student created successfully. Temporary password: ${tempPassword}`, 
      user: userObj 
    });
  } catch (err) { 
    console.error('createStudent error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.createInstructor = async (req, res) => {
  try {
    const { firstName, lastName, employeeId, email, contactNumber, department, password } = req.body;
    
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, email, and password are required' });
    }
    
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    
    const user = await User.create({ 
      firstName, 
      lastName, 
      employeeId: employeeId || '', 
      email, 
      contactNumber: contactNumber || '',
      department: department || 'Computer Science',
      password,
      role: 'instructor', 
      status: 'approved' 
    });
    
    const userObj = user.toObject();
    delete userObj.password;
    
    res.status(201).json({ 
      message: `Instructor created successfully`, 
      user: userObj 
    });
  } catch (err) { 
    console.error('createInstructor error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.createRegistrar = async (req, res) => {
  try {
    const { firstName, lastName, employeeId, email, contactNumber, department, password } = req.body;
    
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, email, and password are required' });
    }
    
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    
    const user = await User.create({ 
      firstName, 
      lastName, 
      employeeId: employeeId || '', 
      email, 
      contactNumber: contactNumber || '',
      department: department || 'Registrar',
      password,
      role: 'registrar', 
      status: 'approved' 
    });
    
    const userObj = user.toObject();
    delete userObj.password;
    
    res.status(201).json({ 
      message: `Registrar created successfully`, 
      user: userObj 
    });
  } catch (err) { 
    console.error('createRegistrar error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (err) { 
    console.error('changePassword error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.assignInstructor = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'instructor') return res.status(400).json({ message: 'User is already an instructor' });
    
    user.role = 'instructor';
    await user.save();
    res.json({ message: 'User assigned as instructor', user });
  } catch (err) { 
    console.error('assignInstructor error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.unassignInstructor = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role !== 'instructor') return res.status(400).json({ message: 'User is not an instructor' });
    
    // Remove from all section assignments
    await Section.updateMany({ adviser: user._id }, { adviser: null });
    
    // Remove from all subject assignments
    const sections = await Section.find({ 'subjects.instructor': user._id });
    for (const section of sections) {
      section.subjects = section.subjects.map(subj => {
        if (subj.instructor && subj.instructor.toString() === user._id.toString()) {
          subj.instructor = null;
        }
        return subj;
      });
      await section.save();
    }
    
    user.role = 'registrar';
    await user.save();
    res.json({ message: 'User unassigned as instructor', user });
  } catch (err) { 
    console.error('unassignInstructor error:', err);
    res.status(500).json({ message: err.message }); 
  }
};
