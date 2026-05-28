const Grade = require('../models/Grade');
const Section = require('../models/Section');

exports.getAll = async (req, res) => {
  try {
    console.log('gradeController.getAll called with query:', req.query);
    const filter = {};
    if (req.query.student) filter.student = req.query.student;
    if (req.query.section) filter.section = req.query.section;
    if (req.query.semester) filter.semester = req.query.semester;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.subject) filter.subject = req.query.subject;
    const grades = await Grade.find(filter)
      .populate('student', 'firstName lastName studentId')
      .populate('subject', 'code name units')
      .populate('section', 'name')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('instructor', 'firstName lastName')
      .sort('-createdAt');
    console.log('gradeController.getAll found', grades.length, 'grades');
    res.json(grades);
  } catch (err) { 
    console.error('gradeController.getAll error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.upsert = async (req, res) => {
  try {
    const { student, subject, section, semester, academicYear, instructor, prelimGrade, midtermGrade, preFinalGrade, finalGrade, grade, remarks } = req.body;
    
    if (!student || !subject || !section || !semester || !academicYear) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    if (prelimGrade && (typeof prelimGrade !== 'number' || prelimGrade < 0 || prelimGrade > 100)) {
      return res.status(400).json({ message: 'Invalid prelimGrade' });
    }
    if (midtermGrade && (typeof midtermGrade !== 'number' || midtermGrade < 0 || midtermGrade > 100)) {
      return res.status(400).json({ message: 'Invalid midtermGrade' });
    }
    if (preFinalGrade && (typeof preFinalGrade !== 'number' || preFinalGrade < 0 || preFinalGrade > 100)) {
      return res.status(400).json({ message: 'Invalid preFinalGrade' });
    }
    if (finalGrade && (typeof finalGrade !== 'number' || finalGrade < 0 || finalGrade > 100)) {
      return res.status(400).json({ message: 'Invalid finalGrade' });
    }
    if (grade && (typeof grade !== 'number' || grade < 0 || grade > 5)) {
      return res.status(400).json({ message: 'Invalid grade' });
    }
    
    const validRemarks = ['Passed', 'Failed', 'Incomplete', 'Dropped', 'N/A'];
    const sanitizedRemarks = (typeof remarks === 'string' && validRemarks.includes(remarks)) ? remarks : 'N/A';
    
    if (req.user.role === 'instructor') {
      const section_doc = await Section.findById(section);
      if (!section_doc || section_doc.instructor.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to grade this section' });
      }
    }
    
    const gradeDoc = await Grade.findOneAndUpdate(
      { student, subject, section, semester },
      { student, subject, section, semester, academicYear, instructor, prelimGrade, midtermGrade, preFinalGrade, finalGrade, grade, remarks: sanitizedRemarks },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate('student', 'firstName lastName studentId')
     .populate('subject', 'code name units')
     .populate('section', 'name');
    res.json(gradeDoc);
  } catch (err) { 
    console.error('Grade upsert error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.bulkUpsert = async (req, res) => {
  try {
    const { grades } = req.body;
    
    if (!Array.isArray(grades) || grades.length === 0) {
      return res.status(400).json({ message: 'Grades must be a non-empty array' });
    }
    
    const validRemarks = ['Passed', 'Failed', 'Incomplete', 'Dropped', 'N/A'];
    
    const ops = grades.map(g => {
      if (!g.student || !g.subject || !g.section || !g.semester) {
        throw new Error('Each grade must have student, subject, section, and semester');
      }
      return {
        updateOne: {
          filter: { student: g.student, subject: g.subject, section: g.section, semester: g.semester },
          update: { 
            $set: {
              ...g,
              remarks: (typeof g.remarks === 'string' && validRemarks.includes(g.remarks)) ? g.remarks : 'N/A'
            } 
          },
          upsert: true
        }
      };
    });
    
    await Grade.bulkWrite(ops);
    res.json({ message: `${grades.length} grades saved successfully` });
  } catch (err) { 
    console.error('Bulk upsert error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

exports.getStudentGrades = async (req, res) => {
  try {
    const grades = await Grade.find({ student: req.user._id })
      .populate('subject', 'code name units')
      .populate('section', 'name')
      .populate('semester', 'name')
      .populate('academicYear', 'year')
      .populate('instructor', 'firstName lastName')
      .sort('-createdAt');
    res.json(grades);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getSectionGrades = async (req, res) => {
  try {
    const grades = await Grade.find({ section: req.params.sectionId })
      .populate('student', 'firstName lastName studentId')
      .populate('subject', 'code name units')
      .populate('instructor', 'firstName lastName');
    res.json(grades);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    await Grade.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.clearAll = async (req, res) => {
  try {
    await Grade.deleteMany({});
    res.json({ message: 'All grades deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.cleanupInvalidGrades = async (req, res) => {
  try {
    const validRemarks = ['Passed', 'Failed', 'Incomplete', 'Dropped', 'N/A'];
    
    // Fix grades where remarks is a number (should be string)
    await Grade.updateMany(
      { remarks: { $type: 'number' } },
      { $set: { remarks: 'N/A' } }
    );
    
    // Remove grades with invalid remarks or missing subject
    const result = await Grade.deleteMany({
      $or: [
        { subject: null },
        { subject: { $exists: false } },
        { remarks: { $not: { $in: validRemarks } } }
      ]
    });
    
    res.json({ message: `Cleaned up ${result.deletedCount} invalid grade records` });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.fixCorruptedRemarks = async (req, res) => {
  try {
    // Find and fix all grades where remarks is a number or numeric string
    const result = await Grade.updateMany(
      {
        $or: [
          { remarks: { $type: 'number' } },
          { remarks: { $regex: /^[0-9]+\.?[0-9]*$/ } }
        ]
      },
      { $set: { remarks: 'N/A' } }
    );
    
    res.json({ 
      message: `Fixed ${result.modifiedCount} records with numeric remarks. Set to N/A.` 
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
