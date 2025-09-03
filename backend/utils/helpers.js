const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password strength
const validatePassword = (password) => {
  const minLength = 6;
  if (password.length < minLength) {
    return { 
      isValid: false,
       message: `Password must be at least ${minLength} characters long` 
      };
  }
  return { isValid: true };
};

// Calculate pagination
const getPagination = (page, limit) => {
  const currentPage = parseInt(page) || 1;
  const itemsPerPage = parseInt(limit) || 10;
  const skip = (currentPage - 1) * itemsPerPage;
  
  return {
    currentPage,
    itemsPerPage,
    skip
  };
};

// Format error response
const formatErrorResponse = (message, errors = null) => {
  return {
    success: false,
    message,
    ...(errors && { errors })
  };
};

// Format success response
const formatSuccessResponse = (data, message = 'Success') => {
  return {
    success: true,
    message,
    data
  };
};

// Sanitize user data for public display
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  return userObj;
};

// Calculate user statistics
const calculateUserStats = (user) => {
  const totalAnswered = user.questionsAnswered.length;
  const correctAnswers = user.questionsAnswered.filter(qa => qa.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0;
  
  return {
    totalAnswered,
    correctAnswers,
    accuracy,
    score: user.score
  };
};

// Validate question data
const validateQuestionData = (data) => {
  const errors = [];
  
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Title is required');
  }
  
  if (!data.description || data.description.trim().length === 0) {
    errors.push('Description is required');
  }
  
  if (!data.category) {
    errors.push('Category is required');
  }
  
  if (!data.difficulty) {
    errors.push('Difficulty is required');
  }
  
  if (!data.points || data.points < 1 || data.points > 100) {
    errors.push('Points must be between 1 and 100');
  }
  
  if (data.type === 'multiple-choice') {
    if (!data.options || data.options.length < 2) {
      errors.push('Multiple choice questions must have at least 2 options');
    }
    
    const correctOptions = data.options.filter(opt => opt.isCorrect);
    if (correctOptions.length === 0) {
      errors.push('Multiple choice questions must have at least one correct answer');
    }
  }
  
  if (data.type === 'code-answer') {
    if (!data.correctAnswer || data.correctAnswer.trim().length === 0) {
      errors.push('Correct answer is required for code questions');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Async handler wrapper for error handling
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  generateToken,
  isValidEmail,
  validatePassword,
  getPagination,
  formatErrorResponse,
  formatSuccessResponse,
  sanitizeUser,
  calculateUserStats,
  validateQuestionData,
  asyncHandler
}; 