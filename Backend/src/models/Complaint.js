
const mongoose = require("mongoose");

const evidenceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: "" },
    size: { type: Number, default: 0 },
    filename: { type: String, default: "" },
    storagePath: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: [
        "Submitted",
        "Pending",
        "Processing",
        "Under Investigation",
        "Under Working",
        "Resolved",
        "Rejected",
      ],
    },
    date: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintNo: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    category: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    incident: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    complainant: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    complainantName: {
      type: String,
      required: true,
    },

    evidence: {
      type: [evidenceSchema],
      default: [],
    },

    identityVerification: {
      verified: { type: Boolean, default: false },
      ocrRecordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OCRRecord",
        required: true,
      },
    },

    verified: {
      type: Boolean,
      default: false,
    },

    signed: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Pending",
        "Processing",
        "Under Investigation",
        "Under Working",
        "Resolved",
        "Rejected",
      ],
      default: "Submitted",
      index: true,
    },

    adminRemarks: {
      type: String,
      default: "",
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "complaints",
  }
);

module.exports = mongoose.model("Complaint", complaintSchema);
