const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Booking = require('../models/Booking');
const InterviewSlot = require('../models/InterviewSlot');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/bookings
// @desc    Book an interview slot
// @access  Private (Students only)
router.post('/', auth, authorize('student'), [
  body('slotId').isMongoId().withMessage('Valid slot ID is required'),
  body('studentNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { slotId, studentNotes } = req.body;

    // Find the slot
    const slot = await InterviewSlot.findById(slotId);
    if (!slot) {
      return res.status(404).json({ message: 'Interview slot not found' });
    }

    // Check if slot is available
    if (!slot.isAvailable) {
      return res.status(400).json({ message: 'Slot is no longer available' });
    }

    // Check if student already has a booking for this slot
    const existingBooking = await Booking.findOne({
      slot: slotId,
      student: req.userId,
      status: { $in: ['pending', 'confirmed', 'in-progress'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'You already have a booking for this slot' });
    }

    // Create booking
    const booking = new Booking({
      slot: slotId,
      student: req.userId,
      interviewer: slot.interviewer,
      interviewDate: slot.startTime,
      duration: slot.duration,
      type: slot.type,
      level: slot.level,
      studentNotes
    });

    await booking.save();

    // Update slot
    const booked = slot.bookSlot();
    if (!booked) {
      return res.status(400).json({ message: 'Failed to book slot' });
    }
    await slot.save();

    // Populate booking details
    await booking.populate([
      { path: 'slot', select: 'startTime endTime type level description meetingLink' },
      { path: 'interviewer', select: 'name email profile' },
      { path: 'student', select: 'name email profile' }
    ]);

    // Emit real-time update
    req.io.emit('booking-created', {
      booking: booking,
      room: 'public'
    });

    res.status(201).json({
      message: 'Interview booked successfully',
      booking
    });
  } catch (error) {
    console.error('Book interview error:', error);
    res.status(500).json({ message: 'Server error booking interview' });
  }
});

// @route   GET /api/bookings/my-bookings
// @desc    Get student's bookings
// @access  Private (Students only)
router.get('/my-bookings', auth, authorize('student'), [
  query('status').optional().isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, page = 1, limit = 10 } = req.query;

    const filter = { student: req.userId };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('slot', 'startTime endTime type level description meetingLink')
      .populate('interviewer', 'name email profile')
      .populate('feedback')
      .sort({ interviewDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
});

// @route   GET /api/bookings/interviewer-bookings
// @desc    Get interviewer's bookings
// @access  Private (Interviewers only)
router.get('/interviewer-bookings', auth, authorize('interviewer'), [
  query('status').optional().isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show']),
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

    const bookings = await Booking.find(filter)
      .populate('slot', 'startTime endTime type level description meetingLink')
      .populate('student', 'name email profile')
      .populate('feedback')
      .sort({ interviewDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get interviewer bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get a specific booking
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('slot', 'startTime endTime type level description meetingLink')
      .populate('interviewer', 'name email profile')
      .populate('student', 'name email profile')
      .populate('feedback');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user has access to this booking
    if (booking.student._id.toString() !== req.userId && booking.interviewer._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error fetching booking' });
  }
});

// @route   PUT /api/bookings/:id/confirm
// @desc    Confirm a booking
// @access  Private (Interviewers only)
router.put('/:id/confirm', auth, authorize('interviewer'), async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or access denied' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking is not in pending status' });
    }

    booking.confirm();
    await booking.save();

    // Emit real-time update
    req.io.emit('booking-confirmed', {
      booking: booking,
      room: 'public'
    });

    res.json({
      message: 'Booking confirmed successfully',
      booking
    });
  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({ message: 'Server error confirming booking' });
  }
});

// @route   PUT /api/bookings/:id/start
// @desc    Start an interview
// @access  Private (Interviewers only)
router.put('/:id/start', auth, authorize('interviewer'), async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or access denied' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Booking must be confirmed to start' });
    }

    booking.startInterview();
    await booking.save();

    // Emit real-time update
    req.io.emit('interview-started', {
      booking: booking,
      room: 'public'
    });

    res.json({
      message: 'Interview started successfully',
      booking
    });
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ message: 'Server error starting interview' });
  }
});

// @route   PUT /api/bookings/:id/complete
// @desc    Complete an interview
// @access  Private (Interviewers only)
router.put('/:id/complete', auth, authorize('interviewer'), async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      interviewer: req.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or access denied' });
    }

    if (booking.status !== 'in-progress') {
      return res.status(400).json({ message: 'Interview must be in progress to complete' });
    }

    booking.completeInterview();
    await booking.save();

    // Emit real-time update
    req.io.emit('interview-completed', {
      booking: booking,
      room: 'public'
    });

    res.json({
      message: 'Interview completed successfully',
      booking
    });
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({ message: 'Server error completing interview' });
  }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user has permission to cancel
    if (booking.student.toString() !== req.userId && booking.interviewer.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: 'Cannot cancel booking in current status' });
    }

    booking.cancel();
    await booking.save();

    // Update slot availability
    const slot = await InterviewSlot.findById(booking.slot);
    if (slot) {
      slot.cancelBooking();
      await slot.save();
    }

    // Emit real-time update
    req.io.emit('booking-cancelled', {
      booking: booking,
      room: 'public'
    });

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error cancelling booking' });
  }
});

// @route   POST /api/bookings/:id/request-alternative
// @desc    Request alternative time
// @access  Private (Students only)
router.post('/:id/request-alternative', auth, authorize('student'), [
  body('requestedTime').isISO8601().withMessage('Requested time must be a valid date'),
  body('reason').trim().isLength({ min: 10 }).withMessage('Reason must be at least 10 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { requestedTime, reason } = req.body;

    const booking = await Booking.findOne({
      _id: req.params.id,
      student: req.userId
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or access denied' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Can only request alternative time for confirmed bookings' });
    }

    booking.alternativeTimeRequest = {
      requestedTime: new Date(requestedTime),
      reason,
      status: 'pending'
    };

    await booking.save();

    // Emit real-time update
    req.io.emit('alternative-time-requested', {
      booking: booking,
      room: 'public'
    });

    res.json({
      message: 'Alternative time request submitted successfully',
      booking
    });
  } catch (error) {
    console.error('Request alternative time error:', error);
    res.status(500).json({ message: 'Server error requesting alternative time' });
  }
});

module.exports = router;



