
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");

const getUserId = (req) =>
  req.user?.userId || req.user?.id || req.user?._id;

// Escape special characters before using complaint number in regex.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// TRACK COMPLAINT USING COMPLAINT NUMBER
exports.trackComplaint = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const complaintNo = String(req.params.complaintNo || "")
      .trim()
      .toUpperCase();

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Please login to track your complaint.",
      });
    }

    if (!complaintNo) {
      return res.status(400).json({
        success: false,
        message: "Please enter your complaint number.",
      });
    }

    // Only search complaints submitted by this logged-in user.
    const complaint = await Complaint.findOne({
      userId,
      complaintNo: {
        $regex: `^${escapeRegex(complaintNo)}$`,
        $options: "i",
      },
    })
      .populate("userId", "firstName lastName email mobile")
      .populate(
        "statusHistory.updatedBy",
        "firstName lastName role"
      )
      .select(
        [
          "complaintNo",
          "userId",
          "category",
          "incident",
          "complainant",
          "complainantName",
          "status",
          "submittedAt",
          "adminRemarks",
          "statusHistory",
        ].join(" ")
      )
      .lean();

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message:
          "No matching complaint found in your account. Please check your complaint number.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Complaint details fetched successfully.",
      complaint,
    });
  } catch (error) {
    console.error("Track complaint error:", error);
    next(error);
  }
};
