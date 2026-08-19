import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Applicants() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingApplication, setUpdatingApplication] =
    useState(null);

  // ==========================================
  // Fetch Applicants
  // ==========================================

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");

        navigate("/");

        return;
      }

      // ==========================================
      // Get Job Details
      // ==========================================

      const jobResponse = await axios.get(
        `http://https://jobboard-server-xpds.onrender.com/api/jobs/${jobId}`
      );

      setJob(jobResponse.data);

      // ==========================================
      // Get Applications
      // JWT REQUIRED
      // ==========================================

      const applicationResponse =
        await axios.get(
          `http://https://jobboard-server-xpds.onrender.com/api/applications/job/${jobId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

      setApplications(
        applicationResponse.data
      );
    } catch (error) {
      console.log(
        "Error fetching applicants:",
        error
      );

      console.log(
        "SERVER RESPONSE:",
        error.response?.data
      );

      if (
        error.response?.status === 401
      ) {
        alert(
          "Your login session has expired. Please login again."
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/");

        return;
      }

      if (
        error.response?.status === 403
      ) {
        alert(
          error.response?.data?.message ||
            "You are not authorized to view these applicants."
        );

        navigate("/employer-dashboard");

        return;
      }

      alert(
        error.response?.data?.message ||
          "Failed to load applicants."
      );
    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // Update Application Status
  // ==========================================

  const updateStatus = async (
    applicationId,
    status
  ) => {
    try {
      const token =
        localStorage.getItem("token");

      if (!token) {
        alert(
          "Please login again."
        );

        navigate("/");

        return;
      }

      setUpdatingApplication(
        applicationId
      );

      await axios.put(
        `http://https://jobboard-server-xpds.onrender.com/api/applications/${applicationId}/status`,
        {
          status,
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      alert(
        `Application ${
          status === "Shortlisted"
            ? "shortlisted"
            : "rejected"
        } successfully`
      );

      // Refresh applicants
      await fetchApplications();

    } catch (error) {
      console.log(
        "UPDATE STATUS ERROR:",
        error
      );

      console.log(
        "SERVER RESPONSE:",
        error.response?.data
      );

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
          "Failed to update application status"
      );
    } finally {
      setUpdatingApplication(null);
    }
  };


  // ==========================================
  // Back To Dashboard
  // ==========================================

  const handleBackToDashboard = () => {
    navigate("/employer-dashboard");
  };


  // ==========================================
  // Render
  // ==========================================

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10 px-6">

        <div className="max-w-6xl mx-auto">

          {/* ======================================
              Header
          ====================================== */}

          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">

            <button
              onClick={
                handleBackToDashboard
              }
              className="text-blue-600 font-semibold hover:underline"
            >
              ← Back to Employer Dashboard
            </button>

            {job && (
              <div className="mt-5">

                <h1 className="text-4xl font-bold text-blue-700">
                  {job.title}
                </h1>

                <p className="text-gray-600 text-lg mt-2">
                  {job.company} •{" "}
                  {job.location}
                </p>

                <p className="text-gray-500 mt-2">
                  {applications.length}{" "}
                  applicant
                  {applications.length !==
                  1
                    ? "s"
                    : ""}
                </p>

              </div>
            )}

          </div>


          {/* ======================================
              Loading
          ====================================== */}

          {loading ? (

            <div className="bg-white rounded-2xl shadow-lg p-10 text-center">

              <p className="text-xl text-gray-500">
                Loading applicants...
              </p>

            </div>

          ) : applications.length ===
            0 ? (

            /* ======================================
               No Applicants
            ====================================== */

            <div className="bg-white rounded-2xl shadow-lg p-10 text-center">

              <h2 className="text-2xl font-bold text-gray-600">
                No Applications Yet
              </h2>

              <p className="text-gray-500 mt-2">
                Candidates who apply for this
                job will appear here.
              </p>

            </div>

          ) : (

            /* ======================================
               Applicants
            ====================================== */

            <div className="space-y-6">

              {applications.map(
                (application) => (

                  <div
                    key={
                      application._id
                    }
                    className="bg-white rounded-2xl shadow-lg p-7"
                  >

                    <div className="flex flex-col lg:flex-row justify-between gap-6">

                      {/* ==================================
                          Candidate Information
                      ================================== */}

                      <div className="flex-1">

                        <h2 className="text-2xl font-bold text-blue-600 mb-4">
                          {
                            application.name
                          }
                        </h2>


                        <p className="text-lg mb-2">
                          📧{" "}
                          <strong>
                            Email:
                          </strong>{" "}
                          {
                            application.email
                          }
                        </p>


                        <p className="text-lg mb-2">
                          📱{" "}
                          <strong>
                            Phone:
                          </strong>{" "}
                          {
                            application.phone
                          }
                        </p>


                        <p className="text-lg mb-4">
                          📅{" "}
                          <strong>
                            Applied:
                          </strong>{" "}

                          {application.createdAt
                            ? new Date(
                                application.createdAt
                              ).toLocaleDateString()
                            : "N/A"}
                        </p>


                        {/* ==================================
                            Status
                        ================================== */}

                        <div className="mb-4">

                          <span className="font-semibold">
                            Status:
                          </span>

                          <span
                            className={`ml-2 px-3 py-1 rounded-full text-sm font-semibold ${
                              application.status ===
                              "Shortlisted"
                                ? "bg-green-100 text-green-700"
                                : application.status ===
                                  "Rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {
                              application.status ||
                              "Applied"
                            }
                          </span>

                        </div>

                      </div>


                      {/* ==================================
                          Actions
                      ================================== */}

                      <div className="flex flex-col gap-3 lg:w-52">


                        {/* ==================================
                            Resume
                        ================================== */}

                        {application.resume && (

                          <a
                            href={`http://https://jobboard-server-xpds.onrender.com/uploads/${application.resume}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold"
                          >
                            View Resume
                          </a>

                        )}


                        {/* ==================================
                            Shortlist
                        ================================== */}

                        <button
                          onClick={() =>
                            updateStatus(
                              application._id,
                              "Shortlisted"
                            )
                          }
                          disabled={
                            updatingApplication ===
                              application._id ||
                            application.status ===
                              "Shortlisted"
                          }
                          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-3 rounded-lg font-semibold"
                        >

                          {updatingApplication ===
                          application._id
                            ? "Updating..."
                            : application.status ===
                              "Shortlisted"
                            ? "Shortlisted"
                            : "Shortlist"}

                        </button>


                        {/* ==================================
                            Reject
                        ================================== */}

                        <button
                          onClick={() =>
                            updateStatus(
                              application._id,
                              "Rejected"
                            )
                          }
                          disabled={
                            updatingApplication ===
                              application._id ||
                            application.status ===
                              "Rejected"
                          }
                          className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-3 rounded-lg font-semibold"
                        >

                          {updatingApplication ===
                          application._id
                            ? "Updating..."
                            : application.status ===
                              "Rejected"
                            ? "Rejected"
                            : "Reject"}

                        </button>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </div>
    </>
  );
}

export default Applicants;