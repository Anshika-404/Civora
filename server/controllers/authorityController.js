const Complaint = require("../models/Complaint");
const Department = require("../models/Department");

// Get Authority Dashboard
const getAuthorityDashboard = async (req, res) => {
    try {
        // Fetch complaint statistics
        const totalComplaints = await Complaint.countDocuments();

        const reported = await Complaint.countDocuments({
            status: "Reported",
        });

        const underReview = await Complaint.countDocuments({
            status: "Under Review",
        });

        const inProgress = await Complaint.countDocuments({
            status: "In Progress",
        });

        const resolved = await Complaint.countDocuments({
            status: "Resolved",
        });

        res.status(200).json({
            message: "Authority dashboard data fetched successfully!",
            data: {
                totalComplaints,
                reported,
                underReview,
                inProgress,
                resolved,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch authority dashboard data!",
            error: error.message,
        });
    }
};

// Get Authority Complaints
const getAuthorityComplaints = async (req, res) => {
    try {
        const { status, category } = req.query;

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (category) {
            filter.category = category;
        }

        const complaints = await Complaint.find(filter)
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Authority complaints fetched successfully!",
            count: complaints.length,
            data: complaints,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch authority complaints!",
            error: error.message,
        });
    }
};

// Assign Complaint to Department or Authority
const assignComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const { assignedDepartment, assignedTo, priority } = req.body;

        const complaint = await Complaint.findById(id)
            .populate("assignedTo", "name email");

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found!",
            });
        }

        if (assignedDepartment) {
            complaint.assignedDepartment = assignedDepartment;
        }

        if (assignedTo) {
            complaint.assignedTo = assignedTo;
        }

        if (priority) {
            complaint.priority = priority;
        }

        await complaint.save();

        const updatedComplaint = await Complaint.findById(id)
            .populate("assignedTo", "name email")
            .populate("reportedBy", "name email");

        res.status(200).json({
            message: "Complaint assigned successfully!",
            data: updatedComplaint,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to assign complaint!",
            error: error.message,
        });
    }
};

// Get Assigned Complaints for the Logged-in Authority
const getAssignedComplaints = async (req, res) => {
    try {

        // Find active departments linked to the logged-in authority
        const departments = await Department.find({
            isActive: true,
            $or: [
                { head: req.user.id },
                { authorities: req.user.id },
            ],
        }).select("name");

        // Extract department names
        const departmentNames = departments.map(
            (department) => department.name
        );
        const complaints = await Complaint.find({
            $or: [
                { assignedTo: req.user.id },
                { assignedDepartment: { $in: departmentNames } },
            ],
        })
            .populate("reportedBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Assigned complaints fetched successfully!",
            count: complaints.length,
            data: complaints,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch assigned complaints!",
            error: error.message,
        });
    }
};

// Update Complaint Status for the Logged-in Authority
const updateAssignedComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Under Review",
            "Verified",
            "Assigned",
            "In Progress",
            "Resolved",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid complaint status!",
            });
        }

        const complaint = await Complaint.findOne({
            _id: id,
            assignedTo: req.user.id,
        });

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found or not assigned to you!",
            });
        }

        complaint.status = status;

        await complaint.save();

        // Emit real-time complaint status update
        const io = req.app.get("io");

        io.emit("complaintStatusUpdated", {
            complaintId: complaint._id,
            status: complaint.status,
            message: `Complaint status changed to ${complaint.status}`,
        });

        res.status(200).json({
            message: "Complaint status updated successfully!",
            data: complaint,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update complaint status!",
            error: error.message,
        });
    }
};

module.exports = {
    getAuthorityDashboard,
    getAuthorityComplaints,
    assignComplaint,
    getAssignedComplaints,
    updateAssignedComplaintStatus,
};