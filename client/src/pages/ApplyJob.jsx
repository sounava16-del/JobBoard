import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

function ApplyJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);

  // ==========================================
  // Handle Input Change
  // ==========================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };


  // ==========================================
  // Handle Resume Selection
  // ==========================================

  const handleResumeChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setResume(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert(
        "Please select a PDF, DOC or DOCX file."
      );

      e.target.value = "";
      setResume(null);

      return;
    }

    setResume(file);
  };


  // ==========================================
  // Submit Application
  // ==========================================

  const submitApplication = async (e) => {
    e.preventDefault();

    // ==========================================
    // Check Resume
    // ==========================================

    if (!resume) {
      alert(
        "Please select your resume."
      );

      return;
    }


    // ==========================================
    // Check Job ID
    // ==========================================

    if (!id) {
      alert(
        "Job ID is missing."
      );

      return;
    }


    // ==========================================
    // Get JWT Token
    // ==========================================

    const token =
      localStorage.getItem("token");


    if (!token) {
      alert(
        "Please login before applying."
      );

      navigate("/");

      return;
    }


    // ==========================================
    // Get Logged-In User
    // ==========================================

    const storedUser =
      localStorage.getItem("user");


    if (!storedUser) {
      alert(
        "User information not found. Please login again."
      );

      navigate("/");

      return;
    }


    let user;

    try {

      user =
        JSON.parse(storedUser);

    } catch (error) {

      console.log(
        "USER PARSE ERROR:",
        error
      );

      alert(
        "Invalid user information. Please login again."
      );

      localStorage.removeItem(
        "user"
      );

      localStorage.removeItem(
        "token"
      );

      navigate("/");

      return;
    }


    // ==========================================
    // Check Candidate Role
    // ==========================================

    if (
      user.role &&
      user.role !== "candidate"
    ) {
      alert(
        "Only candidates can apply for jobs."
      );

      return;
    }


    // ==========================================
    // Create FormData
    // ==========================================

    const data =
      new FormData();


    data.append(
      "name",
      form.name
    );

    data.append(
      "email",
      form.email
    );

    data.append(
      "phone",
      form.phone
    );

    data.append(
      "resume",
      resume
    );


    // IMPORTANT:
    // We DON'T send userId anymore.
    //
    // Backend gets the user ID from JWT.
    // ==========================================


    try {

      setLoading(true);


      console.log(
        "Submitting application..."
      );

      console.log(
        "Job ID:",
        id
      );


      const response =
        await axios.post(
          `http://https://jobboard-server-xpds.onrender.com/api/applications/${id}`,
          data,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,

              "Content-Type":
                "multipart/form-data",
            },
          }
        );


      console.log(
        "Application response:",
        response.data
      );


      alert(
        response.data.message ||
          "Application Submitted Successfully!"
      );


      navigate(
        "/candidate-dashboard"
      );


    } catch (error) {

      console.log(
        "APPLICATION ERROR:",
        error
      );

      console.log(
        "STATUS:",
        error.response?.status
      );

      console.log(
        "SERVER RESPONSE:",
        error.response?.data
      );


      // ==========================================
      // Token Expired / Invalid
      // ==========================================

      if (
        error.response?.status === 401
      ) {

        alert(
          "Your login session has expired. Please login again."
        );

        localStorage.removeItem(
          "token"
        );

        localStorage.removeItem(
          "user"
        );

        navigate("/");

        return;
      }


      alert(
        error.response?.data?.message ||
          "Failed to submit application."
      );

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // UI
  // ==========================================

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 flex justify-center items-center p-10">

        <form
          onSubmit={submitApplication}
          className="bg-white shadow-xl rounded-xl p-8 w-full max-w-xl"
        >

          <h2 className="text-3xl font-bold mb-8 text-center">
            Apply for Job
          </h2>


          {/* ======================================
              Name
          ====================================== */}

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-lg mb-4"
          />


          {/* ======================================
              Email
          ====================================== */}

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-lg mb-4"
          />


          {/* ======================================
              Phone
          ====================================== */}

          <input
            type="text"
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            required
            className="w-full border p-3 rounded-lg mb-4"
          />


          {/* ======================================
              Resume
          ====================================== */}

          <label className="block font-semibold mb-2">
            Upload Resume
          </label>

          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeChange}
            required
            className="w-full mb-6"
          />


          {/* ======================================
              Selected Resume
          ====================================== */}

          {resume && (
            <p className="text-sm text-gray-600 mb-5">
              Selected:{" "}
              <strong>
                {resume.name}
              </strong>
            </p>
          )}


          {/* ======================================
              Submit
          ====================================== */}

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white w-full py-3 rounded-lg font-semibold"
          >

            {loading
              ? "Submitting..."
              : "Submit Application"}

          </button>

        </form>

      </div>
    </>
  );
}

export default ApplyJob;