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
    default: "Reported",
  },

  upvotes: {
    type: Number,
    default: 0,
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
  type: {
    type: String,
    enum: ["Point"],
    default: "Point",
  },
  coordinates: {
    type: [Number],
    default: undefined,
  },
},

});

complaintSchema.index({ location: "2dsphere" });

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = Complaint;