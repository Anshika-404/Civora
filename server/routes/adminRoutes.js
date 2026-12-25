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
  assignDepartmentAuthorities,
  updateDepartment,
  deactivateDepartment,
  activateDepartment,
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

module.exports = router;