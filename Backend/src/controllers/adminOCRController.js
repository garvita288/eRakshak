const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const Complaint = require("../models/Complaint");
const OCRRecord = require("../models/OCRRecord");

exports.getComplaintOCRImage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    // Find the complaint and its linked OCR record.
    const complaint = await Complaint.findById(id).select(
      "identityVerification.ocrRecordId"
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const ocrRecordId =
      complaint.identityVerification?.ocrRecordId;

    if (!ocrRecordId) {
      return res.status(404).json({
        success: false,
        message: "No OCR document is linked to this complaint.",
      });
    }

    const ocrRecord = await OCRRecord.findById(ocrRecordId).select(
      "imagePath originalName"
    );

    if (!ocrRecord || !ocrRecord.imagePath) {
      return res.status(404).json({
        success: false,
        message: "OCR document image not found.",
      });
    }

    // Resolve the image path safely inside Backend/uploads.
    const uploadsRoot = path.resolve(
      process.cwd(),
      "uploads"
    );

    const relativePath = ocrRecord.imagePath
      .replace(/^\/+/, "")
      .replace(/^uploads[\\/]/, "");

    const imagePath = path.resolve(
      uploadsRoot,
      relativePath
    );

    // Prevent path traversal outside the uploads directory.
    if (
      imagePath !== uploadsRoot &&
      !imagePath.startsWith(`${uploadsRoot}${path.sep}`)
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid document path.",
      });
    }

    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({
        success: false,
        message: "OCR image file is missing from server storage.",
      });
    }

    const extension = path.extname(imagePath).toLowerCase();

    const mimeTypes = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };

    const contentType = mimeTypes[extension];

    if (!contentType) {
      return res.status(415).json({
        success: false,
        message: "Unsupported OCR image format.",
      });
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${path.basename(ocrRecord.originalName || imagePath)}"`
    );
    res.setHeader("Cache-Control", "private, no-store");

    return res.sendFile(imagePath);
  } catch (error) {
    console.error("Admin OCR image error:", error);
    next(error);
  }
};