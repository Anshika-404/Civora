import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

import CitizenDashboard from "./pages/Citizen/Dashboard";
import AuthorityDashboard from "./pages/Authority/Dashboard";
import AdminDashboard from "./pages/Admin/Dashboard";
import Analytics from "./pages/Admin/Analytics";
import Users from "./pages/Admin/Users";
import Departments from "./pages/Admin/Departments";

import ProtectedRoute from "./routes/ProtectedRoute";
import ReportComplaint from "./pages/Citizen/ReportComplaint";
import ComplaintDetails from "./pages/Citizen/ComplaintDetails";
import Complaints from "./pages/Admin/Complaints";
import ExploreIssues from "./pages/Citizen/ExploreIssues";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/explore-issues" element={<ExploreIssues />} />

      {/* Citizen routes */}
      <Route element={<ProtectedRoute allowedRoles={["citizen"]} />}>
        <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
        <Route path="/citizen/report" element={<ReportComplaint />} />
        <Route path="/citizen/complaints/:id" element={<ComplaintDetails />} />
      </Route>

      {/* Authority routes */}
      <Route element={<ProtectedRoute allowedRoles={["authority"]} />}>
        <Route
          path="/authority/dashboard"
          element={<AuthorityDashboard />}
        />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/analytics" element={<Analytics />} />
        <Route path="/admin/complaints" element={<Complaints />} />
        <Route path="/admin/users" element={<Users />} />
        <Route path="/admin/departments" element={<Departments />} />
      </Route>
    </Routes>
  );
}

export default App;