const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { createWorker } = require("tesseract.js");

const FIRDraft = require("../models/FIRDraft");
const OCRRecord = require("../models/OCRRecord");
const Complaint = require("../models/Complaint");

const allowedLanguages = ["eng", "hin", "eng+hin"];

const getUserId = (req) =>
  req.user?.userId || req.user?.id || req.user?._id;

const emptyOCRDraft = () => ({
  originalName: "",
  imagePath: "",
  language: "eng+hin",
  extractedText: "",
  extracted: false,
  applicantDetails: {},
  comparisonResult: {},
  savedRecordId: null,
});

const getImageAbsolutePath = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") return null;

  const relativePath = imagePath.replace(/^\/+/, "");
  const uploadsRoot = path.resolve(process.cwd(), "uploads");
  const absolutePath = path.resolve(process.cwd(), relativePath);

  if (!absolutePath.startsWith(`${uploadsRoot}${path.sep}`)) {
    return null;
  }

  return absolutePath;
};

const deleteImage = (imagePath) => {
  const filePath = getImageAbsolutePath(imagePath);
  if (!filePath) return;

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Image cleanup error:", error);
    }
  });
};

const deleteImageIfUnused = async (imagePath) => {
  if (!imagePath) return;

  const recordExists = await OCRRecord.exists({ imagePath });

  if (!recordExists) {
    deleteImage(imagePath);
  }
};

const removeUploadedFile = (file) => {
  if (file?.path) {
    fs.unlink(file.path, () => {});
  }
};

const getActiveDraft = async (userId) => {
  const draft = await FIRDraft.findOne({ userId });

  if (draft?.status === "submitted") {
    return { error: "submitted", draft };
  }

  return { draft };
};

// GET TEMPORARY OCR DRAFT
exports.getOCRDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await getActiveDraft(userId);

    if (result.error === "submitted") {
      return res.status(409).json({
        success: false,
        message: "Your previous FIR has already been submitted.",
      });
    }

    return res.status(200).json({
      success: true,
      ocrDraft: result.draft?.ocrDraft || null,
    });
  } catch (error) {
    console.error("Get OCR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to restore OCR draft.",
    });
  }
};

// SAVE APPLICANT DETAILS TO TEMPORARY DRAFT
exports.saveOCRApplicantDetails = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { applicantDetails, comparisonResult } = req.body;

    if (
      !applicantDetails ||
      typeof applicantDetails !== "object" ||
      Array.isArray(applicantDetails)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid applicant details are required.",
      });
    }

    const name = String(applicantDetails.name || "").trim();
    const dob = String(applicantDetails.dob || "").trim();
    const docType = String(applicantDetails.docType || "").trim();

    if (!name || !dob || !docType) {
      return res.status(400).json({
        success: false,
        message: "Name, date of birth and document type are required.",
      });
    }

    const result = await getActiveDraft(userId);

    if (result.error === "submitted") {
      return res.status(409).json({
        success: false,
        message: "Your previous FIR has already been submitted.",
      });
    }

    let draft = result.draft;

    if (!draft) {
      draft = new FIRDraft({
        userId,
        status: "draft",
        ocrDraft: emptyOCRDraft(),
      });
    }

    if (draft.ocrDraft?.savedRecordId) {
      return res.status(409).json({
        success: false,
        message: "This OCR record has already been committed.",
      });
    }

    draft.ocrDraft.applicantDetails = {
      name,
      dob,
      docType,
      docNumber: String(applicantDetails.docNumber || "").trim(),
      address: String(applicantDetails.address || "").trim(),
    };

    if (
      comparisonResult &&
      typeof comparisonResult === "object" &&
      !Array.isArray(comparisonResult)
    ) {
      draft.ocrDraft.comparisonResult = comparisonResult;
    }

    await draft.save();

    return res.status(200).json({
      success: true,
      message: "Applicant details saved successfully.",
      ocrDraft: draft.ocrDraft,
    });
  } catch (error) {
    console.error("Save OCR Applicant Details:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save applicant details.",
    });
  }
};

// UPLOAD OR REPLACE TEMPORARY IMAGE
exports.uploadOCRDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      removeUploadedFile(req.file);

      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image.",
      });
    }

    const result = await getActiveDraft(userId);

    if (result.error === "submitted") {
      removeUploadedFile(req.file);

      return res.status(409).json({
        success: false,
        message: "Your previous FIR has already been submitted.",
      });
    }

    const previousOCR = result.draft?.ocrDraft || {};

    if (previousOCR.savedRecordId) {
      removeUploadedFile(req.file);

      return res.status(409).json({
        success: false,
        message: "This OCR document is already saved permanently.",
      });
    }

    const imagePath = `/uploads/ocr-drafts/${req.file.filename}`;

    // Keep applicant details entered before uploading the image.
    const newOCRDraft = {
      ...emptyOCRDraft(),
      applicantDetails: previousOCR.applicantDetails || {},
      originalName: req.file.originalname,
      imagePath,
    };

    await FIRDraft.findOneAndUpdate(
      { userId },
      {
        $set: {
          ocrDraft: newOCRDraft,
          status: "draft",
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (
      previousOCR.imagePath &&
      previousOCR.imagePath !== imagePath
    ) {
      await deleteImageIfUnused(previousOCR.imagePath);
    }

    return res.status(200).json({
      success: true,
      message: "Temporary document saved successfully.",
      ocrDraft: newOCRDraft,
    });
  } catch (error) {
    removeUploadedFile(req.file);

    console.error("Upload OCR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save temporary document.",
    });
  }
};

// EXTRACT TEXT AND SAVE TEMPORARILY
exports.extractOCRDraft = async (req, res) => {
  let worker;

  try {
    const userId = getUserId(req);
    const language = req.body.language || "eng+hin";

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OCR language.",
      });
    }

    const result = await getActiveDraft(userId);

    if (result.error === "submitted") {
      return res.status(409).json({
        success: false,
        message: "Your previous FIR has already been submitted.",
      });
    }

    const draft = result.draft;

    if (!draft?.ocrDraft?.imagePath) {
      return res.status(400).json({
        success: false,
        message: "Please upload a document first.",
      });
    }

    if (draft.ocrDraft.savedRecordId) {
      return res.status(409).json({
        success: false,
        message: "OCR has already been committed.",
      });
    }

    const imageFile = getImageAbsolutePath(draft.ocrDraft.imagePath);

    if (!imageFile || !fs.existsSync(imageFile)) {
      return res.status(404).json({
        success: false,
        message: "Uploaded image not found. Please upload again.",
      });
    }

    worker = await createWorker(language, 1, {
      langPath: process.cwd(),
      gzip: false,
    });

    const resultOCR = await worker.recognize(imageFile);
    const extractedText = resultOCR.data.text || "";

    if (!extractedText.trim()) {
      return res.status(422).json({
        success: false,
        message: "No readable text found. Try another image.",
      });
    }

    draft.ocrDraft.language = language;
    draft.ocrDraft.extractedText = extractedText;
    draft.ocrDraft.extracted = true;
    draft.ocrDraft.comparisonResult = {};

    await draft.save();

    return res.status(200).json({
      success: true,
      message: "Text extracted and temporarily saved.",
      ocrDraft: draft.ocrDraft,
    });
  } catch (error) {
    console.error("OCR Extraction:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to extract document text.",
    });
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch (terminateError) {
        console.error("OCR worker cleanup error:", terminateError);
      }
    }
  }
};

// COMMIT OCR WHEN USER CLICKS CONTINUE ON FIR STEP 5
exports.commitOCR = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const existingDraft = await FIRDraft.findOne({
      userId,
      status: "draft",
    });

    if (existingDraft?.ocrDraft?.savedRecordId) {
      const existingRecord = await OCRRecord.findOne({
        _id: existingDraft.ocrDraft.savedRecordId,
        userId,
      });

      if (existingRecord) {
        return res.status(200).json({
          success: true,
          message: "OCR record already saved.",
          record: existingRecord,
        });
      }
    }

    const reservedId = new mongoose.Types.ObjectId();

    const draft = await FIRDraft.findOneAndUpdate(
      {
        userId,
        status: "draft",
        "ocrDraft.extracted": true,
        "ocrDraft.savedRecordId": null,
      },
      {
        $set: {
          "ocrDraft.savedRecordId": reservedId,
        },
      },
      {
        new: true,
      }
    );

    if (!draft) {
      return res.status(400).json({
        success: false,
        message: "Please upload and extract a document before continuing.",
      });
    }

    const ocr = draft.ocrDraft;

    try {
      const record = await OCRRecord.create({
        _id: reservedId,
        userId,
        originalName: ocr.originalName,
        imagePath: ocr.imagePath,
        language: ocr.language,
        extractedText: ocr.extractedText,
        applicantDetails: ocr.applicantDetails || {},
        comparisonResult: ocr.comparisonResult || {},
        status: "Completed",
      });

      return res.status(201).json({
        success: true,
        message: "OCR permanently saved.",
        record,
      });
    } catch (createError) {
      await FIRDraft.updateOne(
        {
          _id: draft._id,
          "ocrDraft.savedRecordId": reservedId,
        },
        {
          $set: {
            "ocrDraft.savedRecordId": null,
          },
        }
      );

      throw createError;
    }
  } catch (error) {
    console.error("Commit OCR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to permanently save OCR record.",
    });
  }
};

// CLEAR TEMPORARY OCR DRAFT
exports.clearOCRDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const draft = await FIRDraft.findOne({
      userId,
      status: "draft",
    });

    if (!draft) {
      return res.status(200).json({
        success: true,
        message: "No OCR draft found.",
      });
    }

    if (draft.ocrDraft?.savedRecordId) {
      return res.status(409).json({
        success: false,
        message: "This document is already permanently saved.",
      });
    }

    const imagePath = draft.ocrDraft?.imagePath;

    draft.ocrDraft = emptyOCRDraft();
    await draft.save();

    if (imagePath) {
      await deleteImageIfUnused(imagePath);
    }

    return res.status(200).json({
      success: true,
      message: "Temporary OCR document removed.",
    });
  } catch (error) {
    console.error("Clear OCR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove OCR draft.",
    });
  }
};

// GET ALL OCR RECORDS OF LOGGED-IN USER
exports.getMyOCRRecords = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const records = await OCRRecord.find({ userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error("Get OCR Records:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch OCR records.",
    });
  }
};

// GET ONE OCR RECORD BELONGING TO LOGGED-IN USER
exports.getOCRRecord = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OCR record ID.",
      });
    }

    const record = await OCRRecord.findOne({
      _id: id,
      userId,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "OCR record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    console.error("Get OCR Record:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch OCR record.",
    });
  }
};

// DELETE ONE PERMANENT OCR RECORD
exports.deleteOCRRecord = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OCR record ID.",
      });
    }

    const linkedComplaint = await Complaint.exists({
      userId,
      "identityVerification.ocrRecordId": id,
    });

    if (linkedComplaint) {
      return res.status(409).json({
        success: false,
        message: "This OCR record is linked to a submitted complaint and cannot be deleted.",
      });
    }

    const record = await OCRRecord.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "OCR record not found.",
      });
    }

    await FIRDraft.updateOne(
      {
        userId,
        "ocrDraft.savedRecordId": record._id,
      },
      {
        $set: {
          "ocrDraft.savedRecordId": null,
        },
      }
    );

    await deleteImageIfUnused(record.imagePath);

    return res.status(200).json({
      success: true,
      message: "OCR record deleted successfully.",
    });
  } catch (error) {
    console.error("Delete OCR Record:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete OCR record.",
    });
  }
};
