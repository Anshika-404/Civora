const Comment = require("../models/Comment");
const Complaint = require("../models/Complaint");

// Add a comment
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { id } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty!",
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    const comment = await Comment.create({
      text: text.trim(),
      complaint: id,
      user: req.user.id,
    });

    res.status(201).json({
      message: "Comment added successfully!",
      data: comment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add comment!",
      error: error.message,
    });
  }
};

// Get comments for a complaint
const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    const comments = await Comment.find({ complaint: id })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Comments fetched successfully!",
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch comments!",
      error: error.message,
    });
  }
};

module.exports = {
  addComment,
  getComments,
};