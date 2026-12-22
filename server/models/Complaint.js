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
});

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = Complaint;