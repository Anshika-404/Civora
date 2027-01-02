const express = require("express");

const router = express.Router();

const {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  toggleUpvote,
  getNearbyComplaints,
  getDuplicateComplaints,
  verifyComplaintResolution,
  reopenComplaint,
} = require("../controllers/complaintController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Middleware to handle file uploads
const handleUpload = (req, res, next) => {
  upload.array("images", 5)(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    next();
  });
};

// Create a new complaint route with file upload handling
router.post(
  "/",
  authMiddleware,
  roleMiddleware("citizen"),
  handleUpload,
  createComplaint
);

// Complaint routes
router.get("/", getComplaints);

// Get complaints submitted by the authenticated citizen
router.get("/my-complaints", authMiddleware, roleMiddleware("citizen"), getMyComplaints);

// Get nearby complaints route
router.get("/nearby", getNearbyComplaints);

// Get duplicate complaints route
router.get("/:id/duplicates", getDuplicateComplaints);

// Get complaint by ID route
router.get("/:id", getComplaintById);

// Update complaint route
router.put("/:id", authMiddleware, updateComplaint);

// Delete complaint route
router.delete("/:id", authMiddleware, deleteComplaint);

// Upvote complaint route
router.post("/:id/upvote", authMiddleware, toggleUpvote);

// Verify complaint resolution route
router.patch(
  "/:id/verify",
  authMiddleware,
  roleMiddleware("citizen"),
  verifyComplaintResolution
);
// Reopen complaint route
router.patch(
  "/:id/reopen",
  authMiddleware,
  roleMiddleware("citizen"),
  reopenComplaint
);


module.exports = router;