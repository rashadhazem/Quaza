const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Question = require('../models/Question');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authorization
router.use(protect, authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
  try {
    // Get total counts
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalQuestions = await Question.countDocuments();
    const activeQuestions = await Question.countDocuments({ isActive: true });

    // Get top performing students
    const topStudents = await User.find({ role: 'student' })
      .select('name email score questionsAnswered')
      .sort({ score: -1 })
      .limit(10);

    // Get recent questions
    const recentQuestions = await Question.find()
      .select('title category difficulty points timesAnswered successRate')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get category statistics
    const categoryStats = await Question.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPoints: { $avg: '$points' },
          avgSuccessRate: { $avg: '$successRate' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get difficulty statistics
    const difficultyStats = await Question.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 },
          avgPoints: { $avg: '$points' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        statistics: {
          totalStudents,
          totalQuestions,
          activeQuestions
        },
        topStudents,
        recentQuestions,
        categoryStats,
        difficultyStats
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
});

// @route   GET /api/admin/students
// @desc    Get all students with pagination and filters
// @access  Private (Admin)
router.get('/students', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isString(),
  query('sortBy').optional().isIn(['name', 'email', 'score', 'createdAt']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { role: 'student' };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get students
    const students = await User.find(filter)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalStudents: total,
          hasNext: skip + students.length < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students'
    });
  }
});

// @route   GET /api/admin/students/:id
// @desc    Get single student details
// @access  Private (Admin)
router.get('/students/:id', async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .select('-password')
      .populate('questionsAnswered.question', 'title category difficulty points');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: {
        student
      }
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student'
    });
  }
});

// @route   PUT /api/admin/students/:id
// @desc    Update student (activate/deactivate, reset score)
// @access  Private (Admin)
router.put('/students/:id', [
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  body('score').optional().isInt({ min: 0 }).withMessage('Score must be a non-negative integer'),
  body('certificateGenerated').optional().isBoolean().withMessage('certificateGenerated must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const updateData = {};
    if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;
    if (req.body.score !== undefined) updateData.score = req.body.score;
    if (req.body.certificateGenerated !== undefined) {
      updateData.certificateGenerated = req.body.certificateGenerated;
      if (req.body.certificateGenerated) {
        updateData.certificateGeneratedAt = new Date();
      } else {
        updateData.certificateGeneratedAt = null;
      }
    }

    const updatedStudent = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: {
        student: updatedStudent
      }
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating student'
    });
  }
});

// @route   DELETE /api/admin/students/:id
// @desc    Delete student
// @access  Private (Admin)
router.delete('/students/:id', async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting student'
    });
  }
});

// @route   GET /api/admin/questions
// @desc    Get all questions for admin (with full data)
// @access  Private (Admin)
router.get('/questions', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('category').optional().isString(),
  query('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  query('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { page = 1, limit = 10, category, difficulty, isActive } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (isActive !== undefined) filter.isActive = isActive;

    // Get questions
    const questions = await Question.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Question.countDocuments(filter);

    res.json({
      success: true,
      data: {
        questions,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalQuestions: total,
          hasNext: skip + questions.length < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get admin questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching questions'
    });
  }
});
router.get('/questions/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    res.json({ success: true, data: { question } });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching question' });
  }
});
// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Private (Admin)
router.get('/analytics', async (req, res) => {
  try {
    // Student performance analytics
    const studentStats = await User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          avgScore: { $avg: '$score' },
          maxScore: { $max: '$score' },
          minScore: { $min: '$score' },
          totalCertificates: { $sum: { $cond: ['$certificateGenerated', 1, 0] } }
        }
      }
    ]);

    // Question performance analytics
    const questionStats = await Question.aggregate([
      {
        $group: {
          _id: null,
          totalQuestions: { $sum: 1 },
          avgPoints: { $avg: '$points' },
          avgSuccessRate: { $avg: '$successRate' },
          totalAnswered: { $sum: '$timesAnswered' },
          totalCorrect: { $sum: '$timesCorrect' }
        }
      }
    ]);

    // Recent activity
    const recentActivity = await User.aggregate([
      { $match: { role: 'student' } },
      { $sort: { lastLogin: -1 } },
      { $limit: 10 },
      {
        $project: {
          name: 1,
          email: 1,
          lastLogin: 1,
          score: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        studentStats: studentStats[0] || {},
        questionStats: questionStats[0] || {},
        recentActivity
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
});

module.exports = router; 