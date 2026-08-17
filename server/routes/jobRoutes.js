const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createJob,
  getJobs,
  getJobById,
  getJobsByEmployer,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Get all jobs
router.get("/", getJobs);


// ==========================================
// PROTECTED EMPLOYER ROUTES
// IMPORTANT:
// /employer MUST COME BEFORE /:id
// ==========================================

// Get jobs of logged-in employer
router.get(
  "/employer",
  authMiddleware,
  getJobsByEmployer
);


// Create a new job
router.post(
  "/",
  authMiddleware,
  createJob
);


// Update a job
router.put(
  "/:id",
  authMiddleware,
  updateJob
);


// Delete a job
router.delete(
  "/:id",
  authMiddleware,
  deleteJob
);


// ==========================================
// PUBLIC SINGLE JOB ROUTE
// IMPORTANT:
// Keep this AFTER /employer
// ==========================================

router.get(
  "/:id",
  getJobById
);


module.exports = router;