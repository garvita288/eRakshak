
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const {
  createComplaint,
  getUserComplaints,
  getComplaintById,
} = require("../services/complaintService");

const getLoggedInUserId = (req) =>
  req.user?.userId || req.user?.id || req.user?._id;

const removeUploadedFiles = (files = []) => {
  files.forEach((file) => {
    if (file?.path) {
      fs.promises.unlink(file.path).catch(() => {});
    }
  });
};

// Supports both JSON requests and multipart form requests.
const parseRequestObject = (value, fieldName) => {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      throw new Error(`Invalid ${fieldName} data.`);
    }
  }

  return value;
};

// SUBMIT FINAL COMPLAINT
const submitComplaint = async (req, res) => {
  const uploadedFiles = req.files || [];

  try {
    const userId = getLoggedInUserId(req);

    if (!userId) {
      removeUploadedFiles(uploadedFiles);
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    const category = parseRequestObject(req.body.category, "category");
    const incident = parseRequestObject(req.body.incident, "incident");
    const complainant = parseRequestObject(
      req.body.complainant,
      "complainant"
    );
    const identityVerification = parseRequestObject(
      req.body.identityVerification,
      "identity verification"
    );

    const verified =
      req.body.verified === true || req.body.verified === "true";
    const signed =
      req.body.signed === true || req.body.signed === "true";

    if (!category?.category || !category?.subcategory) {
      throw new Error("Please select a complaint category and type.");
    }

    if (
      category.subcategoryKey === "other" &&
      !category.otherSubcategory?.trim()
    ) {
      throw new Error("Please describe your complaint.");
    }

    const requiredIncidentFields = [
      "date",
      "time",
      "state",
      "district",
      "area",
      "pincode",
      "address",
      "description",
    ];

    if (
      !incident ||
      requiredIncidentFields.some(
        (field) => !String(incident[field] || "").trim()
      )
    ) {
      throw new Error("Please complete all incident details.");
    }

    if (!/^\d{6}$/.test(String(incident.pincode))) {
      throw new Error("Please provide a valid 6-digit PIN code.");
    }

    if (
      !complainant?.name?.trim() ||
      !complainant?.mobile?.trim() ||
      !complainant?.address?.trim()
    ) {
      throw new Error("Please complete complainant details.");
    }

    if (!/^\d{10}$/.test(String(complainant.mobile))) {
      throw new Error("Please provide a valid 10-digit mobile number.");
    }

    if (complainant.onBehalf && !complainant.victimName?.trim()) {
      throw new Error("Please enter the victim's name.");
    }

    if (!verified || !signed) {
      throw new Error(
        "Identity verification and signature confirmation are required."
      );
    }

    if (
      !identityVerification?.verified ||
      !mongoose.isValidObjectId(identityVerification.ocrRecordId)
    ) {
      throw new Error(
        "OCR verification record is missing. Please complete identity verification again."
      );
    }

    const evidence = uploadedFiles.map((file) => ({
      name: file.originalname,
      type: file.mimetype,
      size: file.size,
      filename: file.filename,
      storagePath: path.posix.join(
        "complaint-evidence",
        file.filename
      ),
    }));

    const complaint = await createComplaint(userId, {
      category,
      incident,
      complainant,
      evidence,
      verified,
      signed,
      identityVerification: {
        verified: true,
        ocrRecordId: identityVerification.ocrRecordId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      complaint,
    });
  } catch (error) {
    removeUploadedFiles(uploadedFiles);
    console.error("Submit complaint error:", error);

    const clientErrors = [
      "Invalid",
      "Please ",
      "Valid ",
      "OCR record",
      "Identity ",
    ];

    const isClientError = clientErrors.some((prefix) =>
      error.message?.startsWith(prefix)
    );

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message: error.message || "Unable to submit complaint.",
    });
  }
};

// GET LOGGED-IN CITIZEN'S COMPLAINTS
const getMyComplaints = async (req, res) => {
  try {
    const userId = getLoggedInUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    const complaints = await getUserComplaints(userId);

    return res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your complaints.",
    });
  }
};

// GET ONE COMPLAINT BELONGING TO THE LOGGED-IN CITIZEN
const getComplaintDetails = async (req, res) => {
  try {
    const userId = getLoggedInUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await getComplaintById(id, userId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("Get complaint details error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaint details.",
    });
  }
};

module.exports = {
  submitComplaint,
  getMyComplaints,
  getComplaintDetails,
};
