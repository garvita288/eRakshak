
const FIRDraft = require("../models/FIRDraft");

const getUserId = (req) =>
  req.user?.userId || req.user?.id || req.user?._id;

// GET FIR Draft
exports.getDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    let draft = await FIRDraft.findOne({ userId });

    // A submitted FIR is no longer an active draft.
    // Its permanent complaint is stored separately.
    if (draft?.status === "submitted") {
      await FIRDraft.deleteOne({ _id: draft._id });
      draft = null;
    }

    return res.status(200).json({
      success: true,
      draft,
    });
  } catch (error) {
    console.error("Get FIR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch FIR draft.",
    });
  }
};

// SAVE / UPDATE FIR Draft
exports.saveDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    const {
      currentStep,
      category,
      incident,
      complainant,
      evidenceNames,
    } = req.body;

    const draft = await FIRDraft.findOneAndUpdate(
      { userId },
      {
        $set: {
          currentStep,
          category,
          incident,
          complainant,
          evidenceNames,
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

    return res.status(200).json({
      success: true,
      message: "FIR draft saved successfully.",
      draft,
    });
  } catch (error) {
    console.error("Save FIR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save FIR draft.",
    });
  }
};

// DELETE FIR Draft
exports.deleteDraft = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    // Delete the temporary draft regardless of its status.
    // The permanent submitted complaint remains in the complaints collection.
    await FIRDraft.deleteOne({ userId });

    return res.status(200).json({
      success: true,
      message: "FIR draft cleared successfully.",
    });
  } catch (error) {
    console.error("Delete FIR Draft:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete FIR draft.",
    });
  }
};

// MARK FIR Draft as Submitted
exports.markDraftSubmitted = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required.",
      });
    }

    const draft = await FIRDraft.findOneAndUpdate(
      { userId, status: "draft" },
      {
        $set: {
          status: "submitted",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!draft) {
      return res.status(404).json({
        success: false,
        message: "No active FIR draft found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "FIR draft marked as submitted.",
      draft,
    });
  } catch (error) {
    console.error("Mark FIR Submitted:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update FIR draft status.",
    });
  }
};
