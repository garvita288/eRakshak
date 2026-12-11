
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getDraft,
  saveDraft,
  deleteDraft,
  markDraftSubmitted,
} = require("../controllers/firDraftController");

// Get saved draft
router.get("/", authMiddleware, getDraft);

// Save/update draft
router.put("/", authMiddleware, saveDraft);

// Mark draft as submitted
router.patch(
  "/submit",
  authMiddleware,
  markDraftSubmitted
);

// Delete draft
router.delete("/", authMiddleware, deleteDraft);

module.exports = router;
