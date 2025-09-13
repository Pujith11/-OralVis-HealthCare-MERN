import express from "express";
import { authenticateToken, adminOnly } from "../middleware/auth.js";
import uploadAnnotation from "../middleware/adminUpload.js";
import Submission from "../models/Submission.js";
import User from "../models/User.js";

const router = express.Router();

// GET /submissions - List all submissions (Admin only)
router.get("/submissions", authenticateToken, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get submissions with pagination
    const submissions = await Submission.find(query)
      .populate('patientId', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-patientId');

    // Get total count for pagination
    const totalCount = await Submission.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        submissions,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalCount,
          hasNext: skip + submissions.length < totalCount,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error("Get submissions error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// GET /submission/:id - Get single submission details (Admin only)
router.get("/submission/:id", authenticateToken, adminOnly, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('patientId', 'name email role createdAt');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found"
      });
    }

    res.status(200).json({
      success: true,
      data: {
        submission
      }
    });

  } catch (error) {
    console.error("Get submission error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// POST /annotate/:id - Admin uploads annotation JSON + annotated image (Admin only)
router.post("/annotate/:id", authenticateToken, adminOnly, uploadAnnotation.single('annotatedImage'), async (req, res) => {
  try {
    const { annotationData } = req.body;

    // Validation
    if (!annotationData) {
      return res.status(400).json({
        success: false,
        message: "Annotation data is required"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Annotated image file is required"
      });
    }

    // Parse annotation data
    let parsedAnnotationData;
    try {
      parsedAnnotationData = JSON.parse(annotationData);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON format for annotation data"
      });
    }

    // Find submission
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found"
      });
    }

    // Check if submission is already annotated
    if (submission.status === 'annotated') {
      return res.status(400).json({
        success: false,
        message: "Submission has already been annotated"
      });
    }

    // Update submission with annotation data
    submission.annotationData = parsedAnnotationData;
    submission.annotatedImageUrl = `/uploads/${req.file.filename}`;
    submission.status = 'annotated';
    submission.annotatedAt = new Date();

    await submission.save();

    res.status(200).json({
      success: true,
      message: "Submission annotated successfully",
      data: {
        submission: {
          id: submission._id,
          name: submission.name,
          email: submission.email,
          note: submission.note,
          imageUrl: submission.imageUrl,
          annotatedImageUrl: submission.annotatedImageUrl,
          annotationData: submission.annotationData,
          status: submission.status,
          createdAt: submission.createdAt,
          annotatedAt: submission.annotatedAt
        }
      }
    });

  } catch (error) {
    console.error("Annotation error:", error);
    
    // Handle multer errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum size is 10MB."
      });
    }

    if (error.message.includes('Only image files')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error during annotation"
    });
  }
});

// GET /stats - Get submission statistics (Admin only)
router.get("/stats", authenticateToken, adminOnly, async (req, res) => {
  try {
    const totalSubmissions = await Submission.countDocuments();
    const uploadedCount = await Submission.countDocuments({ status: 'uploaded' });
    const annotatedCount = await Submission.countDocuments({ status: 'annotated' });
    const reportedCount = await Submission.countDocuments({ status: 'reported' });

    // Get submissions by date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentSubmissions = await Submission.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        stats: {
          total: totalSubmissions,
          uploaded: uploadedCount,
          annotated: annotatedCount,
          reported: reportedCount,
          recent: recentSubmissions
        }
      }
    });

  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Example: Admin-only route
router.get("/dashboard", authenticateToken, adminOnly, (req, res) => {
  res.json({
    success: true,
    message: "Admin dashboard accessed",
    user: req.user
  });
});

// Example: Admin-only route for user management
router.get("/users", authenticateToken, adminOnly, (req, res) => {
  res.json({
    success: true,
    message: "Admin user management accessed",
    user: req.user
  });
});

// Public route (no authentication required)
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Admin routes are working!",
    endpoints: {
      "GET /submissions": "List all submissions with pagination (admin only)",
      "GET /submission/:id": "Get single submission details (admin only)",
      "POST /annotate/:id": "Upload annotation data and image (admin only)",
      "GET /stats": "Get submission statistics (admin only)",
      "GET /dashboard": "Admin dashboard (admin only)",
      "GET /users": "User management (admin only)"
    }
  });
});

export default router;
