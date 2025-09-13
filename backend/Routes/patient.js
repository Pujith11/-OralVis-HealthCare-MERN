import express from "express";
import { authenticateToken, patientOnly, userAuth } from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import Submission from "../models/Submission.js";

const router = express.Router();

// POST /upload - Patient upload submission with image
router.post("/upload", authenticateToken, patientOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, email, note } = req.body;

    // Validation
    if (!name || !email || !note) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and note are required"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image file is required"
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    // Validate note length
    if (note.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Note cannot exceed 1000 characters"
      });
    }

    // Create submission record
    const submission = new Submission({
      patientId: req.user._id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      note: note.trim(),
      imageUrl: `/uploads/${req.file.filename}`,
      status: "uploaded"
    });

    await submission.save();

    res.status(201).json({
      success: true,
      message: "Submission uploaded successfully",
      data: {
        submission: {
          id: submission._id,
          name: submission.name,
          email: submission.email,
          note: submission.note,
          imageUrl: submission.imageUrl,
          status: submission.status,
          createdAt: submission.createdAt
        }
      }
    });

  } catch (error) {
    console.error("Upload error:", error);
    
    // Handle multer errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum size is 5MB."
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

    res.status(500).json({
      success: false,
      message: "Internal server error during upload"
    });
  }
});

// GET /submissions - Get patient's own submissions
router.get("/submissions", authenticateToken, patientOnly, async (req, res) => {
  try {
    const submissions = await Submission.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-patientId');

    res.status(200).json({
      success: true,
      data: {
        submissions,
        count: submissions.length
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

// GET /submission/:id - Get specific submission
router.get("/submission/:id", authenticateToken, patientOnly, async (req, res) => {
  try {
    const submission = await Submission.findOne({
      _id: req.params.id,
      patientId: req.user._id
    }).select('-patientId');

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
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Example: Protected route that requires authentication
router.get("/profile", authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: "Patient profile accessed",
    user: req.user
  });
});

// Example: Route that only patients can access
router.get("/patient-only", authenticateToken, patientOnly, (req, res) => {
  res.json({
    success: true,
    message: "This route is only accessible by patients",
    user: req.user
  });
});

// Example: Route accessible by both patients and admins
router.get("/shared", authenticateToken, userAuth, (req, res) => {
  res.json({
    success: true,
    message: "This route is accessible by both patients and admins",
    user: req.user
  });
});

// Public route (no authentication required)
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Patient routes are working!",
    endpoints: {
      "POST /upload": "Upload submission with image (patient only)",
      "GET /submissions": "Get patient's submissions (patient only)",
      "GET /submission/:id": "Get specific submission (patient only)",
      "GET /profile": "Get patient profile (authenticated)",
      "GET /patient-only": "Patient only route",
      "GET /shared": "Shared route (patient/admin)"
    }
  });
});

export default router;
