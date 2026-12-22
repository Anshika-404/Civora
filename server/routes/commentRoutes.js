const express = require("express");
const router = express.Router();

const {
  addComment,
  getComments,
} = require("../controllers/commentController");

const authMiddleware = require("../middleware/authMiddleware");

// Add a comment (login required)
router.post("/:id", authMiddleware, addComment);

// Get comments (public)
router.get("/:id", getComments);

module.exports = router;