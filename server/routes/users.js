const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/interviewers
// @desc    Get all interviewers
// @access  Public
router.get('/interviewers', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('skills').optional().isString(),
  query('level').optional().isIn(['entry', 'mid', 'senior', 'lead', 'executive'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { page = 1, limit = 10, skills, level } = req.query;

    const filter = { 
      role: 'interviewer',
      isActive: true,
      isVerified: true
    };

    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      filter['profile.skills'] = { $in: skillsArray };
    }

    if (level) {
      filter['profile.experience'] = { $regex: level, $options: 'i' };
    }

    const interviewers = await User.find(filter)
      .select('name email profile')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      interviewers,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get interviewers error:', error);
    res.status(500).json({ message: 'Server error fetching interviewers' });
  }
});

// @route   GET /api/users/interviewers/:id
// @desc    Get specific interviewer
// @access  Public
router.get('/interviewers/:id', async (req, res) => {
  try {
    const interviewer = await User.findOne({
      _id: req.params.id,
      role: 'interviewer',
      isActive: true
    }).select('name email profile createdAt');

    if (!interviewer) {
      return res.status(404).json({ message: 'Interviewer not found' });
    }

    res.json({ interviewer });
  } catch (error) {
    console.error('Get interviewer error:', error);
    res.status(500).json({ message: 'Server error fetching interviewer' });
  }
});

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }),
  body('profile.bio').optional().trim(),
  body('profile.experience').optional().trim(),
  body('profile.skills').optional().isArray(),
  body('profile.company').optional().trim(),
  body('profile.position').optional().trim(),
  body('profile.phone').optional().trim(),
  body('profile.location').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { name, profile } = req.body;

    if (name) user.name = name;
    if (profile) {
      user.profile = { ...user.profile, ...profile };
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// @route   POST /api/users/upload-avatar
// @desc    Upload profile image
// @access  Private
router.post('/upload-avatar', auth, async (req, res) => {
  try {
    // This would typically use multer for file upload
    // For now, we'll just accept a URL
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ message: 'Image URL is required' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.profile.profileImage = imageUrl;
    await user.save();

    res.json({
      message: 'Profile image updated successfully',
      profileImage: user.profile.profileImage
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ message: 'Server error uploading avatar' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let stats = {};

    if (user.role === 'student') {
      // Get student stats
      const Booking = require('../models/Booking');
      const Feedback = require('../models/Feedback');

      const [bookingStats, feedbackStats] = await Promise.all([
        Booking.aggregate([
          { $match: { student: user._id } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]),
        Feedback.aggregate([
          { $match: { student: user._id } },
          {
            $group: {
              _id: null,
              totalFeedback: { $sum: 1 },
              averageRating: { $avg: '$overallRating' }
            }
          }
        ])
      ]);

      stats = {
        bookings: bookingStats,
        feedback: feedbackStats[0] || { totalFeedback: 0, averageRating: 0 }
      };
    } else if (user.role === 'interviewer') {
      // Get interviewer stats
      const InterviewSlot = require('../models/InterviewSlot');
      const Booking = require('../models/Booking');
      const Feedback = require('../models/Feedback');

      const [slotStats, bookingStats, feedbackStats] = await Promise.all([
        InterviewSlot.aggregate([
          { $match: { interviewer: user._id } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]),
        Booking.aggregate([
          { $match: { interviewer: user._id } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]),
        Feedback.aggregate([
          { $match: { interviewer: user._id } },
          {
            $group: {
              _id: null,
              totalFeedback: { $sum: 1 },
              averageRating: { $avg: '$overallRating' }
            }
          }
        ])
      ]);

      stats = {
        slots: slotStats,
        bookings: bookingStats,
        feedback: feedbackStats[0] || { totalFeedback: 0, averageRating: 0 }
      };
    }

    res.json({ stats });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error fetching user statistics' });
  }
});

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check for active bookings
    const Booking = require('../models/Booking');
    const activeBookings = await Booking.countDocuments({
      $or: [
        { student: user._id, status: { $in: ['pending', 'confirmed', 'in-progress'] } },
        { interviewer: user._id, status: { $in: ['pending', 'confirmed', 'in-progress'] } }
      ]
    });

    if (activeBookings > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete account with active bookings. Please cancel or complete them first.' 
      });
    }

    // Deactivate account instead of deleting
    user.isActive = false;
    await user.save();

    res.json({ message: 'Account deactivated successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Server error deleting account' });
  }
});

module.exports = router;



