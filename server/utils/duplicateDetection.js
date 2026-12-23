const Complaint = require("../models/Complaint");

// Convert text into a set of lowercase words
const getWords = (text) => {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 2)
  );
};

// Calculate similarity between two pieces of text
const calculateSimilarity = (text1, text2) => {
  const words1 = getWords(text1);
  const words2 = getWords(text2);

  if (words1.size === 0 || words2.size === 0) {
    return 0;
  }

  const commonWords = [...words1].filter((word) =>
    words2.has(word)
  );

  return commonWords.length /
    new Set([...words1, ...words2]).size;
};

const findPossibleDuplicates = async (complaint) => {
  // Skip location matching if coordinates are unavailable
  if (
    !complaint.location ||
    !complaint.location.coordinates ||
    complaint.location.coordinates.length !== 2
  ) {
    return [];
  }

  const nearbyComplaints = await Complaint.find({
    _id: { $ne: complaint._id },
    category: complaint.category,
    isDuplicate: false,
    location: {
      $near: {
        $geometry: complaint.location,
        $maxDistance: 500,
      },
    },
  });

  const newText = `${complaint.title} ${complaint.description}`;

  // Keep complaints with at least 30% word similarity
  return nearbyComplaints.filter((existingComplaint) => {
    const existingText =
      `${existingComplaint.title} ${existingComplaint.description}`;

    return calculateSimilarity(newText, existingText) >= 0.3;
  });
};

module.exports = findPossibleDuplicates;