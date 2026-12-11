
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getCurrentUser,
    updateUserProfile,
    changeUserPassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", authMiddleware, getCurrentUser);

// Update user profile
router.put("/update-profile", authMiddleware, updateUserProfile);

// Change password
router.put("/change-password", authMiddleware, changeUserPassword);

module.exports = router;
