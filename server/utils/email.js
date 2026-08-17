const nodemailer = require("nodemailer");

// ==========================================
// Gmail Transporter
// ==========================================

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});


// ==========================================
// Test Email Connection
// ==========================================

const verifyEmailConnection = async () => {
  try {
    await transporter.verify();

    console.log("Email service connected successfully");
  } catch (error) {
    console.log(
      "EMAIL CONNECTION ERROR:",
      error.message
    );
  }
};


// ==========================================
// Send Email
// ==========================================

const sendEmail = async ({
  to,
  subject,
  html,
}) => {
  try {
    const mailOptions = {
      from: `"JobBoard" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    };

    const info =
      await transporter.sendMail(
        mailOptions
      );

    console.log(
      "Email sent successfully:",
      info.messageId
    );

    return info;
  } catch (error) {
    console.log(
      "EMAIL SEND ERROR:",
      error.message
    );

    throw error;
  }
};


// ==========================================
// Candidate Applied Email
// ==========================================

const sendApplicationEmail = async ({
  employerEmail,
  candidateName,
  candidateEmail,
  candidatePhone,
  jobTitle,
  company,
}) => {
  return sendEmail({
    to: employerEmail,

    subject:
      `New Job Application - ${jobTitle}`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        border: 1px solid #ddd;
        border-radius: 10px;
      ">

        <h2 style="color: #2563eb;">
          New Job Application
        </h2>

        <p>
          You have received a new application
          for your job posting.
        </p>

        <hr />

        <h3>Job Details</h3>

        <p>
          <strong>Job Title:</strong>
          ${jobTitle}
        </p>

        <p>
          <strong>Company:</strong>
          ${company}
        </p>

        <h3>Candidate Details</h3>

        <p>
          <strong>Name:</strong>
          ${candidateName}
        </p>

        <p>
          <strong>Email:</strong>
          ${candidateEmail}
        </p>

        <p>
          <strong>Phone:</strong>
          ${candidatePhone}
        </p>

        <hr />

        <p>
          Please login to your JobBoard employer
          dashboard to view the complete application
          and resume.
        </p>

        <p style="color: #666;">
          This is an automated email from JobBoard.
        </p>

      </div>
    `,
  });
};


// ==========================================
// Application Status Email
// ==========================================

const sendApplicationStatusEmail = async ({
  candidateEmail,
  candidateName,
  jobTitle,
  company,
  status,
}) => {
  let statusMessage = "";

  if (status === "Shortlisted") {
    statusMessage = `
      <p style="color: green; font-weight: bold;">
        Congratulations! 🎉
      </p>

      <p>
        You have been shortlisted for this position.
        The employer may contact you regarding the
        next steps.
      </p>
    `;
  } else if (status === "Rejected") {
    statusMessage = `
      <p>
        Thank you for your interest in this position.
      </p>

      <p>
        Unfortunately, your application was not
        selected for the next stage.
      </p>

      <p>
        We encourage you to continue applying for
        other opportunities on JobBoard.
      </p>
    `;
  } else {
    statusMessage = `
      <p>
        Your application status has been updated.
      </p>
    `;
  }

  return sendEmail({
    to: candidateEmail,

    subject:
      `Application Update - ${jobTitle}`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        border: 1px solid #ddd;
        border-radius: 10px;
      ">

        <h2 style="color: #2563eb;">
          Job Application Update
        </h2>

        <p>
          Hello ${candidateName},
        </p>

        <p>
          Your application for
          <strong>${jobTitle}</strong>
          at
          <strong>${company}</strong>
          has been updated.
        </p>

        <div style="
          padding: 15px;
          background: #f3f4f6;
          border-radius: 8px;
          margin: 20px 0;
        ">

          <strong>Current Status:</strong>

          <span style="
            margin-left: 10px;
            font-weight: bold;
          ">
            ${status}
          </span>

        </div>

        ${statusMessage}

        <hr />

        <p style="color: #666;">
          This is an automated email from JobBoard.
        </p>

      </div>
    `,
  });
};


module.exports = {
  transporter,
  verifyEmailConnection,
  sendEmail,
  sendApplicationEmail,
  sendApplicationStatusEmail,
};