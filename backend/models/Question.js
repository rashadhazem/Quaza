const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Question title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Question description is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'code-answer'],
    required: [true, 'Question type is required']
  },
  category: {
    type: String,
    required: [true, 'Question category is required'],
    enum: ['JavaScript', 'Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'Database', 'General']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: [true, 'Question difficulty is required']
  },
  points: {
    type: Number,
    required: [true, 'Points value is required'],
    min: [1, 'Points must be at least 1'],
    max: [100, 'Points cannot exceed 100']
  },
  // For multiple choice questions
  options: [{
    text: {
      type: String,
      required: function() { return this.type === 'multiple-choice'; }
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: String,
    required: function() { return this.type === 'code-answer'; }
  },
  // For code questions
  codeTemplate: {
    type: String,
    required: function() { return this.type === 'code-answer'; }
  },
  testCases: [{
    input: String,
    expectedOutput: String,
    description: String
  }],
  // Additional fields
  explanation: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timesAnswered: {
    type: Number,
    default: 0
  },
  timesCorrect: {
    type: Number,
    default: 0
  },
  averageTime: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
questionSchema.index({ category: 1, difficulty: 1 });
questionSchema.index({ type: 1 });
questionSchema.index({ isActive: 1 });
questionSchema.index({ createdBy: 1 });

// Virtual for success rate
questionSchema.virtual('successRate').get(function() {
  if (this.timesAnswered === 0) return 0;
  return Math.round((this.timesCorrect / this.timesAnswered) * 100);
});

// Ensure virtuals are serialized
questionSchema.set('toJSON', { virtuals: true });
questionSchema.set('toObject', { virtuals: true });

// Validation for multiple choice questions
questionSchema.pre('save', function(next) {
  if (this.type === 'multiple-choice') {
    if (!this.options || this.options.length < 2) {
      return next(new Error('Multiple choice questions must have at least 2 options'));
    }
    
    const correctOptions = this.options.filter(option => option.isCorrect);
    if (correctOptions.length === 0) {
      return next(new Error('Multiple choice questions must have at least one correct answer'));
    }
  }
  
  if (this.type === 'code-answer') {
    if (!this.correctAnswer) {
      return next(new Error('Code answer questions must have a correct answer'));
    }
  }
  
  next();
});

// Method to update statistics
questionSchema.methods.updateStats = function(isCorrect, timeTaken) {
  this.timesAnswered += 1;
  if (isCorrect) {
    this.timesCorrect += 1;
  }
  
  // Update average time
  const totalTime = this.averageTime * (this.timesAnswered - 1) + timeTaken;
  this.averageTime = totalTime / this.timesAnswered;
  
  return this.save();
};

// Method to get question without sensitive data
questionSchema.methods.getPublicQuestion = function() {
  const questionObject = this.toObject();
  if (this.type === 'multiple-choice') {
    questionObject.options = questionObject.options.map(option => ({
      text: option.text,
      _id: option._id
    }));
  }
  delete questionObject.correctAnswer;
  delete questionObject.testCases;
  return questionObject;
};

module.exports = mongoose.model('Question', questionSchema); 