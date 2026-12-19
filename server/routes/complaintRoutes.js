const express = require("express");

const router = express.Router();

const {
  getComplaints,
  createComplaint,
  getComplaintById,
  updateComplaint,
  deleteComplaint
} = require("../controllers/complaintController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", getComplaints);

router.post("/", authMiddleware, createComplaint);

router.get("/:id", getComplaintById);

router.put("/:id", authMiddleware, updateComplaint);

router.delete("/:id", authMiddleware, deleteComplaint);

module.exports = router;