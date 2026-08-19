import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applicationCounts, setApplicationCounts] = useState({});
  const [loading, setLoading] = useState(true);

  const [editingJob, setEditingJob] = useState(null);

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    description: "",
  });

  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : null;

  // ==========================================
  // Fetch Employer Jobs
  // ==========================================

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");

        navigate("/");
        return;
      }

      // ==========================================
      // Get Employer's Jobs
      // ==========================================

      const res = await axios.get(
        "http://https://jobboard-server-xpds.onrender.com/api/jobs/employer",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const employerJobs = res.data;

      setJobs(employerJobs);

      // ==========================================
      // Get Application Count For Each Job
      // ==========================================

      const counts = {};

      for (const job of employerJobs) {
        try {
          const applicationRes =
            await axios.get(
              `http://https://jobboard-server-xpds.onrender.com/api/applications/job/${job._id}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

          counts[job._id] =
            applicationRes.data.length;

        } catch (error) {
          console.log(
            `Could not get applications for ${job.title}:`,
            error.response?.data ||
              error.message
          );

          counts[job._id] = 0;
        }
      }

      setApplicationCounts(counts);

    } catch (error) {
      console.log(
        "Error fetching employer jobs:",
        error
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
      } else {
        alert(
          error.response?.data?.message ||
            "Failed to load your jobs."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // Total Applications
  // ==========================================

  const totalApplications =
    Object.values(
      applicationCounts
    ).reduce(
      (total, count) =>
        total + count,
      0
    );


  // ==========================================
  // Edit Job
  // ==========================================

  const handleEdit = (job) => {
    setEditingJob(job);

    setForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      salary: job.salary || "",
      description:
        job.description || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  // ==========================================
  // Form Change
  // ==========================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };


  // ==========================================
  // Update Job
  // ==========================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingJob) {
      return;
    }

    try {
      const token =
        localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");
        navigate("/");
        return;
      }

      await axios.put(
        `http://https://jobboard-server-xpds.onrender.com/api/jobs/${editingJob._id}`,
        {
          title: form.title,
          company: form.company,
          location: form.location,
          salary: form.salary,
          description:
            form.description,
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      alert(
        "Job Updated Successfully"
      );

      setEditingJob(null);

      setForm({
        title: "",
        company: "",
        location: "",
        salary: "",
        description: "",
      });

      await fetchMyJobs();

    } catch (error) {
      console.log(
        "UPDATE JOB ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to update job"
      );
    }
  };


  // ==========================================
  // Delete Job
  // ==========================================

  const handleDelete = async (
    jobId
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this job?"
      );

    if (!confirmDelete) {
      return;
    }

    try {
      const token =
        localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");
        navigate("/");
        return;
      }

      await axios.delete(
        `http://https://jobboard-server-xpds.onrender.com/api/jobs/${jobId}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      alert(
        "Job Deleted Successfully"
      );

      await fetchMyJobs();

    } catch (error) {
      console.log(
        "DELETE JOB ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete job"
      );
    }
  };


  // ==========================================
  // Cancel Edit
  // ==========================================

  const handleCancelEdit = () => {
    setEditingJob(null);

    setForm({
      title: "",
      company: "",
      location: "",
      salary: "",
      description: "",
    });
  };


  // ==========================================
  // Render
  // ==========================================

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10 px-6">

        <div className="max-w-7xl mx-auto">

          {/* ======================================
              Header
          ====================================== */}

          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">

              <div>

                <h1 className="text-4xl font-bold text-blue-700">
                  Employer Dashboard
                </h1>

                <p className="text-gray-600 mt-2 text-lg">
                  Welcome,{" "}
                  {user?.name ||
                    "Employer"}
                </p>

              </div>

              <Link to="/add-job">

                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition">

                  + Post New Job

                </button>

              </Link>

            </div>

          </div>


          {/* ======================================
              Statistics
          ====================================== */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

            <div className="bg-white rounded-2xl shadow-lg p-6">

              <p className="text-gray-500 text-lg">
                Total Jobs Posted
              </p>

              <h2 className="text-4xl font-bold text-blue-600 mt-2">
                {jobs.length}
              </h2>

            </div>


            <div className="bg-white rounded-2xl shadow-lg p-6">

              <p className="text-gray-500 text-lg">
                Active Job Posts
              </p>

              <h2 className="text-4xl font-bold text-green-600 mt-2">
                {jobs.length}
              </h2>

            </div>


            <div className="bg-white rounded-2xl shadow-lg p-6">

              <p className="text-gray-500 text-lg">
                Total Applications
              </p>

              <h2 className="text-4xl font-bold text-purple-600 mt-2">
                {totalApplications}
              </h2>

            </div>

          </div>


          {/* ======================================
              Edit Job
          ====================================== */}

          {editingJob && (

            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">

              <h2 className="text-3xl font-bold text-blue-700 mb-6">
                Edit Job
              </h2>

              <form
                onSubmit={handleUpdate}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >

                <div>

                  <label className="block font-semibold mb-2">
                    Job Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg p-3"
                  />

                </div>


                <div>

                  <label className="block font-semibold mb-2">
                    Company
                  </label>

                  <input
                    type="text"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg p-3"
                  />

                </div>


                <div>

                  <label className="block font-semibold mb-2">
                    Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg p-3"
                  />

                </div>


                <div>

                  <label className="block font-semibold mb-2">
                    Salary
                  </label>

                  <input
                    type="text"
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg p-3"
                  />

                </div>


                <div className="md:col-span-2">

                  <label className="block font-semibold mb-2">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    rows="5"
                    className="w-full border rounded-lg p-3"
                  />

                </div>


                <div className="md:col-span-2 flex gap-4">

                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={
                      handleCancelEdit
                    }
                    className="border border-gray-400 text-gray-700 hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>

          )}


          {/* ======================================
              Jobs
          ====================================== */}

          <div className="bg-white rounded-2xl shadow-lg p-8">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-3xl font-bold">
                My Job Listings
              </h2>

              <Link
                to="/add-job"
                className="text-blue-600 font-semibold hover:underline"
              >
                Post Another Job
              </Link>

            </div>


            {/* ======================================
                Loading
            ====================================== */}

            {loading ? (

              <div className="text-center py-10">

                <p className="text-xl text-gray-500">
                  Loading your jobs...
                </p>

              </div>

            ) : jobs.length === 0 ? (

              /* ======================================
                 No Jobs
              ====================================== */

              <div className="text-center py-12">

                <h3 className="text-2xl font-semibold text-gray-600 mb-3">
                  You haven't posted any jobs yet.
                </h3>

                <p className="text-gray-500 mb-6">
                  Start hiring by posting your first job.
                </p>

                <Link to="/add-job">

                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold">
                    Post Your First Job
                  </button>

                </Link>

              </div>

            ) : (

              /* ======================================
                 Job List
              ====================================== */

              <div className="space-y-5">

                {jobs.map((job) => (

                  <div
                    key={job._id}
                    className="border rounded-xl p-6 hover:shadow-md transition"
                  >

                    <div className="flex flex-col md:flex-row justify-between gap-5">


                      {/* ==================================
                          Job Details
                      ================================== */}

                      <div className="flex-1">

                        <h3 className="text-2xl font-bold text-blue-600 mb-3">
                          {job.title}
                        </h3>

                        <p className="text-lg mb-1">

                          🏢{" "}
                          <strong>
                            Company:
                          </strong>{" "}

                          {job.company}

                        </p>


                        <p className="text-lg mb-1">

                          📍{" "}
                          <strong>
                            Location:
                          </strong>{" "}

                          {job.location}

                        </p>


                        <p className="text-lg mb-1">

                          💰{" "}
                          <strong>
                            Salary:
                          </strong>{" "}

                          {job.salary}

                        </p>


                        <p className="text-gray-600 mt-3">
                          {job.description}
                        </p>


                        {/* ==================================
                            Application Count
                        ================================== */}

                        <div className="mt-5">

                          <span className="inline-block bg-purple-100 text-purple-700 px-4 py-2 rounded-lg font-semibold">

                            👥{" "}

                            {applicationCounts[
                              job._id
                            ] || 0}{" "}

                            {applicationCounts[
                              job._id
                            ] === 1
                              ? "Application"
                              : "Applications"}

                          </span>

                        </div>

                      </div>


                      {/* ==================================
                          Buttons
                      ================================== */}

                      <div className="flex flex-col gap-3 md:min-w-[170px]">


                        {/* View Job */}

                        <Link
                          to={`/job/${job._id}`}
                        >

                          <button className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-semibold">

                            View Job

                          </button>

                        </Link>


                        {/* View Applicants */}

                        <Link
                          to={`/applications/${job._id}`}
                        >

                          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold">

                            View Applicants

                          </button>

                        </Link>


                        {/* Edit */}

                        <button
                          onClick={() =>
                            handleEdit(job)
                          }
                          className="w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-semibold"
                        >

                          Edit

                        </button>


                        {/* Delete */}

                        <button
                          onClick={() =>
                            handleDelete(
                              job._id
                            )
                          }
                          className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
                        >

                          Delete

                        </button>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>

      </div>
    </>
  );
}

export default EmployerDashboard;