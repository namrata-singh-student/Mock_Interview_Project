const express = require('express');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Feedback = require('../models/Feedback');
const Booking = require('../models/Booking');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reports/feedback/:id/pdf
// @desc    Generate PDF report for feedback
// @access  Private
router.get('/feedback/:id/pdf', auth, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('booking', 'interviewDate type level')
      .populate('interviewer', 'name profile')
      .populate('student', 'name email profile');

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if user has access to this feedback
    if (feedback.student._id.toString() !== req.userId && feedback.interviewer._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="interview-feedback-${feedback._id}.pdf"`);

    // Pipe PDF to response
    doc.pipe(res);

    // Add header
    doc.fontSize(20).text('Mock Interview Feedback Report', { align: 'center' });
    doc.moveDown();

    // Add interview details
    doc.fontSize(14).text('Interview Details', { underline: true });
    doc.fontSize(12);
    doc.text(`Student: ${feedback.student.name}`);
    doc.text(`Interviewer: ${feedback.interviewer.name}`);
    doc.text(`Date: ${feedback.booking.interviewDate.toLocaleDateString()}`);
    doc.text(`Type: ${feedback.booking.type}`);
    doc.text(`Level: ${feedback.booking.level}`);
    doc.moveDown();

    // Overall rating
    doc.fontSize(14).text('Overall Performance', { underline: true });
    doc.fontSize(12);
    doc.text(`Overall Rating: ${feedback.overallRating}/5`);
    doc.text(`Average Rating: ${feedback.averageRating.toFixed(1)}/5`);
    doc.moveDown();

    // Detailed ratings
    doc.fontSize(14).text('Detailed Assessment', { underline: true });
    doc.fontSize(12);

    if (feedback.technicalSkills?.rating) {
      doc.text(`Technical Skills: ${feedback.technicalSkills.rating}/5`);
      if (feedback.technicalSkills.comments) {
        doc.text(`Comments: ${feedback.technicalSkills.comments}`);
      }
      doc.moveDown(0.5);
    }

    if (feedback.communicationSkills?.rating) {
      doc.text(`Communication Skills: ${feedback.communicationSkills.rating}/5`);
      if (feedback.communicationSkills.comments) {
        doc.text(`Comments: ${feedback.communicationSkills.comments}`);
      }
      doc.moveDown(0.5);
    }

    if (feedback.problemSolving?.rating) {
      doc.text(`Problem Solving: ${feedback.problemSolving.rating}/5`);
      if (feedback.problemSolving.comments) {
        doc.text(`Comments: ${feedback.problemSolving.comments}`);
      }
      doc.moveDown(0.5);
    }

    if (feedback.behavioralSkills?.rating) {
      doc.text(`Behavioral Skills: ${feedback.behavioralSkills.rating}/5`);
      if (feedback.behavioralSkills.comments) {
        doc.text(`Comments: ${feedback.behavioralSkills.comments}`);
      }
      doc.moveDown(0.5);
    }

    // Strengths
    if (feedback.strengths && feedback.strengths.length > 0) {
      doc.fontSize(14).text('Strengths', { underline: true });
      doc.fontSize(12);
      feedback.strengths.forEach((strength, index) => {
        doc.text(`${index + 1}. ${strength.category}: ${strength.description}`);
        if (strength.examples && strength.examples.length > 0) {
          doc.text(`   Examples: ${strength.examples.join(', ')}`);
        }
        doc.moveDown(0.3);
      });
      doc.moveDown();
    }

    // Areas for improvement
    if (feedback.areasForImprovement && feedback.areasForImprovement.length > 0) {
      doc.fontSize(14).text('Areas for Improvement', { underline: true });
      doc.fontSize(12);
      feedback.areasForImprovement.forEach((area, index) => {
        doc.text(`${index + 1}. ${area.category}: ${area.description}`);
        doc.text(`   Priority: ${area.priority.toUpperCase()}`);
        if (area.suggestions && area.suggestions.length > 0) {
          doc.text(`   Suggestions: ${area.suggestions.join(', ')}`);
        }
        doc.moveDown(0.3);
      });
      doc.moveDown();
    }

    // Overall comments
    if (feedback.overallComments) {
      doc.fontSize(14).text('Overall Comments', { underline: true });
      doc.fontSize(12);
      doc.text(feedback.overallComments, { align: 'justify' });
      doc.moveDown();
    }

    // Recommendations
    if (feedback.recommendations && feedback.recommendations.length > 0) {
      doc.fontSize(14).text('Recommendations', { underline: true });
      doc.fontSize(12);
      feedback.recommendations.forEach((rec, index) => {
        doc.text(`${index + 1}. ${rec}`);
      });
      doc.moveDown();
    }

    // Next steps
    if (feedback.nextSteps && feedback.nextSteps.length > 0) {
      doc.fontSize(14).text('Next Steps', { underline: true });
      doc.fontSize(12);
      feedback.nextSteps.forEach((step, index) => {
        doc.text(`${index + 1}. ${step}`);
      });
      doc.moveDown();
    }

    // Resources
    if (feedback.resources && feedback.resources.length > 0) {
      doc.fontSize(14).text('Recommended Resources', { underline: true });
      doc.fontSize(12);
      feedback.resources.forEach((resource, index) => {
        doc.text(`${index + 1}. ${resource.title} (${resource.type})`);
        if (resource.url) {
          doc.text(`   URL: ${resource.url}`);
        }
        doc.moveDown(0.3);
      });
      doc.moveDown();
    }

    // Interview questions
    if (feedback.interviewQuestions && feedback.interviewQuestions.length > 0) {
      doc.fontSize(14).text('Interview Questions & Answers', { underline: true });
      doc.fontSize(12);
      feedback.interviewQuestions.forEach((qa, index) => {
        doc.text(`Q${index + 1}: ${qa.question}`);
        doc.text(`Student Answer: ${qa.studentAnswer}`);
        doc.text(`Correct Answer: ${qa.correctAnswer}`);
        doc.text(`Difficulty: ${qa.difficulty} | Category: ${qa.category}`);
        doc.moveDown(0.5);
      });
    }

    // Footer
    doc.fontSize(10).text(
      `Generated on ${new Date().toLocaleDateString()} | Mock Interview Platform`,
      { align: 'center' }
    );

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({ message: 'Server error generating PDF report' });
  }
});

// @route   GET /api/reports/student/:id/summary
// @desc    Get student performance summary
// @access  Private
router.get('/student/:id/summary', auth, async (req, res) => {
  try {
    const studentId = req.params.id;

    // Check if user has access to this student's data
    if (req.user.role !== 'admin' && req.userId !== studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const summary = await Feedback.aggregate([
      { $match: { student: studentId } },
      {
        $group: {
          _id: null,
          totalInterviews: { $sum: 1 },
          averageRating: { $avg: '$overallRating' },
          averageTechnical: { $avg: '$technicalSkills.rating' },
          averageCommunication: { $avg: '$communicationSkills.rating' },
          averageProblemSolving: { $avg: '$problemSolving.rating' },
          averageBehavioral: { $avg: '$behavioralSkills.rating' },
          improvementAreas: { $push: '$areasForImprovement' },
          strengths: { $push: '$strengths' }
        }
      }
    ]);

    // Get recent feedback
    const recentFeedback = await Feedback.find({ student: studentId })
      .populate('interviewer', 'name profile')
      .populate('booking', 'interviewDate type level')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get improvement trends
    const improvementTrends = await Feedback.aggregate([
      { $match: { student: studentId } },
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
      { $sort: { count: -1 } }
    ]);

    res.json({
      summary: summary[0] || {
        totalInterviews: 0,
        averageRating: 0,
        averageTechnical: 0,
        averageCommunication: 0,
        averageProblemSolving: 0,
        averageBehavioral: 0
      },
      recentFeedback,
      improvementTrends
    });
  } catch (error) {
    console.error('Get student summary error:', error);
    res.status(500).json({ message: 'Server error generating student summary' });
  }
});

// @route   GET /api/reports/interviewer/:id/stats
// @desc    Get interviewer statistics
// @access  Private
router.get('/interviewer/:id/stats', auth, async (req, res) => {
  try {
    const interviewerId = req.params.id;

    // Check if user has access to this interviewer's data
    if (req.user.role !== 'admin' && req.userId !== interviewerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const stats = await Feedback.aggregate([
      { $match: { interviewer: interviewerId } },
      {
        $group: {
          _id: null,
          totalInterviews: { $sum: 1 },
          averageRating: { $avg: '$overallRating' },
          totalStudents: { $addToSet: '$student' },
          ratingDistribution: {
            $push: {
              $cond: [
                { $gte: ['$overallRating', 4] }, 'excellent',
                {
                  $cond: [
                    { $gte: ['$overallRating', 3] }, 'good',
                    {
                      $cond: [
                        { $gte: ['$overallRating', 2] }, 'fair', 'poor'
                      ]
                    }
                  ]
                }
              ]
            }
          }
        }
      }
    ]);

    // Get monthly stats
    const monthlyStats = await Feedback.aggregate([
      { $match: { interviewer: interviewerId } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          averageRating: { $avg: '$overallRating' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      stats: stats[0] || {
        totalInterviews: 0,
        averageRating: 0,
        totalStudents: 0,
        ratingDistribution: []
      },
      monthlyStats
    });
  } catch (error) {
    console.error('Get interviewer stats error:', error);
    res.status(500).json({ message: 'Server error generating interviewer statistics' });
  }
});

module.exports = router;



