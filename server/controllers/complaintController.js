const Complaint = require("../models/Complaint");
const Department = require("../models/Department");
const findPossibleDuplicates = require("../utils/duplicateDetection");


// Create a new complaint
const createComplaint = async (req, res) => {
  try {
    const { title, description, category, longitude, latitude } = req.body;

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

    // Find the active department matching the complaint category
    const department = await Department.findOne({
      category: category.trim(),
      isActive: true,
    });

    // Check if a matching department exists
    if (!department) {
      return res.status(400).json({
        message: "No active department found for this category!",
      });
    }

    const hasLocation = longitude !== undefined || latitude !== undefined;

    if (hasLocation) {
      const lng = Number(longitude);
      const lat = Number(latitude);

      if (
        !Number.isFinite(lng) ||
        !Number.isFinite(lat) ||
        lng < -180 ||
        lng > 180 ||
        lat < -90 ||
        lat > 90
      ) {
        return res.status(400).json({
          message: "Invalid location coordinates!",
        });
      }
    }

    // Get uploaded image URLs from Cloudinary
    const imageUrls = req.files
      ? req.files.map((file) => file.path)
      : [];

    // Create complaint
    const newComplaint = await Complaint.create({
      title,
      description,
      category: category.trim(),
      assignedDepartment: department.name,
      images: imageUrls,
      reportedBy: req.user.id,

      location: hasLocation
        ? {
          type: "Point",
          coordinates: [Number(longitude), Number(latitude)],
        }
        : undefined,
    });

    // Check for possible duplicates
    const duplicates = await findPossibleDuplicates(newComplaint);

    // Mark the new complaint as a duplicate if matches are found
    if (duplicates.length > 0) {
      newComplaint.isDuplicate = true;
      newComplaint.duplicateOf = duplicates[0]._id;

      await newComplaint.save();
    }

    res.status(201).json({
      message: "Complaint created successfully!",
      isDuplicate: duplicates.length > 0,
      possibleDuplicates: duplicates,
      data: newComplaint,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create complaint!",
      error: error.message,
    });
  }
};

// Get duplicate complaints for a specific complaint
const getDuplicateComplaints = async (req, res) => {
  try {
    const { id } = req.params;

    const duplicates = await Complaint.find({
      duplicateOf: id,
      isDuplicate: true,
    }).populate("reportedBy", "name");

    res.status(200).json({
      message: "Duplicate complaints fetched successfully!",
      count: duplicates.length,
      data: duplicates,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to fetch duplicate complaints!",
      error: error.message,
    });
  }
};

// Get all complaints
const getComplaints = async (req, res) => {
  try {
    // Get filters from URL query parameters
    const { category, status, search, page, limit } = req.query;

    // Start with an empty filter
    const filter = {};

    // Apply category filter if provided
    if (category) {
      filter.category = category;
    }

    // Apply status filter if provided
    if (status) {
      filter.status = status;
    }
    // Apply search filter if provided
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Get sorting option from query parameters
    const { sort } = req.query;

    // Default sorting: newest first
    let sortOption = { _id: -1 };

    if (sort === "oldest") {
      sortOption = { _id: 1 };
    }

    if (sort === "mostUpvoted") {
      sortOption = { upvotes: -1, _id: -1 };
    }

    // Convert query parameters into numbers
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);

    const pageSize = Math.min(
      Math.max(parseInt(limit, 10) || 10, 1),
      50
    );

    // Calculate how many documents to skip
    const skip = (pageNumber - 1) * pageSize;

    // Fetch matching complaints
    const complaints = await Complaint.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(pageSize);

    // Count all matching complaints
    const total = await Complaint.countDocuments(filter);

    res.status(200).json({
      message: "Complaints fetched successfully!",
      count: complaints.length,
      total,
      currentPage: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      data: complaints,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaints!",
      error: error.message,
    });
  }
};

// Get complaints reported by the logged-in citizen
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      reportedBy: req.user.id,
    }).sort({ _id: -1 });

    res.status(200).json({
      message: "Your complaints fetched successfully!",
      count: complaints.length,
      data: complaints,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your complaints!",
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

    // Allow only specific fields to be updated
    const { title, description } = req.body;

    const updateData = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty!",
        });
      }

      updateData.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          message: "Description cannot be empty!",
        });
      }

      updateData.description = description.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update!",
      });
    }

    // Update complaint
    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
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

// Toggle upvote for a complaint
const toggleUpvote = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found!",
      });
    }

    const userId = req.user.id;

    const alreadyUpvoted = complaint.upvotedBy.some(
      (id) => id.toString() === userId
    );

    if (alreadyUpvoted) {
      complaint.upvotedBy = complaint.upvotedBy.filter(
        (id) => id.toString() !== userId
      );

      complaint.upvotes -= 1;
    } else {
      complaint.upvotedBy.push(userId);
      complaint.upvotes += 1;
    }

    await complaint.save();

    res.status(200).json({
      message: alreadyUpvoted
        ? "Upvote removed successfully!"
        : "Complaint upvoted successfully!",
      upvotes: complaint.upvotes,
      upvotedBy: complaint.upvotedBy,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to toggle upvote!",
      error: error.message,
    });
  }
};

// Get complaints near a location
const getNearbyComplaints = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 5000 } = req.query;

    const lng = Number(longitude);
    const lat = Number(latitude);
    const distance = Number(maxDistance);

    if (
      longitude === undefined ||
      latitude === undefined ||
      !Number.isFinite(lng) ||
      !Number.isFinite(lat) ||
      !Number.isFinite(distance) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90 ||
      distance <= 0 ||
      distance > 50000
    ) {
      return res.status(400).json({
        message: "Invalid location or distance!",
      });
    }

    const complaints = await Complaint.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: distance,
        },
      },
    });

    res.status(200).json({
      message: "Nearby complaints fetched successfully!",
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch nearby complaints!",
      error: error.message,
    });
  }
};

// Verify complaint resolution by the citizen
const verifyComplaintResolution = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findOne({
      _id: id,
      reportedBy: req.user.id,
    });

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found or you are not the owner!",
      });
    }

    if (complaint.status !== "Resolved") {
      return res.status(400).json({
        message: "Only resolved complaints can be verified!",
      });
    }

    complaint.isVerifiedByCitizen = true;
    complaint.verifiedAt = new Date();
    complaint.status = "Closed";

    await complaint.save();

    // Emit real-time complaint status update
    const io = req.app.get("io");

    io.emit("complaintStatusUpdated", {
      complaintId: complaint._id,
      status: complaint.status,
      message: `Complaint status changed to ${complaint.status}`,
    });

    res.status(200).json({
      message: "Complaint resolution verified successfully!",
      data: complaint,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to verify complaint resolution!",
      error: error.message,
    });
  }
};

// Reopen a complaint by the citizen
const reopenComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { reopenReason } = req.body;

    if (!reopenReason || !reopenReason.trim()) {
      return res.status(400).json({
        message: "Please provide a reason for reopening!",
      });
    }

    const complaint = await Complaint.findOne({
      _id: id,
      reportedBy: req.user.id,
    });

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found or you are not the owner!",
      });
    }

    if (!["Resolved", "Closed"].includes(complaint.status)) {
      return res.status(400).json({
        message: "Only resolved or closed complaints can be reopened!",
      });
    }

    complaint.status = "Reopened";
    complaint.reopenReason = reopenReason.trim();
    complaint.isVerifiedByCitizen = false;
    complaint.verifiedAt = null;

    await complaint.save();

    // Emit real-time complaint status update
    const io = req.app.get("io");

    io.emit("complaintStatusUpdated", {
      complaintId: complaint._id,
      status: complaint.status,
      message: `Complaint status changed to ${complaint.status}`,
    });

    res.status(200).json({
      message: "Complaint reopened successfully!",
      data: complaint,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid complaint ID!",
      });
    }

    res.status(500).json({
      message: "Failed to reopen complaint!",
      error: error.message,
    });
  }
};

module.exports = {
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
};