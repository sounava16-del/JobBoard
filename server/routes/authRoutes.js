const express = require("express");

const router = express.Router();

const {
  register,
  login,
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const upload = require("../middleware/upload");

// ==========================================
// Authentication
// ==========================================

router.post(
  "/register",
  register
);

router.post(
  "/login",
  login
);


// ==========================================
// Candidate Profile
// ==========================================

router.get(
  "/profile",
  authMiddleware,
  getProfile
);

router.put(
  "/profile",
  authMiddleware,
  updateProfile
);


// ==========================================
// Candidate Resume
// ==========================================

router.post(
  "/resume",
  authMiddleware,
  upload.single("resume"),
  uploadResume
);

router.delete(
  "/resume",
  authMiddleware,
  deleteResume
);

module.exports = router;