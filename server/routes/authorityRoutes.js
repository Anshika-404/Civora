const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  getAuthorityDashboard,
  getAuthorityComplaints,
  assignComplaint,
  getAssignedComplaints,
  updateAssignedComplaintStatus,
} = require("../controllers/authorityController");

// Authority dashboard route
router.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware("authority", "admin"),
  getAuthorityDashboard
);

// Authority complaints route
router.get(
  "/complaints",
  authMiddleware,
  roleMiddleware("authority", "admin"),
  getAuthorityComplaints
);

// Assign complaint route
router.patch(
  "/complaints/:id/assign",
  authMiddleware,
  roleMiddleware("authority", "admin"),
  assignComplaint
);

// Get assigned complaints for the logged-in authority
router.get(
  "/my-complaints",
  authMiddleware,
  roleMiddleware("authority", "admin"),
  getAssignedComplaints
);

// Update assigned complaint status route
router.patch(
  "/my-complaints/:id/status",
  authMiddleware,
  roleMiddleware("authority"),
  updateAssignedComplaintStatus
);
module.exports = router;