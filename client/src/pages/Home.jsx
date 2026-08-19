import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Home() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        "http://https://jobboard-server-xpds.onrender.com/api/jobs"
      );

      setJobs(res.data);
    } catch (err) {
      console.log("FETCH JOBS ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  // Get unique locations from available jobs
  const locations = [
    "All Locations",
    ...new Set(
      jobs
        .map((job) => job.location)
        .filter((location) => location)
    ),
  ];

  // Search + filter
  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase().trim();

    const matchSearch =
      job.title?.toLowerCase().includes(searchText) ||
      job.company?.toLowerCase().includes(searchText) ||
      job.description?.toLowerCase().includes(searchText);

    const matchLocation =
      location === "All Locations" ||
      job.location === location;

    return matchSearch && matchLocation;
  });

  // Clear search and filters
  const clearFilters = () => {
    setSearch("");
    setLocation("All Locations");
  };

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <div className="bg-sky-500">

        <div className="max-w-7xl mx-auto px-10 py-20 flex flex-col md:flex-row items-center justify-between">

          <div className="text-white md:w-1/2">

            <p className="text-2xl font-semibold mb-3">
              {jobs.length}+ Jobs Listed
            </p>

            <h1 className="text-6xl md:text-7xl font-extrabold mb-6">
              Find Your Dream Job
            </h1>

            <p className="text-xl md:text-2xl mb-8">
              Find the best companies and apply to your dream job.
            </p>

            <button className="bg-green-500 hover:bg-green-600 px-8 py-3 rounded-lg text-xl font-semibold">
              Upload Resume
            </button>

          </div>

          <div className="md:w-1/2 flex justify-center mt-10 md:mt-0">

            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="Hero"
              className="w-80 md:w-[430px]"
            />

          </div>

        </div>

        {/* Jobs Section */}
        <div className="bg-gray-100 rounded-t-[40px] py-12">

          <div className="max-w-7xl mx-auto px-6">

            <h2 className="text-5xl font-bold text-center mb-2">
              Latest Jobs
            </h2>

            <p className="text-center text-gray-500 mb-8">
              Search your dream job by title, company or location.
            </p>

            {/* Search + Filter */}
            <div className="flex flex-col md:flex-row justify-center gap-4 mb-6">

              {/* Search */}
              <input
                type="text"
                placeholder="Search by job title, company or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 w-full md:w-[500px] focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              {/* Location */}
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>

              {/* Clear */}
              <button
                onClick={clearFilters}
                className="bg-gray-700 hover:bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Clear Filters
              </button>

            </div>

            {/* Result Count */}
            {!loading && (
              <p className="text-center text-gray-600 mb-8">
                Showing{" "}
                <strong>{filteredJobs.length}</strong>{" "}
                of{" "}
                <strong>{jobs.length}</strong> jobs
              </p>
            )}

            {/* Loading */}
            {loading ? (

              <div className="text-center py-12">

                <h2 className="text-2xl text-gray-500">
                  Loading jobs...
                </h2>

              </div>

            ) : filteredJobs.length === 0 ? (

              <div className="text-center py-12">

                <h2 className="text-3xl font-bold text-gray-600 mb-4">
                  No Jobs Found
                </h2>

                <p className="text-gray-500 mb-6">
                  Try changing your search or location filter.
                </p>

                <button
                  onClick={clearFilters}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Clear Filters
                </button>

              </div>

            ) : (

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {filteredJobs.map((job) => (

                  <div
                    key={job._id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6 flex flex-col justify-between"
                  >

                    <div>

                      <h2 className="text-3xl font-bold text-blue-600 mb-4">
                        {job.title}
                      </h2>

                      <p className="mb-2">
                        🏢 <strong>Company:</strong>{" "}
                        {job.company}
                      </p>

                      <p className="mb-2">
                        📍 <strong>Location:</strong>{" "}
                        {job.location}
                      </p>

                      <p className="mb-2">
                        💰 <strong>Salary:</strong>{" "}
                        {job.salary}
                      </p>

                      <p className="text-gray-600 mt-4 line-clamp-3">
                        {job.description}
                      </p>

                    </div>

                    <div className="flex gap-3 mt-6">

                      <Link to={`/apply/${job._id}`}>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg">
                          Apply Now
                        </button>
                      </Link>

                      <Link to={`/job/${job._id}`}>
                        <button className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-5 py-2 rounded-lg">
                          View Details
                        </button>
                      </Link>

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

export default Home;