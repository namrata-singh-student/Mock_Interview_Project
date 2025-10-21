const express = require('express');
const { body, validationResult, query } = require('express-validator');
const InterviewSlot = require('../models/InterviewSlot');
const Booking = require('../models/Booking');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/slots
// @desc    Create a new interview slot
// @access  Private (Interviewers only)
router.post('/', auth, authorize('interviewer'), [
  body('startTime').isISO8601().withMessage('Start time must be a valid date'),
  body('endTime').isISO8601().withMessage('End time must be a valid date'),
  body('type').isIn(['technical', 'behavioral', 'system-design', 'case-study', 'general']).withMessage('Invalid interview type'),
  body('level').isIn(['entry', 'mid', 'senior', 'lead', 'executive']).withMessage('Invalid experience level'),
  body('duration').optional().isInt({ min: 15, max: 180 }).withMessage('Duration must be between 15 and 180 minutes')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      startTime,
      endTime,
      type,
      level,
      description,
      maxParticipants = 1,
      price = 0,
      meetingLink,
      requirements = [],
      isRecurring = false,
      recurringPattern
    } = req.body;

    // Validate time
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    if (start >= end) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    if (start < new Date()) {
      return res.status(400).json({ message: 'Cannot create slots in the past' });
    }

    // Check for overlapping slots
    const overlappingSlot = await InterviewSlot.findOne({
      interviewer: req.userId,
      $or: [
        {
          startTime: { $lt: end },
          endTime: { $gt: start }
        }
      ],
      status: { $in: ['available', 'booked'] }
    });

    if (overlappingSlot) {
      return res.status(400).json({ message: 'Slot overlaps with existing slot' });
    }

    const slot = new InterviewSlot({
      interviewer: req.userId,
      startTime: start,
      endTime: end,
      duration: Math.round((end - start) / (1000 * 60)), // in minutes
      type,
      level,
      description,
      maxParticipants,
      price,
      meetingLink,
      requirements,
      isRecurring,
      recurringPattern
    });

    await slot.save();

    // Emit real-time update
    req.io.emit('slot-created', {
      slot: slot,
      room: 'public'
    });

    res.status(201).json({
      message: 'Interview slot created successfully',
      slot
    });
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({ message: 'Server error creating slot' });
  }
});

// @route   GET /api/slots
// @desc    Get available interview slots
// @access  Public
router.get('/', [
  query('type').optional().isIn(['technical', 'behavioral', 'system-design', 'case-study', 'general']),
  query('level').optional().isIn(['entry', 'mid', 'senior', 'lead', 'executive']),
  query('date').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      type,
      level,
      date,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {
      status: 'available',
      startTime: { $gte: new Date() }
    };

    if (type) filter.type = type;
    if (level) filter.level = level;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.startTime = { $gte: startOfDay, $lte: endOfDay };
    }

    const slots = await InterviewSlot.find(filter)
      .populate('interviewer', 'name profile')
      .sort({ startTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await InterviewSlot.countDocuments(filter);

    res.json({
      slots,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ message: 'Server error fetching slots' });
  }
});

// @route   GET /api/slots/my-slots
// @desc    Get interviewer's own slots
// @access  Private (Interviewers only)
router.get('/my-slots', auth, authorize('interviewer'), [
  query('status').optional().isIn(['available', 'booked', 'completed', 'cancelled']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, page = 1, limit = 10 } = req.query;

    const filter = { interviewer: req.userId };
    if (status) filter.status = status;

    const slots = await InterviewSlot.find(filter)
      .populate({
        path: 'bookings',
        populate: {
          path: 'student',
          select: 'name email profile'
        }
      })
      .sort({ startTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await InterviewSlot.countDocuments(filter);

    res.json({
      slots,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get my slots error:', error);
    res.status(500).json({ message: 'Server error fetching slots' });
  }
});

// @route   GET /api/slots/:id
// @desc    Get a specific slot
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const slot = await InterviewSlot.findById(req.params.id)
      .populate('interviewer', 'name profile')
      .populate({
        path: 'bookings',
        populate: {
          path: 'student',
          select: 'name email profile'
        }
      });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    res.json({ slot });
  } catch (error) {
    console.error('Get slot error:', error);
    res.status(500).json({ message: 'Server error fetching slot' });
  }
});

// @route   PUT /api/slots/:id
// @desc    Update a slot
// @access  Private (Interviewers only)
router.put('/:id', auth, authorize('interviewer'), [
  body('startTime').optional().isISO8601(),
  body('endTime').optional().isISO8601(),
  body('type').optional().isIn(['technical', 'behavioral', 'system-design', 'case-study', 'general']),
  body('level').optional().isIn(['entry', 'mid', 'senior', 'lead', 'executive']),
  body('status').optional().isIn(['available', 'booked', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const slot = await InterviewSlot.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found or access denied' });
    }

    // Check if slot has bookings
    const hasBookings = await Booking.exists({ slot: slot._id, status: { $in: ['pending', 'confirmed', 'in-progress'] } });
    if (hasBookings && req.body.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel slot with active bookings' });
    }

    const allowedUpdates = ['startTime', 'endTime', 'type', 'level', 'description', 'maxParticipants', 'price', 'meetingLink', 'requirements', 'status'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        slot[field] = req.body[field];
      }
    });

    await slot.save();

    // Emit real-time update
    req.io.emit('slot-updated', {
      slot: slot,
      room: 'public'
    });

    res.json({
      message: 'Slot updated successfully',
      slot
    });
  } catch (error) {
    console.error('Update slot error:', error);
    res.status(500).json({ message: 'Server error updating slot' });
  }
});

// @route   DELETE /api/slots/:id
// @desc    Delete a slot
// @access  Private (Interviewers only)
router.delete('/:id', auth, authorize('interviewer'), async (req, res) => {
  try {
    const slot = await InterviewSlot.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found or access denied' });
    }

    // Check if slot has bookings
    const hasBookings = await Booking.exists({ slot: slot._id, status: { $in: ['pending', 'confirmed', 'in-progress'] } });
    if (hasBookings) {
      return res.status(400).json({ message: 'Cannot delete slot with active bookings' });
    }

    await InterviewSlot.findByIdAndDelete(req.params.id);

    // Emit real-time update
    req.io.emit('slot-deleted', {
      slotId: req.params.id,
      room: 'public'
    });

    res.json({ message: 'Slot deleted successfully' });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({ message: 'Server error deleting slot' });
  }
});

module.exports = router;



