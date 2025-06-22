const mongoose = require('mongoose');

/**
 * Answer Schema (embedded in QuizResult)
 */
const AnswerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  selectedOptionId: {
    type: mongoose.Schema.Types.ObjectId
  },
  isCorrect: {
    type: Boolean,
    default: false
  },
  timeTaken: {
    type: Number, // in seconds
    default: 0
  },
  points: {
    type: Number,
    default: 0
  }
});

/**
 * Quiz Result Schema
 */
const QuizResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: [true, 'Quiz is required']
  },
  answers: [AnswerSchema],
  score: {
    type: Number,
    default: 0
  },
  totalPossibleScore: {
    type: Number,
    required: true
  },
  percentageScore: {
    type: Number,
    default: 0
  },
  timeTaken: {
    type: Number, // in seconds
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  rank: {
    type: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate percentage score before saving
QuizResultSchema.pre('save', function(next) {
  if (this.totalPossibleScore > 0) {
    this.percentageScore = (this.score / this.totalPossibleScore) * 100;
  }
  next();
});

// Virtual for correct answer count
QuizResultSchema.virtual('correctAnswerCount').get(function() {
  return this.answers ? this.answers.filter(answer => answer.isCorrect).length : 0;
});

// Virtual for total questions count
QuizResultSchema.virtual('totalQuestions').get(function() {
  return this.answers ? this.answers.length : 0;
});

// Set toJSON option to include virtuals
QuizResultSchema.set('toJSON', { virtuals: true });
QuizResultSchema.set('toObject', { virtuals: true });

const QuizResult = mongoose.model('QuizResult', QuizResultSchema);

module.exports = QuizResult;