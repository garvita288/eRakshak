
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Complaint = require("../models/Complaint");
const OCRRecord = require("../models/OCRRecord");

const ALLOWED_STATUSES = [
  "Pending",
  "Processing",
  "Under Investigation",
  "Under Working",
  "Resolved",
  "Rejected",
];

const getAdminId = (req) =>
  req.user?.userId ||
  req.user?.id ||
  req.user?._id;

// MASK 12-DIGIT AADHAAR NUMBERS IN OCR INFORMATION
const maskSensitiveText = (value) => {
  if (typeof value === "string") {
    return value.replace(
      /(?<!\d)(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})(?!\d)/g,
      "XXXX XXXX $3"
    );
  }

  if (Array.isArray(value)) {
    return value.map(maskSensitiveText);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        maskSensitiveText(item),
      ])
    );
  }

  return value;
};

// GET ALL COMPLAINTS
exports.getAllComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({})
      .populate(
        "userId",
        "firstName lastName email mobile"
      )
      .select(
        "complaintNo userId category incident complainantName status submittedAt verified signed adminRemarks"
      )
      .sort({ submittedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error(
      "Admin fetch complaints error:",
      error
    );

    next(error);
  }
};

// GET COMPLETE COMPLAINT DETAILS
exports.getComplaintDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findById(id)
      .populate(
        "userId",
        "firstName lastName email mobile"
      )
      .populate({
        path: "identityVerification.ocrRecordId",
        select:
          "originalName imagePath language extractedText applicantDetails comparisonResult status createdAt",
      })
      .populate(
        "statusHistory.updatedBy",
        "firstName lastName role"
      );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const result = complaint.toObject();

    if (result.identityVerification?.ocrRecordId) {
      const ocr =
        result.identityVerification.ocrRecordId;

      result.identityVerification.ocrRecordId = {
        ...ocr,
        extractedText: maskSensitiveText(
          ocr.extractedText
        ),
        applicantDetails: maskSensitiveText(
          ocr.applicantDetails
        ),
        comparisonResult: maskSensitiveText(
          ocr.comparisonResult
        ),
      };
    }

    return res.status(200).json({
      success: true,
      complaint: result,
    });
  } catch (error) {
    console.error(
      "Admin complaint details error:",
      error
    );

    next(error);
  }
};

// VIEW ORIGINAL OCR IDENTITY DOCUMENT
// This endpoint must be protected by admin authentication middleware.
exports.getComplaintIdentityDocument = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findById(id)
      .select(
        "userId identityVerification.ocrRecordId"
      )
      .lean();

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const ocrId =
      complaint.identityVerification?.ocrRecordId;

    if (!ocrId) {
      return res.status(404).json({
        success: false,
        message:
          "No OCR document is linked to this complaint.",
      });
    }

    // Verify that this OCR record belongs to the same citizen.
    const ocrRecord = await OCRRecord.findOne({
      _id: ocrId,
      userId: complaint.userId,
    }).select("imagePath originalName");

    if (!ocrRecord) {
      return res.status(404).json({
        success: false,
        message: "OCR document not found.",
      });
    }

    const uploadsRoot = path.resolve(
      process.cwd(),
      "uploads"
    );

    const relativePath = String(
      ocrRecord.imagePath || ""
    ).replace(/^\/+/, "");

    const absolutePath = path.resolve(
      process.cwd(),
      relativePath
    );

    // Prevent access to files outside uploads.
    if (
      !absolutePath.startsWith(
        `${uploadsRoot}${path.sep}`
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid document file path.",
      });
    }

    if (
      !fs.existsSync(absolutePath) ||
      !fs.statSync(absolutePath).isFile()
    ) {
      return res.status(404).json({
        success: false,
        message: "OCR image file not found.",
      });
    }

    const extension = path
      .extname(absolutePath)
      .toLowerCase();

    const allowedMimeTypes = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };

    const contentType =
      allowedMimeTypes[extension];

    if (!contentType) {
      return res.status(415).json({
        success: false,
        message: "Unsupported identity document format.",
      });
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      "inline"
    );
    res.setHeader(
      "Cache-Control",
      "private, no-store, max-age=0"
    );
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.sendFile(absolutePath);
  } catch (error) {
    console.error(
      "Admin OCR document error:",
      error
    );

    next(error);
  }
};

// UPDATE COMPLAINT STATUS AND ADMIN REMARKS
exports.updateComplaintStatus = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;
    const {
      status,
      remarks = "",
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Please select a valid complaint status.",
      });
    }

    if (
      typeof remarks !== "string" ||
      remarks.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Remarks must be text and cannot exceed 1000 characters.",
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const adminId = getAdminId(req);

    if (
      !adminId ||
      !mongoose.isValidObjectId(adminId)
    ) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    complaint.status = status;
    complaint.adminRemarks = remarks.trim();

    complaint.statusHistory.push({
      status,
      date: new Date(),
      note: remarks.trim(),
      updatedBy: new mongoose.Types.ObjectId(
        adminId
      ),
    });

    await complaint.save();

    return res.status(200).json({
      success: true,
      message:
        "Complaint status updated successfully.",
      complaint,
    });
  } catch (error) {
    console.error(
      "Update complaint status error:",
      error
    );

    next(error);
  }
};
