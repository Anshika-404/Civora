const mongoose = require("mongoose");

const User = require("../models/User");
const Complaint = require("../models/Complaint");
const Department = require("../models/Department");

// Get Admin Dashboard Statistics
const getAdminDashboard = async (req, res) => {
  try {
    // Count users by role
    const totalUsers = await User.countDocuments();
    const totalCitizens = await User.countDocuments({ role: "citizen" });
    const totalAuthorities = await User.countDocuments({ role: "authority" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    // Count complaints
    const totalComplaints = await Complaint.countDocuments();

    const reportedComplaints = await Complaint.countDocuments({
      status: "Reported",
    });

    const inProgressComplaints = await Complaint.countDocuments({
      status: "In Progress",
    });

    const resolvedComplaints = await Complaint.countDocuments({
      status: "Resolved",
    });

    const closedComplaints = await Complaint.countDocuments({
      status: "Closed",
    });

    res.status(200).json({
      message: "Admin dashboard data fetched successfully!",
      data: {
        users: {
          total: totalUsers,
          citizens: totalCitizens,
          authorities: totalAuthorities,
          admins: totalAdmins,
        },
        complaints: {
          total: totalComplaints,
          reported: reportedComplaints,
          inProgress: inProgressComplaints,
          resolved: resolvedComplaints,
          closed: closedComplaints,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin dashboard data!",
      error: error.message,
    });
  }
};

// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "All users fetched successfully!",
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users!",
      error: error.message,
    });
  }
};

// Update User Role
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["citizen", "authority", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role! Allowed roles: citizen, authority, admin.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    // Prevent admins from changing their own role
    if (user._id.toString() === req.user.id) {
      return res.status(403).json({
        message: "You cannot change your own role!",
      });
    }

    // Prevent removal of the last admin
    if (user.role === "admin" && role !== "admin") {
      const adminCount = await User.countDocuments({ role: "admin" });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Cannot remove the last admin!",
        });
      }
    }

    user.role = role;

    await user.save();

    res.status(200).json({
      message: "User role updated successfully!",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update user role!",
      error: error.message,
    });
  }
};

// Get All Complaints (Admin)
const getAllComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;

    // Build filters dynamically
    const filters = {};

    if (status) {
      filters.status = status;
    }

    if (category) {
      filters.category = category;
    }

    const complaints = await Complaint.find(filters)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "All complaints fetched successfully!",
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaints!",
      error: error.message,
    });
  }
};

// Create a Department
const createDepartment = async (req, res) => {
  try {
    const { name, category, description } = req.body;

    // Validate department name
    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Department name is required!",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      category: category?.trim() || "",
      description: description || "",
    });

    res.status(201).json({
      message: "Department created successfully!",
      data: department,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This department already exists!",
      });
    }

    res.status(500).json({
      message: "Failed to create department!",
      error: error.message,
    });
  }
};

// Get All Departments
const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("head", "name email")
      .populate("authorities", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "All departments fetched successfully!",
      count: departments.length,
      data: departments,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch departments!",
      error: error.message,
    });
  }
};

// Get Active Departments (For Citizens)
const getActiveDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      isActive: true,
    })
      .select("name category")
      .sort({ name: 1 });

    res.status(200).json({
      message: "Active departments fetched successfully!",
      count: departments.length,
      data: departments,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch active departments!",
      error: error.message,
    });
  }
};

// Assign Authorities to a Department
const assignDepartmentAuthorities = async (req, res) => {
  try {
    const { id } = req.params;
    const { head, authorities } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid department ID!",
      });
    }

    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found!",
      });
    }

    if (authorities !== undefined && !Array.isArray(authorities)) {
      return res.status(400).json({
        message: "Authorities must be an array!",
      });
    }

    const authorityIds = [...(authorities || [])];

    if (head) {
      authorityIds.push(head);
    }

    const uniqueIds = [...new Set(authorityIds)];

    const invalidIds = uniqueIds.some(
      (authorityId) => !mongoose.Types.ObjectId.isValid(authorityId)
    );

    if (invalidIds) {
      return res.status(400).json({
        message: "One or more authority IDs are invalid!",
      });
    }

    const validAuthorities = await User.find({
      _id: { $in: uniqueIds },
      role: "authority",
    });

    if (validAuthorities.length !== uniqueIds.length) {
      return res.status(400).json({
        message: "One or more users are invalid or are not authorities!",
      });
    }

    department.authorities = authorities || [];
    department.head = head || null;

    await department.save();

    const updatedDepartment = await Department.findById(id)
      .populate("head", "name email")
      .populate("authorities", "name email");

    res.status(200).json({
      message: "Department authorities assigned successfully!",
      data: updatedDepartment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to assign department authorities!",
      error: error.message,
    });
  }
};

// Update Department Details
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid department ID!",
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        message: "Department name cannot be empty!",
      });
    }

    if (category !== undefined && !category.trim()) {
      return res.status(400).json({
        message: "Department category cannot be empty!",
      });
    }

    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found!",
      });
    }

    if (name !== undefined) {
      department.name = name.trim();
    }

    if (category !== undefined) {
      department.category = category.trim();
    }

    if (description !== undefined) {
      department.description = description.trim();
    }

    await department.save();

    res.status(200).json({
      message: "Department updated successfully!",
      data: department,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This department name already exists!",
      });
    }

    res.status(500).json({
      message: "Failed to update department!",
      error: error.message,
    });
  }
};

// Deactivate a Department
const deactivateDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found!",
      });
    }

    if (!department.isActive) {
      return res.status(400).json({
        message: "Department is already inactive!",
      });
    }

    department.isActive = false;

    await department.save();

    res.status(200).json({
      message: "Department deactivated successfully!",
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to deactivate department!",
      error: error.message,
    });
  }
};

// Reactivate a Department
const activateDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found!",
      });
    }

    if (department.isActive) {
      return res.status(400).json({
        message: "Department is already active!",
      });
    }

    department.isActive = true;

    await department.save();

    res.status(200).json({
      message: "Department activated successfully!",
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to activate department!",
      error: error.message,
    });
  }
};

// Get Complaint Analytics by Category
const getComplaintsByCategory = async (req, res) => {
  try {
    const analytics = await Complaint.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    res.status(200).json({
      message: "Category analytics fetched successfully!",
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch category analytics!",
      error: error.message,
    });
  }
};

// Get Complaint Analytics by Status
const getComplaintsByStatus = async (req, res) => {
  try {
    const analytics = await Complaint.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    res.status(200).json({
      message: "Status analytics fetched successfully!",
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch status analytics!",
      error: error.message,
    });
  }
};

// Get Complaint Analytics by Priority
const getComplaintsByPriority = async (req, res) => {
  try {
    const analytics = await Complaint.aggregate([
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    res.status(200).json({
      message: "Priority analytics fetched successfully!",
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch priority analytics!",
      error: error.message,
    });
  }
};

// Get Monthly Complaint Trends
const getMonthlyComplaintTrends = async (req, res) => {
  try {
    const analytics = await Complaint.aggregate([

      {
        $match: {
          createdAt: { $type: "date" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    res.status(200).json({
      message: "Monthly complaint trends fetched successfully!",
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch monthly complaint trends!",
      error: error.message,
    });
  }
};

// Get Overall Complaint Analytics
const getOverallAnalytics = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();

    const reported = await Complaint.countDocuments({
      status: "Reported",
    });

    const resolved = await Complaint.countDocuments({
      status: "Resolved",
    });

    const closed = await Complaint.countDocuments({
      status: "Closed",
    });

    const reopened = await Complaint.countDocuments({
      status: "Reopened",
    });

    const resolutionRate =
      totalComplaints > 0
        ? Number(
          (((resolved + closed) / totalComplaints) * 100).toFixed(2)
        )
        : 0;

    res.status(200).json({
      message: "Overall analytics fetched successfully!",
      data: {
        totalComplaints,
        reported,
        resolved,
        closed,
        reopened,
        resolutionRate: `${resolutionRate}%`,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch overall analytics!",
      error: error.message,
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAllComplaints,
  createDepartment,
  getAllDepartments,
  getActiveDepartments,
  assignDepartmentAuthorities,
  updateDepartment,
  deactivateDepartment,
  activateDepartment,
  getComplaintsByCategory,
  getComplaintsByStatus,
  getComplaintsByPriority,
  getMonthlyComplaintTrends,
  getOverallAnalytics,
};