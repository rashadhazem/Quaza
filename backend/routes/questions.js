const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Question = require('../models/Question');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/questions
// @desc    Get all questions (with filters)
// @access  Private (Students)
router.get(
  '/',
  (req, res, next) => {
    Object.keys(req.query).forEach(key => {
      if (req.query[key] === '') {
        delete req.query[key];
      }
    });
    next();
  },
  protect,
  authorize('student'),
  [
    query('category').optional().isString(),
    query('difficulty').optional().isIn(['easy', 'medium', 'hard']),
    query('type').optional().isIn(['multiple-choice', 'code-answer']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 })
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

    const { category, difficulty, type, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (type) filter.type = type;

    // Get questions
    const questions = await Question.find(filter)
      .select('-correctAnswer -testCases')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Question.countDocuments(filter);

    // Get user's answered questions
    const user = await User.findById(req.user._id);
    const answeredQuestionIds = user.questionsAnswered.map(qa => qa.question.toString());

    // Mark questions as answered
    const questionsWithStatus = questions.map(question => {
      const questionObj = question.toObject();
      questionObj.isAnswered = answeredQuestionIds.includes(question._id.toString());
      return questionObj;
    });

    res.json({
      success: true,
      data: {
        questions: questionsWithStatus,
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
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching questions'
    });
  }
});

// @route   GET /api/questions/:id
// @desc    Get single question
// @access  Private (Students)
router.get('/:id', protect, authorize('student'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('createdBy', 'name');

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    if (!question.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Question is not available'
      });
    }

    // Return question without correct answer
    const questionData = question.getPublicQuestion();

    res.json({
      success: true,
      data: {
        question: questionData
      }
    });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching question'
    });
  }
});

// @route   POST /api/questions/:id/answer
// @desc    Answer a question
// @access  Private (Students)
router.post('/:id/answer', protect, authorize('student'), [
  body('answer').notEmpty().withMessage('Answer is required')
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

    const { answer } = req.body;
    const startTime = Date.now();

    // Get question
    const question = await Question.findById(req.params.id);
    if (!question || !question.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Question not found or not available'
      });
    }

    // Check if user already answered this question
    const user = await User.findById(req.user._id);
    const alreadyAnswered = user.questionsAnswered.find(
      qa => qa.question.toString() === question._id.toString()
    );

    if (alreadyAnswered) {
      return res.status(400).json({
        success: false,
        message: 'You have already answered this question'
      });
    }

    // Check answer
    let isCorrect = false;
    if (question.type === 'multiple-choice') {
      const selectedOption = question.options.find(opt => opt._id.toString() === answer);
      isCorrect = selectedOption ? selectedOption.isCorrect : false;
    } else if (question.type === 'code-answer') {
      // For code questions, you might want to implement more sophisticated checking
      isCorrect = answer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
    }

    // Update user score and answered questions
    const timeTaken = Date.now() - startTime;
    if (isCorrect) {
      user.score += question.points;
    }

    user.questionsAnswered.push({
      question: question._id,
      isCorrect,
      answeredAt: new Date()
    });

    await user.save();

    // Update question statistics
    await question.updateStats(isCorrect, timeTaken);

    res.json({
      success: true,
      message: isCorrect ? 'Correct answer!' : 'Incorrect answer',
      data: {
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        newScore: user.score,
        explanation: question.explanation || null
      }
    });
  } catch (error) {
    console.error('Answer question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing answer'
    });
  }
});

// @route   POST /api/questions
// @desc    Create a new question (Admin only)
// @access  Private (Admin)
router.post('/', protect, authorize('admin'), [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('type').isIn(['multiple-choice', 'code-answer']).withMessage('Invalid question type'),
  body('category').isIn(['JavaScript', 'Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'Database', 'General']).withMessage('Invalid category'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty'),
  body('points').isInt({ min: 1, max: 100 }).withMessage('Points must be between 1 and 100'),
  body('options').optional().isArray(),
  body('correctAnswer').optional().isString(),
  body('codeTemplate').optional().isString(),
  body('testCases').optional().isArray(),
  body('explanation').optional().isString(),
  body('tags').optional().isArray()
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

    const questionData = {
      ...req.body,
      createdBy: req.user._id
    };

    const question = await Question.create(questionData);
    console.log(question);
    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      data: {
        question
      }
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating question'
    });
  }
});

// @route   PUT /api/questions/:id
// @desc    Update a question (Admin only)
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), [
  body('title').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('type').optional().isIn(['multiple-choice', 'code-answer']).withMessage('Invalid question type'),
  body('category').optional().isIn(['JavaScript', 'Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'Database', 'General']).withMessage('Invalid category'),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty'),
  body('points').optional().isInt({ min: 1, max: 100 }).withMessage('Points must be between 1 and 100'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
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

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: {
        question: updatedQuestion
      }
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating question'
    });
  }
});

// @route   DELETE /api/questions/:id
// @desc    Delete a question (Admin only)
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    await Question.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting question'
    });
  }
});

module.exports = router; 