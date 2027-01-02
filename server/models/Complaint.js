const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    required: true,
  },

  category: {
    type: String,
    required: true,
  },

  status: {
    type: String,
    enum: [
      "Reported",
      "Under Review",
      "Verified",
      "Assigned",
      "In Progress",
      "Resolved",
      "Closed",
      "Reopened",
    ],
    default: "Reported",
  },

  upvotes: {
    type: Number,
    default: 0,
    min: [0, "Upvotes cannot be negative!"],
    validate: {
      validator: Number.isInteger,
      message: "Upvotes must be a whole number!",
    },
  },

  upvotedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],

  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  images: {
    type: [String],
    default: [],
  },

  location: {
    type: new mongoose.Schema(
      {
        type: {
          type: String,
          enum: ["Point"],
          required: true,
        },
        coordinates: {
          type: [Number],
          required: true,
        },
      },
      { _id: false }
    ),
    default: undefined,
  },

  isDuplicate: {
    type: Boolean,
    default: false,
  },

  duplicateOf: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Complaint",
    default: null,
  },

  assignedDepartment: {
    type: String,
    trim: true,
    default: null,
  },

  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },

  priority: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    default: "Medium",
  },

  isVerifiedByCitizen: {
    type: Boolean,
    default: false,
  },

  verifiedAt: {
    type: Date,
    default: null,
  },

  reopenReason: {
    type: String,
    default: null,
  },

},
  { timestamps: true }
);

complaintSchema.index({ location: "2dsphere" });

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = Complaint;