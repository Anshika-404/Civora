const Complaint = require("../models/Complaint");

const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    // Basic validation
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and category are required!",
      });
    }

    // Get uploaded image URLs from Cloudinary
    const imageUrls = req.files
      ? req.files.map((file) => file.path)
      : [];

    // Create complaint
    const newComplaint = await Complaint.create({
      title,
      description,
      category,
      images: imageUrls,
      reportedBy: req.user.id,
    });

    res.status(201).json({
      message: "Complaint created successfully!",
      data: newComplaint,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create complaint!",
      error: error.message,
    });
  }
};

// Get all complaints
const getComplaints = async (req, res) => {

  try {
    const complaints = await Complaint.find();

    res.status(200).json({
      message: "Complaints fetched successfully!",
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaints",
      error: error.message,
    });
  }
};

// Get a single complaint
const getComplaintById = async (req, res) => {
  try {
    const complaintId = req.params.id;

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    res.status(200).json({
      message: "Complaint fetched successfully!",
      data: complaint,
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to fetch complaint",
      error: error.message,
    });
  }
};

// Update a complaint
const updateComplaint = async (req, res) => {
  try {
    // Find the complaint
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    // Check complaint ownership
    if (complaint.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to update this complaint!",
      });
    }

    // Update complaint
    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    res.status(200).json({
      message: "Complaint updated successfully!",
      data: updatedComplaint,
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to update complaint!",
      error: error.message,
    });
  }
};


// Delete a complaint
const deleteComplaint = async (req, res) => {
  try {
    // Find the complaint
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    // Check complaint ownership
    if (complaint.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to delete this complaint!",
      });
    }

    // Delete complaint
    await Complaint.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Complaint deleted successfully!",
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to delete complaint!",
      error: error.message,
    });
  }
};
module.exports = {
  getComplaints,
  createComplaint,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
};