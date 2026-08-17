import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import AddJob from "./pages/AddJob";
import JobDetails from "./pages/JobDetails";
import ApplyJob from "./pages/ApplyJob";
import CandidateDashboard from "./pages/CandidateDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import Applicants from "./pages/Applicants";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Candidate */}
        <Route path="/home" element={<Home />} />
        <Route path="/job/:id" element={<JobDetails />} />
        <Route path="/apply/:id" element={<ApplyJob />} />
        <Route path="/candidate-dashboard" element={<CandidateDashboard />} />

        {/* Employer */}
        <Route path="/add-job" element={<AddJob />} />
        <Route path="/dashboard" element={<EmployerDashboard />} />

        {/* Employer - Applicants */}
        <Route
          path="/applications/:jobId"
          element={<Applicants />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;