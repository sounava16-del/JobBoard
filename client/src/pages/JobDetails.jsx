import Navbar from "../components/Navbar";
import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState(null);

  useEffect(() => {
    fetchJob();
  }, []);

  const fetchJob = async () => {
    try {
      const res = await axios.get(
        `http://https://jobboard-server-xpds.onrender.com/api/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  if (!job) {
    return <h2 className="text-center mt-10">Loading...</h2>;
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10">
        <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl p-8">

          <h1 className="text-4xl font-bold text-blue-600 mb-6">
            {job.title}
          </h1>

          <p className="text-xl mb-3">
            🏢 <strong>Company:</strong> {job.company}
          </p>

          <p className="text-xl mb-3">
            📍 <strong>Location:</strong> {job.location}
          </p>

          <p className="text-xl mb-3">
            💰 <strong>Salary:</strong> {job.salary}
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-3">
            Job Description
          </h2>

          <p className="text-gray-700 leading-8">
            {job.description}
          </p>

          <div className="mt-10 flex gap-4">

            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg">
              Apply Now
            </button>

            <Link to="/home">
              <button className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50">
                Back
              </button>
            </Link>

          </div>

        </div>
      </div>
    </>
  );
}

export default JobDetails;