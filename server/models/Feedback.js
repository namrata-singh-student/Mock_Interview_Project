const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  overallRating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  technicalSkills: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    strengths: [String],
    weaknesses: [String]
  },
  communicationSkills: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    strengths: [String],
    weaknesses: [String]
  },
  problemSolving: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    strengths: [String],
    weaknesses: [String]
  },
  behavioralSkills: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String,
    strengths: [String],
    weaknesses: [String]
  },
  areasForImprovement: [{
    category: String,
    description: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    suggestions: [String]
  }],
  strengths: [{
    category: String,
    description: String,
    examples: [String]
  }],
  overallComments: String,
  recommendations: [String],
  nextSteps: [String],
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['article', 'video', 'course', 'book', 'practice'],
      default: 'article'
    }
  }],
  interviewQuestions: [{
    question: String,
    studentAnswer: String,
    correctAnswer: String,
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium'
    },
    category: String
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  attachments: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    url: String
  }],
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: Date,
  followUpNotes: String
}, {
  timestamps: true
});

// Index for efficient querying
feedbackSchema.index({ student: 1, createdAt: -1 });
feedbackSchema.index({ interviewer: 1, createdAt: -1 });
feedbackSchema.index({ booking: 1 });

// Virtual for calculating average rating
feedbackSchema.virtual('averageRating').get(function() {
  const ratings = [
    this.technicalSkills?.rating,
    this.communicationSkills?.rating,
    this.problemSolving?.rating,
    this.behavioralSkills?.rating
  ].filter(rating => rating !== undefined);
  
  if (ratings.length === 0) return this.overallRating;
  
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
});

// Method to generate summary
feedbackSchema.methods.generateSummary = function() {
  const summary = {
    overallRating: this.overallRating,
    averageRating: this.averageRating,
    totalStrengths: this.strengths.length,
    totalImprovements: this.areasForImprovement.length,
    hasResources: this.resources.length > 0,
    followUpRequired: this.followUpRequired
  };
  
  return summary;
};

module.exports = mongoose.model('Feedback', feedbackSchema);



