import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./Routes/auth.js"; // auth routes
import patientRoutes from "./Routes/patient.js"; // patient routes
import adminRoutes from "./Routes/admin.js"; // admin routes

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(cookieParser());
app.use("/uploads", express.static("uploads")); // serve patient images

// Routes
app.use("/auth", authRoutes);
app.use("/patient", patientRoutes);
app.use("/admin", adminRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({ 
    success: true, 
    message: "MERN Auth API Server is running!",
    timestamp: new Date().toISOString()
  });
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true 
})
.then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
})
.catch(err => console.error("❌ MongoDB Connection Error:", err));
