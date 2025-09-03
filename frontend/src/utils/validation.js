// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email is required';
  if (!emailRegex.test(email)) return 'Please enter a valid email address';
  return null;
};

// Password validation
export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters long';
  return null;
};

// Name validation
export const validateName = (name) => {
  if (!name) return 'Name is required';
  if (name.length < 2) return 'Name must be at least 2 characters long';
  if (name.length > 50) return 'Name cannot exceed 50 characters';
  return null;
};

// Confirm password validation
export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return 'Please confirm your password';
  if (password !== confirmPassword) return 'Passwords do not match';
  return null;
};

// Question title validation
export const validateQuestionTitle = (title) => {
  if (!title) return 'Question title is required';
  if (title.length < 5) return 'Title must be at least 5 characters long';
  if (title.length > 200) return 'Title cannot exceed 200 characters';
  return null;
};

// Question description validation
export const validateQuestionDescription = (description) => {
  if (!description) return 'Question description is required';
  if (description.length < 10) return 'Description must be at least 10 characters long';
  return null;
};

// Points validation
export const validatePoints = (points) => {
  if (!points) return 'Points are required';
  const numPoints = parseInt(points);
  if (isNaN(numPoints)) return 'Points must be a number';
  if (numPoints < 1) return 'Points must be at least 1';
  if (numPoints > 100) return 'Points cannot exceed 100';
  return null;
};

// Multiple choice options validation
export const validateMultipleChoiceOptions = (options) => {
  if (!options || options.length < 2) {
    return 'Multiple choice questions must have at least 2 options';
  }
  
  for (let i = 0; i < options.length; i++) {
    if (!options[i].text || options[i].text.trim().length === 0) {
      return `Option ${i + 1} text is required`;
    }
  }
  
  const correctOptions = options.filter(opt => opt.isCorrect);
  if (correctOptions.length === 0) {
    return 'At least one option must be marked as correct';
  }
  
  return null;
};

// Code answer validation
export const validateCodeAnswer = (answer) => {
  if (!answer || answer.trim().length === 0) {
    return 'Correct answer is required for code questions';
  }
  return null;
};

// Form validation helper
export const validateForm = (values, validations) => {
  const errors = {};
  
  Object.keys(validations).forEach(field => {
    const validation = validations[field];
    const value = values[field];
    
    if (typeof validation === 'function') {
      const error = validation(value, values);
      if (error) errors[field] = error;
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Common validation patterns
export const validationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/,
  name: /^[a-zA-Z\s]{2,50}$/,
  phone: /^\+?[\d\s-]{10,}$/
};

// Sanitize input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

// Format validation error for display
export const formatValidationError = (error) => {
  if (typeof error === 'string') return error;
  if (error && error.message) return error.message;
  return 'Invalid input';
}; 