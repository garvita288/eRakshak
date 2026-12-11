
const Complaint = require("../models/Complaint");
const OCRRecord = require("../models/OCRRecord");
const mongoose = require("mongoose");
const crypto = require("crypto");

const generateComplaintNo = () => {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `ER${year}${random}`;
};

// CREATE AND SAVE SUBMITTED COMPLAINT
const createComplaint = async (userId, data) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid logged-in user ID.");
  }

  const ocrRecordId = data.identityVerification?.ocrRecordId;

  if (!ocrRecordId || !mongoose.Types.ObjectId.isValid(ocrRecordId)) {
    throw new Error("Valid OCR verification record is required.");
  }

  // Verify that the OCR record belongs to this citizen
  const ocrRecord = await OCRRecord.findOne({
    _id: ocrRecordId,
    userId: new mongoose.Types.ObjectId(userId),
    status: "Completed",
  });

  if (!ocrRecord) {
    throw new Error(
      "OCR record not found, incomplete, or does not belong to this user."
    );
  }

  const complainantName =
    data.complainant?.name ||
    data.complainant?.fullName ||
    data.complainant?.victimName ||
    "Complainant";

  // Preserve evidence storage references returned by the upload API.
  const evidence = Array.isArray(data.evidence)
    ? data.evidence.map((item) => {
        if (!item || typeof item !== "object") {
          throw new Error("Invalid evidence information.");
        }

        return {
          name: String(item.name || "").trim(),
          type: String(item.type || "").trim(),
          size: Number(item.size) || 0,
          filename: String(item.filename || ""),
          storagePath: String(item.storagePath || ""),
        };
      })
    : [];

  const now = new Date();

  const complaint = await Complaint.create({
    complaintNo: generateComplaintNo(),

    userId: new mongoose.Types.ObjectId(userId),

    category: data.category,
    incident: data.incident,
    complainant: data.complainant,

    complainantName: String(complainantName).trim(),

    evidence,

    identityVerification: {
      verified: true,
      ocrRecordId: ocrRecord._id,
    },

    verified: true,
    signed: true,

    status: "Submitted",
    adminRemarks: "",
    submittedAt: now,

    statusHistory: [
      {
        status: "Submitted",
        date: now,
        note: "Complaint submitted by the citizen.",
      },
    ],
  });

  return complaint;
};

// GET ALL COMPLAINTS OF LOGGED-IN CITIZEN
const getUserComplaints = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid logged-in user ID.");
  }

  return Complaint.find({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .select(
      "complaintNo category complainantName status submittedAt adminRemarks statusHistory"
    )
    .sort({ submittedAt: -1 })
    .lean();
};

// GET COMPLETE COMPLAINT DETAILS
// A citizen can only access their own complaint.
const getComplaintById = async (complaintId, userId) => {
  if (
    !mongoose.Types.ObjectId.isValid(complaintId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid complaint or user ID.");
  }

  return Complaint.findOne({
    _id: complaintId,
    userId: new mongoose.Types.ObjectId(userId),
  })
    .populate({
      path: "identityVerification.ocrRecordId",
      select:
        "originalName imagePath language extractedText applicantDetails comparisonResult status createdAt",
    })
    .populate(
      "statusHistory.updatedBy",
      "firstName lastName role"
    );
};

module.exports = {
  createComplaint,
  getUserComplaints,
  getComplaintById,
};
