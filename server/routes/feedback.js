const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Feedback = require('../models/Feedback');
const Booking = require('../models/Booking');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/feedback
// @desc    Create feedback for a completed interview
// @access  Private (Interviewers only)
router.post('/', auth, authorize('interviewer'), [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('overallRating').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be between 1 and 5'),
  body('technicalSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('communicationSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('problemSolving.rating').optional().isInt({ min: 1, max: 5 }),
  body('behavioralSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('overallComments').trim().isLength({ min: 10 }).withMessage('Overall comments must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookingId, ...feedbackData } = req.body;

    // Find the booking
    const booking = await Booking.findOne({
      _id: bookingId,
      interviewer: req.userId,
      status: 'completed'
    }).populate('student', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Completed booking not found or access denied' });
    }

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({ booking: bookingId });
    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already exists for this interview' });
    }

    // Create feedback
    const feedback = new Feedback({
      booking: bookingId,
      interviewer: req.userId,
      student: booking.student._id,
      ...feedbackData
    });

    await feedback.save();

    // Update booking with feedback reference
    booking.feedback = feedback._id;
    await booking.save();

    // Populate feedback details
    await feedback.populate([
      { path: 'booking', select: 'interviewDate type level' },
      { path: 'interviewer', select: 'name profile' },
      { path: 'student', select: 'name email' }
    ]);

    // Emit real-time update
    req.io.emit('feedback-created', {
      feedback: feedback,
      room: 'public'
    });

    res.status(201).json({
      message: 'Feedback created successfully',
      feedback
    });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ message: 'Server error creating feedback' });
  }
});

// @route   GET /api/feedback/my-feedback
// @desc    Get student's feedback
// @access  Private (Students only)
router.get('/my-feedback', auth, authorize('student'), [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { page = 1, limit = 10 } = req.query;

    const feedback = await Feedback.find({ student: req.userId })
      .populate('booking', 'interviewDate type level status')
      .populate('interviewer', 'name profile')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Feedback.countDocuments({ student: req.userId });

    res.json({
      feedback,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get my feedback error:', error);
    res.status(500).json({ message: 'Server error fetching feedback' });
  }
});

// @route   GET /api/feedback/interviewer-feedback
// @desc    Get interviewer's feedback
// @access  Private (Interviewers only)
router.get('/interviewer-feedback', auth, authorize('interviewer'), [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { page = 1, limit = 10 } = req.query;

    const feedback = await Feedback.find({ interviewer: req.userId })
      .populate('booking', 'interviewDate type level status')
      .populate('student', 'name email profile')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Feedback.countDocuments({ interviewer: req.userId });

    res.json({
      feedback,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get interviewer feedback error:', error);
    res.status(500).json({ message: 'Server error fetching feedback' });
  }
});

// @route   GET /api/feedback/:id
// @desc    Get specific feedback
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('booking', 'interviewDate type level status')
      .populate('interviewer', 'name profile')
      .populate('student', 'name email profile');

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if user has access to this feedback
    if (feedback.student._id.toString() !== req.userId && feedback.interviewer._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ feedback });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ message: 'Server error fetching feedback' });
  }
});

// @route   PUT /api/feedback/:id
// @desc    Update feedback
// @access  Private (Interviewers only)
router.put('/:id', auth, authorize('interviewer'), [
  body('overallRating').optional().isInt({ min: 1, max: 5 }),
  body('technicalSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('communicationSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('problemSolving.rating').optional().isInt({ min: 1, max: 5 }),
  body('behavioralSkills.rating').optional().isInt({ min: 1, max: 5 }),
  body('overallComments').optional().trim().isLength({ min: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const feedback = await Feedback.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found or access denied' });
    }

    // Update feedback fields
    const allowedUpdates = [
      'overallRating',
      'technicalSkills',
      'communicationSkills',
      'problemSolving',
      'behavioralSkills',
      'areasForImprovement',
      'strengths',
      'overallComments',
      'recommendations',
      'nextSteps',
      'resources',
      'interviewQuestions',
      'followUpRequired',
      'followUpDate',
      'followUpNotes'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        feedback[field] = req.body[field];
      }
    });

    await feedback.save();

    // Emit real-time update
    req.io.emit('feedback-updated', {
      feedback: feedback,
      room: 'public'
    });

    res.json({
      message: 'Feedback updated successfully',
      feedback
    });
  } catch (error) {
    console.error('Update feedback error:', error);
    res.status(500).json({ message: 'Server error updating feedback' });
  }
});

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback
// @access  Private (Interviewers only)
router.delete('/:id', auth, authorize('interviewer'), async (req, res) => {
  try {
    const feedback = await Feedback.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found or access denied' });
    }

    // Remove feedback reference from booking
    await Booking.updateOne(
      { feedback: feedback._id },
      { $unset: { feedback: 1 } }
    );

    await Feedback.findByIdAndDelete(req.params.id);

    // Emit real-time update
    req.io.emit('feedback-deleted', {
      feedbackId: req.params.id,
      room: 'public'
    });

    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    console.error('Delete feedback error:', error);
    res.status(500).json({ message: 'Server error deleting feedback' });
  }
});

// @route   GET /api/feedback/stats/student
// @desc    Get student feedback statistics
// @access  Private (Students only)
router.get('/stats/student', auth, authorize('student'), async (req, res) => {
  try {
    const stats = await Feedback.aggregate([
      { $match: { student: req.userId } },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          averageRating: { $avg: '$overallRating' },
          averageTechnical: { $avg: '$technicalSkills.rating' },
          averageCommunication: { $avg: '$communicationSkills.rating' },
          averageProblemSolving: { $avg: '$problemSolving.rating' },
          averageBehavioral: { $avg: '$behavioralSkills.rating' }
        }
      }
    ]);

    const improvementAreas = await Feedback.aggregate([
        { $match: { student: req.userId } },
        { $unwind: '$areasForImprovement' },
        {
          $group: {
            _id: '$areasForImprovement.category',
            count: { $sum: 1 },
            avgPriority: {
              $avg: {
                $cond: [
                  { $eq: ['$areasForImprovement.priority', 'high'] }, 3,
                  {
                    $cond: [
                      { $eq: ['$areasForImprovement.priority', 'medium'] }, 2, 1
                    ]
                  }
                ]
              }
            }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]);
      

    res.json({
      stats: stats[0] || {
        totalFeedback: 0,
        averageRating: 0,
        averageTechnical: 0,
        averageCommunication: 0,
        averageProblemSolving: 0,
        averageBehavioral: 0
      },
      improvementAreas
    });
  } catch (error) {
    console.error('Get feedback stats error:', error);
    res.status(500).json({ message: 'Server error fetching feedback statistics' });
  }
});

module.exports = router;



