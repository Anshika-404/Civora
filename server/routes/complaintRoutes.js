const express = require("express");

const router = express.Router();

const {
  getComplaints,
  createComplaint,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  toggleUpvote,
  getNearbyComplaints,
  getDuplicateComplaints,
} = require("../controllers/complaintController");

const authMiddleware = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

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

router.get("/", getComplaints);

router.post(
  "/",
  authMiddleware,
  handleUpload,
  createComplaint
);

router.get("/nearby", getNearbyComplaints);

router.get("/:id/duplicates", getDuplicateComplaints);

router.get("/:id", getComplaintById);

router.put("/:id", authMiddleware, updateComplaint);

router.delete("/:id", authMiddleware, deleteComplaint);

router.post("/:id/upvote", authMiddleware, toggleUpvote);

module.exports = router;