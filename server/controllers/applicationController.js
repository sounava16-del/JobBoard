const Application = require("../models/Application");
const User = require("../models/User");
const Job = require("../models/Job");

const {
  sendApplicationEmail,
  sendApplicationStatusEmail,
} = require("../utils/email");


// ==========================================
// Apply For A Job
// ==========================================

const applyJob = async (req, res) => {
  try {

    // ==========================================
    // Get logged-in user from JWT
    // ==========================================

    const userId = req.user.id;

    // Only candidates can apply
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        message: "Only candidates can apply for jobs",
      });
    }


    // ==========================================
    // Get form data
    // ==========================================

    const {
      name,
      email,
      phone,
    } = req.body;


    // ==========================================
    // Validate fields
    // ==========================================

    if (!name || !email || !phone) {
      return res.status(400).json({
        message:
          "Name, email and phone are required",
      });
    }


    // ==========================================
    // Find logged-in candidate
    // ==========================================

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message:
          "Candidate account not found",
      });
    }


    // ==========================================
    // Find Job
    // ==========================================

    const job = await Job.findById(
      req.params.id
    ).populate(
      "createdBy",
      "name email role"
    );


    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }


    // ==========================================
    // Check Duplicate Application
    // ==========================================

    const existingApplication =
      await Application.findOne({
        jobId: job._id,
        userId: userId,
      });


    if (existingApplication) {
      return res.status(400).json({
        message:
          "You have already applied for this job",
      });
    }


    // ==========================================
    // Determine Resume
    // ==========================================

    let resumeFilename = "";


    // Newly uploaded resume
    if (req.file) {

      resumeFilename =
        req.file.filename;

    }

    // Profile resume
    else if (user.resume) {

      resumeFilename =
        user.resume;

    }

    // No resume
    else {

      return res.status(400).json({
        message:
          "Please upload a resume or add one to your profile.",
      });

    }


    // ==========================================
    // Create Application
    // ==========================================

    const application =
      await Application.create({

        jobId: job._id,

        // IMPORTANT:
        // Always use JWT user ID
        // Never trust userId from frontend
        userId: userId,

        name: name,

        email: email,

        phone: phone,

        resume: resumeFilename,

        status: "Applied",

      });


    // ==========================================
    // Send Email To Employer
    // ==========================================

    if (
      job.createdBy &&
      job.createdBy.email
    ) {

      try {

        await sendApplicationEmail({

          employerEmail:
            job.createdBy.email,

          candidateName:
            name,

          candidateEmail:
            email,

          candidatePhone:
            phone,

          jobTitle:
            job.title,

          company:
            job.company,

        });

        console.log(
          "Employer application email sent"
        );

      } catch (emailError) {

        console.log(
          "Could not send employer email:",
          emailError.message
        );

      }

    }


    // ==========================================
    // Response
    // ==========================================

    res.status(201).json({

      message:
        "Application Submitted Successfully",

      application,

    });

  } catch (error) {

    console.log(
      "APPLICATION ERROR:",
      error
    );

    res.status(500).json({
      message:
        error.message,
    });

  }
};


// ==========================================
// Get Applications
// ==========================================
//
// Employer:
// Gets applications for jobs owned by them.
//
// Candidate:
// Gets only their own applications.
//
// ==========================================

const getApplications = async (
  req,
  res
) => {

  try {

    const userId = req.user.id;

    // ==========================================
    // Candidate
    // ==========================================

    if (req.user.role === "candidate") {

      const applications =
        await Application.find({
          userId: userId,
        })
          .populate("jobId")
          .populate(
            "userId",
            "name email"
          );

      return res.status(200).json(
        applications
      );

    }


    // ==========================================
    // Employer
    // ==========================================

    if (req.user.role === "employer") {

      const jobs =
        await Job.find({
          createdBy: userId,
        }).select("_id");


      const jobIds =
        jobs.map(
          (job) => job._id
        );


      const applications =
        await Application.find({
          jobId: {
            $in: jobIds,
          },
        })
          .populate("jobId")
          .populate(
            "userId",
            "name email"
          );


      return res.status(200).json(
        applications
      );

    }


    return res.status(403).json({
      message:
        "You are not authorized to view applications",
    });

  } catch (error) {

    console.log(
      "GET APPLICATIONS ERROR:",
      error
    );

    res.status(500).json({
      message:
        error.message,
    });

  }
};


// ==========================================
// Get Applications For A Particular Job
// ==========================================

const getApplicationsByJob =
  async (req, res) => {

    try {

      // Only employer can view applicants
      if (req.user.role !== "employer") {

        return res.status(403).json({
          message:
            "Only employers can view applicants",
        });

      }


      const userId = req.user.id;

      const jobId =
        req.params.jobId;


      // ==========================================
      // Find Job
      // ==========================================

      const job =
        await Job.findById(
          jobId
        );


      if (!job) {

        return res.status(404).json({
          message:
            "Job not found",
        });

      }


      // ==========================================
      // IMPORTANT:
      // Check that this job belongs
      // to the logged-in employer
      // ==========================================

      if (
        job.createdBy.toString() !==
        userId.toString()
      ) {

        return res.status(403).json({
          message:
            "You are not authorized to view applicants for this job",
        });

      }


      // ==========================================
      // Get Applications
      // ==========================================

      const applications =
        await Application.find({
          jobId: jobId,
        })
          .populate("jobId")
          .populate(
            "userId",
            "name email"
          );


      res.status(200).json(
        applications
      );

    } catch (error) {

      console.log(
        "GET JOB APPLICATIONS ERROR:",
        error
      );

      res.status(500).json({
        message:
          error.message,
      });

    }

  };


// ==========================================
// Get Applications Of Logged-In Candidate
// ==========================================

const getApplicationsByUser =
  async (req, res) => {

    try {

      // ==========================================
      // Only candidates can access this
      // ==========================================

      if (
        req.user.role !==
        "candidate"
      ) {

        return res.status(403).json({
          message:
            "Only candidates can view their applications",
        });

      }


      // ==========================================
      // IMPORTANT:
      // Use JWT user ID
      // NOT URL userId
      // ==========================================

      const userId =
        req.user.id;


      const applications =
        await Application.find({
          userId: userId,
        })
          .populate("jobId")
          .populate(
            "userId",
            "name email"
          );


      res.status(200).json(
        applications
      );

    } catch (error) {

      console.log(
        "GET USER APPLICATIONS ERROR:",
        error
      );

      res.status(500).json({
        message:
          error.message,
      });

    }

  };


// ==========================================
// Update Application Status
// ==========================================

const updateApplicationStatus =
  async (req, res) => {

    try {

      // ==========================================
      // Only employers can change status
      // ==========================================

      if (
        req.user.role !==
        "employer"
      ) {

        return res.status(403).json({
          message:
            "Only employers can update application status",
        });

      }


      const {
        status,
      } = req.body;


      // ==========================================
      // Allowed statuses
      // ==========================================

      const allowedStatuses = [
        "Applied",
        "Shortlisted",
        "Rejected",
      ];


      if (
        !allowedStatuses.includes(
          status
        )
      ) {

        return res.status(400).json({
          message:
            "Invalid application status",
        });

      }


      // ==========================================
      // Find Application
      // ==========================================

      const application =
        await Application.findById(
          req.params.id
        );


      if (!application) {

        return res.status(404).json({
          message:
            "Application not found",
        });

      }


      // ==========================================
      // Find Job
      // ==========================================

      const job =
        await Job.findById(
          application.jobId
        );


      if (!job) {

        return res.status(404).json({
          message:
            "Job associated with application not found",
        });

      }


      // ==========================================
      // IMPORTANT SECURITY CHECK
      //
      // Employer can update status ONLY
      // for their own job.
      // ==========================================

      if (
        job.createdBy.toString() !==
        req.user.id.toString()
      ) {

        return res.status(403).json({
          message:
            "You are not authorized to update this application",
        });

      }


      // ==========================================
      // Update Status
      // ==========================================

      application.status =
        status;

      await application.save();


      // ==========================================
      // Populate Application
      // ==========================================

      const populatedApplication =
        await Application.findById(
          application._id
        )
          .populate("jobId")
          .populate(
            "userId",
            "name email"
          );


      // ==========================================
      // Send Email To Candidate
      // ==========================================

      if (
        populatedApplication.userId &&
        populatedApplication.userId.email
      ) {

        try {

          await sendApplicationStatusEmail({

            candidateEmail:
              populatedApplication
                .userId
                .email,

            candidateName:
              populatedApplication
                .userId
                .name,

            jobTitle:
              populatedApplication
                .jobId
                .title,

            company:
              populatedApplication
                .jobId
                .company,

            status:
              status,

          });


          console.log(
            "Candidate status email sent"
          );

        } catch (emailError) {

          console.log(
            "Could not send candidate email:",
            emailError.message
          );

        }

      }


      // ==========================================
      // Response
      // ==========================================

      res.status(200).json({

        message:
          "Application status updated successfully",

        application:
          populatedApplication,

      });

    } catch (error) {

      console.log(
        "UPDATE APPLICATION ERROR:",
        error
      );

      res.status(500).json({
        message:
          error.message,
      });

    }

  };


module.exports = {

  applyJob,

  getApplications,

  getApplicationsByJob,

  getApplicationsByUser,

  updateApplicationStatus,

};