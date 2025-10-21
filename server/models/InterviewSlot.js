const mongoose = require('mongoose');

const interviewSlotSchema = new mongoose.Schema({
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // in minutes
    default: 60
  },
  status: {
    type: String,
    enum: ['available', 'booked', 'completed', 'cancelled'],
    default: 'available'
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
  description: String,
  maxParticipants: {
    type: Number,
    default: 1
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    default: 0
  },
  meetingLink: String,
  requirements: [String],
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient querying
interviewSlotSchema.index({ interviewer: 1, startTime: 1 });
interviewSlotSchema.index({ status: 1, startTime: 1 });
interviewSlotSchema.index({ type: 1, level: 1 });

// Virtual for checking if slot is available
interviewSlotSchema.virtual('isAvailable').get(function() {
  return this.status === 'available' && this.currentParticipants < this.maxParticipants;
});

// Method to book slot
interviewSlotSchema.methods.bookSlot = function() {
  if (this.isAvailable) {
    this.currentParticipants += 1;
    if (this.currentParticipants >= this.maxParticipants) {
      this.status = 'booked';
    }
    return true;
  }
  return false;
};

// Method to cancel booking
interviewSlotSchema.methods.cancelBooking = function() {
  if (this.currentParticipants > 0) {
    this.currentParticipants -= 1;
    if (this.status === 'booked' && this.currentParticipants < this.maxParticipants) {
      this.status = 'available';
    }
    return true;
  }
  return false;
};

module.exports = mongoose.model('InterviewSlot', interviewSlotSchema);



