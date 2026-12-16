const express = require("express");

const router = express.Router();

const {
  getComplaints,
  createComplaint,
  getComplaintById,
  updateComplaint,
  deleteComplaint
} = require("../controllers/complaintController");

router.get("/", getComplaints);

router.post("/", createComplaint);

router.get("/:id", getComplaintById);

router.put("/:id", updateComplaint);

router.delete("/:id", deleteComplaint);

module.exports = router;