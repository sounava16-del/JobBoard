import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  return (
    <nav className="bg-blue-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4">

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">

          {/* Logo */}
          <Link
            to="/home"
            className="text-2xl font-bold hover:text-yellow-300 transition"
          >
            Job Board
          </Link>

          {/* Navigation */}
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-7">

            {/* Home */}
            <Link
              to="/home"
              className="hover:text-yellow-300 transition font-medium"
            >
              Home
            </Link>

            {/* Add Job */}
            <Link
              to="/add-job"
              className="hover:text-yellow-300 transition font-medium"
            >
              Add Job
            </Link>

            {/* Candidate Dashboard */}
            <Link
              to="/candidate-dashboard"
              className="hover:text-yellow-300 transition font-medium"
            >
              My Applications
            </Link>

            {/* Employer Dashboard */}
            <Link
              to="/dashboard"
              className="hover:text-yellow-300 transition font-medium"
            >
              Employer Dashboard
            </Link>

            {/* Logout */}
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-semibold transition"
            >
              Logout
            </button>

          </div>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;