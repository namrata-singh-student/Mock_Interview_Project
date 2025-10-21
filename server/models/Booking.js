const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  slot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSlot',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  interviewDate: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true
  },
  type: {
    type: String,
    enum: ['technical', 'behavioral', 'system-design', 'case-study', 'general'],
    required: true
  },
  level: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead', 'executive'],
    required: true
  },
  studentNotes: String,
  interviewerNotes: String,
  meetingLink: String,
  alternativeTimeRequest: {
    requestedTime: Date,
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: null
    }
  },
  feedback: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Feedback',
    default: null
  },
  payment: {
    amount: Number,
    status: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending'
    },
    paymentId: String,
    paymentMethod: String
  },
  reminders: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push'],
      required: true
    },
    sentAt: Date,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed'],
      required: true
    }
  }]
}, {
  timestamps: true
});

// Index for efficient querying
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ interviewer: 1, status: 1 });
bookingSchema.index({ interviewDate: 1, status: 1 });
bookingSchema.index({ slot: 1 });

// Virtual for checking if booking is active
bookingSchema.virtual('isActive').get(function() {
  return ['pending', 'confirmed', 'in-progress'].includes(this.status);
});

// Method to confirm booking
bookingSchema.methods.confirm = function() {
  if (this.status === 'pending') {
    this.status = 'confirmed';
    return true;
  }
  return false;
};

// Method to start interview
bookingSchema.methods.startInterview = function() {
  if (this.status === 'confirmed') {
    this.status = 'in-progress';
    return true;
  }
  return false;
};

// Method to complete interview
bookingSchema.methods.completeInterview = function() {
  if (this.status === 'in-progress') {
    this.status = 'completed';
    return true;
  }
  return false;
};

// Method to cancel booking
bookingSchema.methods.cancel = function() {
  if (['pending', 'confirmed'].includes(this.status)) {
    this.status = 'cancelled';
    return true;
  }
  return false;
};

module.exports = mongoose.model('Booking', bookingSchema);



