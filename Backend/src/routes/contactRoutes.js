const express = require("express");
const router = express.Router();

const {
  createContactMessage,
} = require("../controllers/contactController");

// Public route: citizens can submit a message
router.post("/", createContactMessage);

module.exports = router;