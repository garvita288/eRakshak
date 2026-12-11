
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const Complaint = require("../models/Complaint");

const {
  submitComplaint,
  getMyComplaints,
  getComplaintDetails,
} = require("../controllers/complaintController");

// ==========================================
// EVIDENCE UPLOAD CONFIGURATION
// ==========================================

const uploadDirectory = path.join(
  process.cwd(),
  "uploads",
  "complaint-evidence"
);

// Create upload folder if it does not exist.
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);

    const uniqueName =
      `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

    cb(null, uniqueName);
  },
});

// Allowed evidence file types.
const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".mp4",
  ".mov",
  ".webm",
  ".mp3",
  ".wav",
  ".m4a",
  ".pdf",
  ".doc",
  ".docx",
];

const uploadEvidence = multer({
  storage,

  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per file
    files: 10,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(
      file.originalname
    ).toLowerCase();

    if (allowedExtensions.includes(extension)) {
      return cb(null, true);
    }

    cb(
      new Error(
        "Unsupported evidence file type."
      )
    );
  },
});

// ==========================================
// GET LOGGED-IN USER ID
// ==========================================

const getUserId = (req) =>
  req.user?.userId ||
  req.user?.id ||
  req.user?._id;

// ==========================================
// PROTECT ALL COMPLAINT ROUTES
// ==========================================

router.use(authMiddleware);

// ==========================================
// 1. SUBMIT NEW COMPLAINT
// POST /api/complaints
// ==========================================

router.post(
  "/",
  uploadEvidence.array("evidence", 10),
  submitComplaint
);

// ==========================================
// 2. GET LOGGED-IN USER COMPLAINTS
// GET /api/complaints/my
// ==========================================

router.get(
  "/my",
  getMyComplaints
);

// ==========================================
// 3. TRACK COMPLAINT USING COMPLAINT NUMBER
// GET /api/complaints/track/:complaintNo
// ==========================================

router.get(
  "/track/:complaintNo",
  async (req, res, next) => {
    try {
      const userId = getUserId(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      const complaintNo = String(
        req.params.complaintNo || ""
      ).trim().toUpperCase();

      if (!complaintNo) {
        return res.status(400).json({
          success: false,
          message: "Please enter a complaint number.",
        });
      }

      // Search only complaints belonging to this user.
      const complaint = await Complaint.findOne({
        complaintNo,
        userId,
      })
        .select(
          [
            "complaintNo",
            "category",
            "status",
            "submittedAt",
            "createdAt",
            "updatedAt",
            "adminRemarks",
            "statusHistory",
          ].join(" ")
        )
        .populate(
          "statusHistory.updatedBy",
          "firstName lastName role"
        )
        .lean();

      if (!complaint) {
        return res.status(404).json({
          success: false,
          message:
            "No matching complaint found in your account. Please check the complaint number.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Complaint details fetched successfully.",

        complaint: {
          complaintNo: complaint.complaintNo,

          category: complaint.category,

          status: complaint.status,

          submittedAt: complaint.submittedAt,

          updatedAt: complaint.updatedAt,

          adminRemarks:
            complaint.adminRemarks || "",

          statusHistory:
            complaint.statusHistory || [],
        },
      });
    } catch (error) {
      console.error(
        "Track complaint error:",
        error
      );

      next(error);
    }
  }
);

// ==========================================
// 4. GET ONE COMPLAINT DETAILS
// GET /api/complaints/:id
// ==========================================

router.get(
  "/:id",
  getComplaintDetails
);

// ==========================================
// MULTER ERROR HANDLING
// ==========================================

router.use((error, req, res, next) => {
  if (
    error instanceof multer.MulterError ||
    error.message === "Unsupported evidence file type."
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;
