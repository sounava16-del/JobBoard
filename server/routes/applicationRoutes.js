const express = require("express");

const router = express.Router();

const upload = require("../middleware/upload");

const authMiddleware = require("../middleware/authMiddleware");

const {
  applyJob,
  getApplications,
  getApplicationsByJob,
  getApplicationsByUser,
  updateApplicationStatus,
} = require("../controllers/applicationController");

// ==========================================
// APPLICATION ROUTES
// ==========================================

// Submit application
// Candidate must be logged in
router.post(
  "/:id",
  authMiddleware,
  upload.single("resume"),
  applyJob
);


// Get applications
// Only authenticated users
router.get(
  "/",
  authMiddleware,
  getApplications
);


// Get applications of logged-in candidate
router.get(
  "/user",
  authMiddleware,
  getApplicationsByUser
);


// Get applications for employer's job
router.get(
  "/job/:jobId",
  authMiddleware,
  getApplicationsByJob
);


// Update application status
// Only authorized employer can do this
router.put(
  "/:id/status",
  authMiddleware,
  updateApplicationStatus
);


module.exports = router;