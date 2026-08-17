const Job = require("../models/Job");

// ==========================================
// Create Job
// ==========================================
const createJob = async (req, res) => {
  try {
    const userId = req.user.id;

    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can create jobs",
      });
    }

    const {
      title,
      company,
      location,
      salary,
      description,
    } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      salary,
      description,
      createdBy: userId,
    });

    res.status(201).json({
      message: "Job Created Successfully",
      job,
    });
  } catch (error) {
    console.log("CREATE JOB ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Get All Jobs
// ==========================================
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({
      createdAt: -1,
    });

    res.status(200).json(jobs);
  } catch (error) {
    console.log("GET JOBS ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Get Single Job
// ==========================================
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json(job);
  } catch (error) {
    console.log("GET JOB ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Get Logged-In Employer's Jobs
// ==========================================
const getJobsByEmployer = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can access this",
      });
    }

    const userId = req.user.id;

    const jobs = await Job.find({
      createdBy: userId,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json(jobs);
  } catch (error) {
    console.log(
      "GET EMPLOYER JOBS ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Update Job
// ==========================================
const updateJob = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can edit jobs",
      });
    }

    const { id } = req.params;

    const userId = req.user.id;

    const {
      title,
      company,
      location,
      salary,
      description,
    } = req.body;

    const job = await Job.findOne({
      _id: id,
      createdBy: userId,
    });

    if (!job) {
      return res.status(404).json({
        message:
          "Job not found or you are not authorized to edit it",
      });
    }

    job.title = title;
    job.company = company;
    job.location = location;
    job.salary = salary;
    job.description = description;

    await job.save();

    res.status(200).json({
      message: "Job Updated Successfully",
      job,
    });
  } catch (error) {
    console.log("UPDATE JOB ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Delete Job
// ==========================================
const deleteJob = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can delete jobs",
      });
    }

    const { id } = req.params;

    const userId = req.user.id;

    const job = await Job.findOne({
      _id: id,
      createdBy: userId,
    });

    if (!job) {
      return res.status(404).json({
        message:
          "Job not found or you are not authorized to delete it",
      });
    }

    await Job.findByIdAndDelete(id);

    res.status(200).json({
      message: "Job Deleted Successfully",
    });
  } catch (error) {
    console.log("DELETE JOB ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  createJob,
  getJobs,
  getJobById,
  getJobsByEmployer,
  updateJob,
  deleteJob,
};