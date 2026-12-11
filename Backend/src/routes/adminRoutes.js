const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUser,
  updateUserStatus,
  deleteUser,
} = require("../controllers/adminController");

const {
  getAllComplaints,
  getComplaintDetails,
  updateComplaintStatus,
} = require("../controllers/adminComplaintController");

const {
  getComplaintOCRImage,
} = require("../controllers/adminOCRController");

const {
  getAllContactMessages,
  updateContactMessageStatus,
} = require("../controllers/adminContactController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Protect all admin routes
router.use(authMiddleware, adminMiddleware);

// USER MANAGEMENT
router.get("/users", getAllUsers);
router.put("/users/:id", updateUser);
router.patch("/users/:id/status", updateUserStatus);
router.delete("/users/:id", deleteUser);

// COMPLAINT MANAGEMENT
router.get("/complaints", getAllComplaints);
router.get("/complaints/:id", getComplaintDetails);
router.patch("/complaints/:id/status", updateComplaintStatus);

// PROTECTED OCR DOCUMENT IMAGE
router.get(
  "/complaints/:id/ocr-image",
  getComplaintOCRImage
);

// CONTACT MESSAGES
router.get("/contact-messages", getAllContactMessages);
router.patch(
  "/contact-messages/:id/status",
  updateContactMessageStatus
);

module.exports = router;