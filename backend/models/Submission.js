import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, "Patient ID is required"]
  },
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [2, "Name must be at least 2 characters long"],
    maxlength: [100, "Name cannot exceed 100 characters"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"]
  },
  note: {
    type: String,
    required: [true, "Note is required"],
    trim: true,
    maxlength: [1000, "Note cannot exceed 1000 characters"]
  },
  imageUrl: {
    type: String,
    required: [true, "Image URL is required"],
    trim: true
  },
  reportUrl: {
    type: String,
    trim: true,
    default: null
  },
  annotationData: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  annotatedImageUrl: {
    type: String,
    trim: true,
    default: null
  },
  status: {
    type: String,
    enum: {
      values: ["uploaded", "annotated", "reported"],
      message: "Status must be one of: uploaded, annotated, reported"
    },
    default: "uploaded"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  annotatedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Update the updatedAt field before saving
submissionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Set annotatedAt when status changes to annotated
  if (this.isModified('status') && this.status === 'annotated' && !this.annotatedAt) {
    this.annotatedAt = new Date();
  }
  
  next();
});

// Index for better query performance
submissionSchema.index({ patientId: 1, createdAt: -1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ createdAt: -1 });

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
