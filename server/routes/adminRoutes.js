const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAllComplaints,
  createDepartment,
  getAllDepartments,
  getActiveDepartments,
  assignDepartmentAuthorities,
  updateDepartment,
  deactivateDepartment,
  activateDepartment,
  getComplaintsByCategory,
  getComplaintsByStatus,
  getComplaintsByPriority,
  getMonthlyComplaintTrends,
  getOverallAnalytics,
} = require("../controllers/adminController");

// Admin Dashboard
router.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware("admin"),
  getAdminDashboard
);

// Get All Users
router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  getAllUsers
);

// Update User Role
router.patch(
  "/users/:id/role",
  authMiddleware,
  roleMiddleware("admin"),
  updateUserRole
);

// Get All Complaints
router.get(
  "/complaints",
  authMiddleware,
  roleMiddleware("admin"),
  getAllComplaints
);

// Create a Department
router.post(
  "/departments",
  authMiddleware,
  roleMiddleware("admin"),
  createDepartment
);

// Get All Departments
router.get(
  "/departments",
  authMiddleware,
  roleMiddleware("admin"),
  getAllDepartments
);

// Get Active Departments (For Citizens)
router.get(
  "/departments/active",
  authMiddleware,
  getActiveDepartments
);

// Assign Authorities to a Department
router.patch(
  "/departments/:id/authorities",
  authMiddleware,
  roleMiddleware("admin"),
  assignDepartmentAuthorities
);

// Update Department Details
router.patch(
  "/departments/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateDepartment
);

// Deactivate a Department
router.patch(
  "/departments/:id/deactivate",
  authMiddleware,
  roleMiddleware("admin"),
  deactivateDepartment
);

// Reactivate a Department
router.patch(
  "/departments/:id/activate",
  authMiddleware,
  roleMiddleware("admin"),
  activateDepartment
);

// Get Complaint Analytics by Category
router.get(
  "/analytics/categories",
  authMiddleware,
  roleMiddleware("admin"),
  getComplaintsByCategory
);

// Complaint Analytics by Status
router.get(
  "/analytics/status",
  authMiddleware,
  roleMiddleware("admin"),
  getComplaintsByStatus
);

// Complaint Analytics by Priority
router.get(
  "/analytics/priority",
  authMiddleware,
  roleMiddleware("admin"),
  getComplaintsByPriority
);

// Monthly Complaint Trends
router.get(
  "/analytics/monthly",
  authMiddleware,
  roleMiddleware("admin"),
  getMonthlyComplaintTrends
);

// Overall Analytics
router.get(
  "/analytics/overview",
  authMiddleware,
  roleMiddleware("admin"),
  getOverallAnalytics
);

module.exports = router;