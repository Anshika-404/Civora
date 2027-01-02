const Complaint = require("../models/Complaint");
const User = require("../models/User");
const Department = require("../models/Department");

// Get Authority Dashboard
const getAuthorityDashboard = async (req, res) => {
    try {
        let filter = {};

        // Restrict authority to its own departments
        if (req.user.role === "authority") {
            const departments = await Department.find({
                isActive: true,
                $or: [
                    { head: req.user.id },
                    { authorities: req.user.id },
                ],
            }).select("name");

            const departmentNames = departments.map(
                (department) => department.name
            );

            filter = {
                $or: [
                    { assignedTo: req.user.id },
                    { assignedDepartment: { $in: departmentNames } },
                ],
            };
        }

        // Fetch complaint statistics
        const totalComplaints = await Complaint.countDocuments(filter);

        const reported = await Complaint.countDocuments({
            ...filter,
            status: "Reported",
        });

        const underReview = await Complaint.countDocuments({
            ...filter,
            status: "Under Review",
        });

        const inProgress = await Complaint.countDocuments({
            ...filter,
            status: "In Progress",
        });

        const resolved = await Complaint.countDocuments({
            ...filter,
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

        // Authorities can only access their own department's complaints
        if (req.user.role === "authority") {

            const departments = await Department.find({
                isActive: true,
                $or: [
                    { head: req.user.id },
                    { authorities: req.user.id },
                ],
            }).select("name");

            const departmentNames = departments.map(
                (department) => department.name
            );

            filter.$or = [
                { assignedTo: req.user.id },
                { assignedDepartment: { $in: departmentNames } },
            ];
        }

        // Admin can access all complaints
        const complaints = await Complaint.find(filter)
            .populate("reportedBy", "name email")
            .populate("assignedTo", "name email")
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

        // Find complaint
        const complaint = await Complaint.findById(id);

        let department = null;

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found!",
            });
        }

        // Restrict authorities to their own departments
        if (req.user.role === "authority") {
            const departments = await Department.find({
                isActive: true,
                $or: [
                    { head: req.user.id },
                    { authorities: req.user.id },
                ],
            }).select("name");

            const departmentNames = departments.map(
                (department) => department.name
            );

            const complaintBelongsToAuthority =
                !complaint.assignedDepartment ||
                departmentNames.includes(complaint.assignedDepartment);

            const targetDepartmentAllowed =
                !assignedDepartment ||
                departmentNames.includes(assignedDepartment);

            if (!complaintBelongsToAuthority || !targetDepartmentAllowed) {
                return res.status(403).json({
                    message: "You can only assign complaints within your department!",
                });
            }
        }

        // Validate department
        if (assignedDepartment) {
            department = await Department.findOne({
                name: assignedDepartment,
                isActive: true,
            });

            if (!department) {
                return res.status(400).json({
                    message: "Invalid or inactive department!",
                });
            }

            const departmentChanged =
                complaint.assignedDepartment !== department.name;

            complaint.assignedDepartment = department.name;

            if (departmentChanged) {
                complaint.assignedTo = null;
            }

            // Clear previous authority if department changes
            if (
                complaint.assignedTo &&
                complaint.assignedDepartment !== department.name
            ) {
                complaint.assignedTo = null;
            }
        }

        // Validate assigned authority
        if (assignedTo) {
            const authority = await User.findOne({
                _id: assignedTo,
                role: "authority",
            });

            if (!authority) {
                return res.status(400).json({
                    message: "Invalid authority user!",
                });
            }

            // Use the selected department or complaint's existing department
            if (!department && complaint.assignedDepartment) {
                department = await Department.findOne({
                    name: complaint.assignedDepartment,
                    isActive: true,
                });
            }

            if (!department) {
                return res.status(400).json({
                    message: "Assign a department before assigning an authority!",
                });
            }

            // Check whether authority belongs to the department
            const isDepartmentMember =
                department.head?.toString() === authority._id.toString() ||
                department.authorities.some(
                    (userId) => userId.toString() === authority._id.toString()
                );

            if (!isDepartmentMember) {
                return res.status(400).json({
                    message: "This authority does not belong to the selected department!",
                });
            }

            complaint.assignedTo = authority._id;
        }

        // Validate priority
        if (priority) {
            const allowedPriorities = ["Low", "Medium", "High", "Critical"];

            if (!allowedPriorities.includes(priority)) {
                return res.status(400).json({
                    message: "Invalid complaint priority!",
                });
            }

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

        const departments = await Department.find({
            isActive: true,
            $or: [
                { head: req.user.id },
                { authorities: req.user.id },
            ],
        }).select("name");

        const departmentNames = departments.map(
            (department) => department.name
        );

        const complaint = await Complaint.findOne({
            _id: id,
            $or: [
                { assignedTo: req.user.id },
                { assignedDepartment: { $in: departmentNames } },
            ],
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