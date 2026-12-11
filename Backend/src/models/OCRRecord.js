
const mongoose = require("mongoose");

const ocrRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    imagePath: {
      type: String,
      required: true,
    },

    language: {
      type: String,
      enum: ["eng", "hin", "eng+hin"],
      required: true,
    },

    extractedText: {
      type: String,
      default: "",
    },

    applicantDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    comparisonResult: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["Completed", "Failed"],
      default: "Completed",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("OCRRecord", ocrRecordSchema);
