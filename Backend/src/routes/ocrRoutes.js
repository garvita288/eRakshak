
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const authMiddleware = require("../middleware/authMiddleware");

const {
  getOCRDraft,
  uploadOCRDraft,
  extractOCRDraft,
  commitOCR,
  clearOCRDraft,
  getMyOCRRecords,
  getOCRRecord,
  deleteOCRRecord,
  saveOCRApplicantDetails,
} = require("../controllers/ocrController");

const router = express.Router();

// OCR document upload directory
const uploadDirectory = path.join(
  process.cwd(),
  "uploads",
  "ocr-drafts"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    cb(
      null,
      crypto.randomUUID() +
        path.extname(file.originalname).toLowerCase()
    );
  },
});

// Multer upload configuration
const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only JPG and PNG images are allowed.")
      );
    }

    cb(null, true);
  },
});

// Protect all OCR routes
router.use(authMiddleware);

// Temporary OCR draft routes
router.get("/draft", getOCRDraft);

router.put(
  "/draft/details",
  saveOCRApplicantDetails
);

router.post(
  "/draft/upload",
  upload.single("image"),
  uploadOCRDraft
);

router.post(
  "/draft/extract",
  extractOCRDraft
);

router.delete(
  "/draft",
  clearOCRDraft
);

// Permanent OCR record creation
router.post(
  "/commit",
  commitOCR
);

// OCR history
router.get(
  "/my-records",
  getMyOCRRecords
);

// Individual OCR record
router.get("/:id", getOCRRecord);

router.delete("/:id", deleteOCRRecord);

module.exports = router;
