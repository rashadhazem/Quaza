const express = require('express');
const User = require('../models/User');
const Question = require('../models/Question');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require student authorization
router.use(protect, authorize('student'));

// @route   GET /api/students/dashboard
// @desc    Get student dashboard data
// @access  Private (Students)
router.get('/dashboard', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('questionsAnswered.question', 'title category difficulty points');

    // Calculate statistics
    const totalAnswered = user.questionsAnswered.length;
    const correctAnswers = user.questionsAnswered.filter(qa => qa.isCorrect).length;
    const accuracy = totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0;

    // Get recent activity
    const recentAnswers = user.questionsAnswered
      .sort((a, b) => new Date(b.answeredAt) - new Date(a.answeredAt))
      .slice(0, 5);

    // Get category breakdown
    const categoryStats = {};
    user.questionsAnswered.forEach(qa => {
      if (qa.question) {
        const category = qa.question.category;
        if (!categoryStats[category]) {
          categoryStats[category] = { total: 0, correct: 0 };
        }
        categoryStats[category].total++;
        if (qa.isCorrect) {
          categoryStats[category].correct++;
        }
      }
    });

    // Calculate category accuracy
    Object.keys(categoryStats).forEach(category => {
      const stats = categoryStats[category];
      stats.accuracy = Math.round((stats.correct / stats.total) * 100);
    });

    // Check certificate eligibility
    const canGenerateCertificate = user.canGenerateCertificate();
    const certificateThreshold = parseInt(process.env.CERTIFICATE_THRESHOLD || 100);
    const pointsNeeded = Math.max(0, certificateThreshold - user.score);

    res.json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        statistics: {
          totalScore: user.score,
          totalAnswered,
          correctAnswers,
          accuracy,
          pointsNeeded,
          canGenerateCertificate
        },
        recentActivity: recentAnswers,
        categoryStats,
        certificateThreshold
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard'
    });
  }
});

// @route   GET /api/students/progress
// @desc    Get detailed student progress
// @access  Private (Students)
router.get('/progress', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('questionsAnswered.question', 'title category difficulty points type');

    // Get all questions for comparison
    const allQuestions = await Question.find({ isActive: true })
      .select('category difficulty type');

    // Calculate progress by category
    const categoryProgress = {};
    const allCategories = [...new Set(allQuestions.map(q => q.category))];

    allCategories.forEach(category => {
      const categoryQuestions = allQuestions.filter(q => q.category === category);
      const answeredQuestions = user.questionsAnswered.filter(qa => 
        qa.question && qa.question.category === category
      );
      const correctAnswers = answeredQuestions.filter(qa => qa.isCorrect);

      categoryProgress[category] = {
        total: categoryQuestions.length,
        answered: answeredQuestions.length,
        correct: correctAnswers.length,
        progress: Math.round((answeredQuestions.length / categoryQuestions.length) * 100),
        accuracy: answeredQuestions.length > 0 
          ? Math.round((correctAnswers.length / answeredQuestions.length) * 100) 
          : 0
      };
    });

    // Calculate progress by difficulty
    const difficultyProgress = {};
    const difficulties = ['easy', 'medium', 'hard'];

    difficulties.forEach(difficulty => {
      const difficultyQuestions = allQuestions.filter(q => q.difficulty === difficulty);
      const answeredQuestions = user.questionsAnswered.filter(qa => 
        qa.question && qa.question.difficulty === difficulty
      );
      const correctAnswers = answeredQuestions.filter(qa => qa.isCorrect);

      difficultyProgress[difficulty] = {
        total: difficultyQuestions.length,
        answered: answeredQuestions.length,
        correct: correctAnswers.length,
        progress: Math.round((answeredQuestions.length / difficultyQuestions.length) * 100),
        accuracy: answeredQuestions.length > 0 
          ? Math.round((correctAnswers.length / answeredQuestions.length) * 100) 
          : 0
      };
    });

    // Get answer history
    const answerHistory = user.questionsAnswered
      .sort((a, b) => new Date(a.answeredAt) - new Date(b.answeredAt))
      .map(qa => ({
        questionTitle: qa.question ? qa.question.title : 'Question removed',
        category: qa.question ? qa.question.category : 'Unknown',
        difficulty: qa.question ? qa.question.difficulty : 'Unknown',
        isCorrect: qa.isCorrect,
        points: qa.question ? qa.question.points : 0,
        answeredAt: qa.answeredAt
      }));

    res.json({
      success: true,
      data: {
        categoryProgress,
        difficultyProgress,
        answerHistory,
        totalQuestions: allQuestions.length,
        totalAnswered: user.questionsAnswered.length,
        overallProgress: Math.round((user.questionsAnswered.length / allQuestions.length) * 100)
      }
    });
  } catch (error) {
    console.error('Progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching progress'
    });
  }
});

// @route   GET /api/students/leaderboard
// @desc    Get leaderboard (top students)
// @access  Private (Students)
router.get('/leaderboard', async (req, res) => {
  try {
    const topStudents = await User.find({ role: 'student' })
      .select('name score questionsAnswered certificateGenerated')
      .sort({ score: -1 })
      .limit(20);

    // Calculate user's rank
    const userRank = await User.countDocuments({
      role: 'student',
      score: { $gt: req.user.score }
    }) + 1;

    const leaderboard = topStudents.map((student, index) => ({
      rank: index + 1,
      name: student.name,
      score: student.score,
      questionsAnswered: student.questionsAnswered.length,
      hasCertificate: student.certificateGenerated
    }));

    res.json({
      success: true,
      data: {
        leaderboard,
        userRank,
        userScore: req.user.score
      }
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching leaderboard'
    });
  }
});

// @route   GET /api/students/recommendations
// @desc    Get question recommendations based on performance
// @access  Private (Students)
router.get('/recommendations', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('questionsAnswered.question', 'category difficulty');

    // Get answered question IDs
    const answeredQuestionIds = user.questionsAnswered.map(qa => qa.question._id);

    // Find weak categories (low accuracy)
    const categoryPerformance = {};
    user.questionsAnswered.forEach(qa => {
      if (qa.question) {
        const category = qa.question.category;
        if (!categoryPerformance[category]) {
          categoryPerformance[category] = { total: 0, correct: 0 };
        }
        categoryPerformance[category].total++;
        if (qa.isCorrect) {
          categoryPerformance[category].correct++;
        }
      }
    });

    // Find categories with accuracy < 70%
    const weakCategories = Object.keys(categoryPerformance).filter(category => {
      const stats = categoryPerformance[category];
      return (stats.correct / stats.total) < 0.7;
    });

    // Get recommended questions
    let recommendedQuestions = [];
    
    if (weakCategories.length > 0) {
      // Recommend questions from weak categories
      recommendedQuestions = await Question.find({
        _id: { $nin: answeredQuestionIds },
        category: { $in: weakCategories },
        isActive: true
      })
      .select('title category difficulty points type')
      .sort({ difficulty: 1, points: 1 })
      .limit(5);
    }

    // If not enough recommendations, add random questions
    if (recommendedQuestions.length < 5) {
      const remainingCount = 5 - recommendedQuestions.length;
      const additionalQuestions = await Question.find({
        _id: { $nin: [...answeredQuestionIds, ...recommendedQuestions.map(q => q._id)] },
        isActive: true
      })
      .select('title category difficulty points type')
      .sort({ difficulty: 1 })
      .limit(remainingCount);

      recommendedQuestions = [...recommendedQuestions, ...additionalQuestions];
    }

    res.json({
      success: true,
      data: {
        recommendations: recommendedQuestions,
        weakCategories,
        categoryPerformance
      }
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching recommendations'
    });
  }
});

module.exports = router; 