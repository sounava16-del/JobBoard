import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

function AddJob() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [description, setDescription] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first.");
        navigate("/");
        return;
      }

      await api.post("/jobs", {
        title,
        company,
        location,
        salary,
        description,
      });

      alert("Job Added Successfully!");

      navigate("/dashboard");
    } catch (error) {
      console.log("ADD JOB ERROR:", error);
      console.log("SERVER RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
          "Failed to Add Job"
      );
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10 px-6">

        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">

          <h1 className="text-4xl font-bold text-center text-blue-600 mb-8">
            Add New Job
          </h1>

          <form onSubmit={handleSubmit}>

            {/* Job Title */}
            <label className="block font-semibold mb-2">
              Job Title
            </label>

            <input
              type="text"
              placeholder="Enter job title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Company */}
            <label className="block font-semibold mb-2">
              Company
            </label>

            <input
              type="text"
              placeholder="Enter company name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Location */}
            <label className="block font-semibold mb-2">
              Location
            </label>

            <input
              type="text"
              placeholder="Enter job location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Salary */}
            <label className="block font-semibold mb-2">
              Salary
            </label>

            <input
              type="text"
              placeholder="Example: 8 LPA"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Description */}
            <label className="block font-semibold mb-2">
              Job Description
            </label>

            <textarea
              placeholder="Enter job description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="6"
              className="w-full border border-gray-300 rounded-lg p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition"
            >
              Add Job
            </button>

          </form>

        </div>

      </div>
    </>
  );
}

export default AddJob;