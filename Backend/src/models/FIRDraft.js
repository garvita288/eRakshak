
const mongoose = require("mongoose");

const firDraftSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    currentStep: {
      type: Number,
      default: 0,
      min: 0,
      max: 6,
    },

    category: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    incident: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    complainant: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    evidenceNames: {
      type: [String],
      default: [],
    },

    ocrDraft: {
      originalName: {
        type: String,
        default: "",
      },

      imagePath: {
        type: String,
        default: "",
      },

      language: {
        type: String,
        enum: ["eng", "hin", "eng+hin"],
        default: "eng+hin",
      },

      extractedText: {
        type: String,
        default: "",
      },

      extracted: {
        type: Boolean,
        default: false,
      },

      applicantDetails: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },

      comparisonResult: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },

      savedRecordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OCRRecord",
        default: null,
      },
    },

    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },
  },
  {
    timestamps: true,
    collection: "firdrafts",
  }
);

module.exports = mongoose.model("FIRDraft", firDraftSchema);
  