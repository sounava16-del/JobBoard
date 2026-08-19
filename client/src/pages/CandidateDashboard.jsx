import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import axios from "axios";

function CandidateDashboard() {
  const [applications, setApplications] = useState([]);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    skills: "",
    bio: "",
    resume: "",
  });

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [deletingResume, setDeletingResume] = useState(false);

  useEffect(() => {
    fetchApplications();
    fetchProfile();
  }, []);

  // ==========================================
  // Fetch Applications
  // ==========================================
  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get(
        "http://https://jobboard-server-xpds.onrender.com/api/applications/user",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications(response.data);
    } catch (error) {
      console.log(
        "Error fetching applications:",
        error
      );

      if (error.response?.status === 401) {
        alert("Your session has expired. Please login again.");

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/";
      }
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // Fetch Profile
  // ==========================================
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setProfileLoading(false);
        return;
      }

      const response = await axios.get(
        "http://https://jobboard-server-xpds.onrender.com/api/auth/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProfile({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || "",
        location: response.data.location || "",
        skills: response.data.skills || "",
        bio: response.data.bio || "",
        resume: response.data.resume || "",
      });
    } catch (error) {
      console.log(
        "Error fetching profile:",
        error
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // ==========================================
  // Profile Input Change
  // ==========================================
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // Update Profile
  // ==========================================
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert(
          "No authorization token found. Please login again."
        );
        return;
      }

      setSavingProfile(true);

      const response = await axios.put(
        "http://https://jobboard-server-xpds.onrender.com/api/auth/profile",
        {
          name: profile.name,
          phone: profile.phone,
          location: profile.location,
          skills: profile.skills,
          bio: profile.bio,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const storedUser =
        localStorage.getItem("user");

      if (storedUser) {
        const oldUser = JSON.parse(storedUser);

        const updatedUser = {
          ...oldUser,
          ...response.data.user,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      }

      setProfile({
        name: response.data.user.name || "",
        email: response.data.user.email || "",
        phone: response.data.user.phone || "",
        location:
          response.data.user.location || "",
        skills: response.data.user.skills || "",
        bio: response.data.user.bio || "",
        resume: response.data.user.resume || "",
      });

      setEditingProfile(false);

      alert("Profile Updated Successfully!");
    } catch (error) {
      console.log(
        "PROFILE UPDATE ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ==========================================
  // Cancel Profile Edit
  // ==========================================
  const handleCancelProfile = () => {
    setEditingProfile(false);
    fetchProfile();
  };

  // ==========================================
  // Resume File Selection
  // ==========================================
  const handleResumeChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setResumeFile(null);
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
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  // ==========================================
  // Upload Resume
  // ==========================================
  const handleResumeUpload = async () => {
    if (!resumeFile) {
      alert("Please select a resume first.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");
        return;
      }

      setUploadingResume(true);

      const data = new FormData();

      data.append("resume", resumeFile);

      const response = await axios.post(
        "http://https://jobboard-server-xpds.onrender.com/api/auth/resume",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setProfile({
        ...profile,
        resume: response.data.resume,
      });

      setResumeFile(null);

      alert(
        "Resume Uploaded Successfully!"
      );
    } catch (error) {
      console.log(
        "RESUME UPLOAD ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to upload resume."
      );
    } finally {
      setUploadingResume(false);
    }
  };

  // ==========================================
  // Delete Resume
  // ==========================================
  const handleDeleteResume = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove your resume?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again.");
        return;
      }

      setDeletingResume(true);

      await axios.delete(
        "http://https://jobboard-server-xpds.onrender.com/api/auth/resume",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProfile({
        ...profile,
        resume: "",
      });

      alert(
        "Resume Removed Successfully!"
      );
    } catch (error) {
      console.log(
        "DELETE RESUME ERROR:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to remove resume."
      );
    } finally {
      setDeletingResume(false);
    }
  };

  // ==========================================
  // Application Status Style
  // ==========================================
  const getStatusStyle = (status) => {
    if (status === "Shortlisted") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-blue-100 text-blue-700";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10 px-6">

        <div className="max-w-6xl mx-auto">

          {/* ======================================
              Candidate Profile
          ====================================== */}

          <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">

              <div>
                <h1 className="text-4xl font-bold text-blue-700">
                  My Profile
                </h1>

                <p className="text-gray-500 mt-2">
                  Manage your candidate information.
                </p>
              </div>

              {!editingProfile && (
                <button
                  onClick={() =>
                    setEditingProfile(true)
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Edit Profile
                </button>
              )}

            </div>

            {profileLoading ? (

              <div className="text-center py-8">
                <p className="text-gray-500 text-lg">
                  Loading profile...
                </p>
              </div>

            ) : editingProfile ? (

              <form
                onSubmit={handleProfileSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >

                <div>
                  <label className="block font-semibold mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    required
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Email
                  </label>

                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full border border-gray-300 rounded-lg p-3 bg-gray-100 text-gray-500"
                  />

                  <p className="text-sm text-gray-500 mt-1">
                    Email cannot be changed.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Phone
                  </label>

                  <input
                    type="text"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter phone number"
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={profile.location}
                    onChange={handleProfileChange}
                    placeholder="Example: Kolkata"
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />
                </div>

                <div className="md:col-span-2">

                  <label className="block font-semibold mb-2">
                    Skills
                  </label>

                  <input
                    type="text"
                    name="skills"
                    value={profile.skills}
                    onChange={handleProfileChange}
                    placeholder="React, JavaScript, Python, SQL"
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />

                </div>

                <div className="md:col-span-2">

                  <label className="block font-semibold mb-2">
                    About Me
                  </label>

                  <textarea
                    name="bio"
                    value={profile.bio}
                    onChange={handleProfileChange}
                    rows="5"
                    placeholder="Write something about yourself..."
                    className="w-full border border-gray-300 rounded-lg p-3"
                  />

                </div>

                <div className="md:col-span-2 flex gap-4">

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    {savingProfile
                      ? "Saving..."
                      : "Save Profile"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelProfile}
                    className="border border-gray-400 hover:bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>

                </div>

              </form>

            ) : (

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <p className="text-gray-500">
                    Full Name
                  </p>

                  <p className="text-xl font-semibold mt-1">
                    {profile.name || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">
                    Email
                  </p>

                  <p className="text-xl font-semibold mt-1">
                    {profile.email || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">
                    Phone
                  </p>

                  <p className="text-xl font-semibold mt-1">
                    {profile.phone || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">
                    Location
                  </p>

                  <p className="text-xl font-semibold mt-1">
                    {profile.location || "Not provided"}
                  </p>
                </div>

                <div className="md:col-span-2">

                  <p className="text-gray-500">
                    Skills
                  </p>

                  <p className="text-lg font-semibold mt-1">
                    {profile.skills || "Not provided"}
                  </p>

                </div>

                <div className="md:col-span-2">

                  <p className="text-gray-500">
                    About Me
                  </p>

                  <p className="text-gray-700 mt-1">
                    {profile.bio || "Not provided"}
                  </p>

                </div>

              </div>

            )}

            {/* ======================================
                Resume Management
            ====================================== */}

            <div className="border-t mt-8 pt-8">

              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                My Resume
              </h2>

              <p className="text-gray-500 mb-6">
                Upload your resume so you can manage it from your profile.
              </p>

              {profile.resume ? (

                <div className="bg-gray-50 border rounded-xl p-5">

                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

                    <div>

                      <p className="font-semibold text-lg">
                        📄 Resume Uploaded
                      </p>

                      <p className="text-gray-500 text-sm mt-1">
                        {profile.resume}
                      </p>

                    </div>

                    <div className="flex gap-3">

                      <a
                        href={`http://https://jobboard-server-xpds.onrender.com/uploads/${profile.resume}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-semibold"
                      >
                        View Resume
                      </a>

                      <button
                        onClick={handleDeleteResume}
                        disabled={deletingResume}
                        className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-lg font-semibold"
                      >
                        {deletingResume
                          ? "Removing..."
                          : "Remove"}
                      </button>

                    </div>

                  </div>

                </div>

              ) : (

                <div className="bg-gray-50 border rounded-xl p-6">

                  <p className="text-gray-600 mb-4">
                    You haven't uploaded a resume yet.
                  </p>

                  <div className="flex flex-col md:flex-row gap-4">

                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      className="w-full md:w-auto border rounded-lg p-2 bg-white"
                    />

                    <button
                      onClick={handleResumeUpload}
                      disabled={
                        uploadingResume ||
                        !resumeFile
                      }
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold"
                    >
                      {uploadingResume
                        ? "Uploading..."
                        : "Upload Resume"}
                    </button>

                  </div>

                </div>

              )}

              {profile.resume && (
                <div className="mt-5 bg-gray-50 border rounded-xl p-6">

                  <p className="font-semibold mb-3">
                    Replace Resume
                  </p>

                  <div className="flex flex-col md:flex-row gap-4">

                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      className="w-full md:w-auto border rounded-lg p-2 bg-white"
                    />

                    <button
                      onClick={handleResumeUpload}
                      disabled={
                        uploadingResume ||
                        !resumeFile
                      }
                      className="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold"
                    >
                      {uploadingResume
                        ? "Uploading..."
                        : "Replace Resume"}
                    </button>

                  </div>

                </div>
              )}

            </div>

          </div>


          {/* ======================================
              My Applications
          ====================================== */}

          <h1 className="text-4xl font-bold mb-8">
            My Applications
          </h1>

          {loading ? (

            <div className="bg-white rounded-xl shadow-lg p-8 text-center">

              <p className="text-xl text-gray-500">
                Loading applications...
              </p>

            </div>

          ) : applications.length === 0 ? (

            <div className="bg-white rounded-xl shadow-lg p-8 text-center">

              <h2 className="text-2xl font-semibold text-gray-600">
                No Applications Yet
              </h2>

              <p className="text-gray-500 mt-2">
                Apply for a job to see your applications here.
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {applications.map((application) => {

                const job = application.jobId;

                return (
                  <div
                    key={application._id}
                    className="bg-white rounded-2xl shadow-lg p-6"
                  >

                    <h2 className="text-2xl font-bold text-blue-600 mb-4">
                      {job?.title || "Job"}
                    </h2>

                    <p className="mb-2">
                      🏢 <strong>Company:</strong>{" "}
                      {job?.company || "N/A"}
                    </p>

                    <p className="mb-2">
                      📍 <strong>Location:</strong>{" "}
                      {job?.location || "N/A"}
                    </p>

                    <p className="mb-2">
                      💰 <strong>Salary:</strong>{" "}
                      {job?.salary || "N/A"}
                    </p>

                    <p className="mb-4">
                      📅 <strong>Applied On:</strong>{" "}
                      {application.createdAt
                        ? new Date(
                            application.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>

                    <div className="border-t pt-4">

                      <strong>Status:</strong>

                      <span
                        className={`ml-2 inline-block px-3 py-1 rounded-full font-semibold ${getStatusStyle(
                          application.status
                        )}`}
                      >
                        {application.status || "Applied"}
                      </span>

                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </div>

      </div>
    </>
  );
}

export default CandidateDashboard;