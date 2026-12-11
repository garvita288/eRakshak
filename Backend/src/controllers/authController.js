const authService = require("../services/authService");
const User = require("../models/User");

// ======================================
// REGISTER USER
// ======================================

exports.registerUser = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            mobile,
            password
        } = req.body;

        if (!firstName || !lastName || !email || !mobile || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const result = await authService.registerUser({
            firstName,
            lastName,
            email,
            mobile,
            password
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful!",
            ...result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Registration failed."
        });
    }
};


// ======================================
// LOGIN USER
// ======================================

exports.loginUser = async (req, res) => {
    try {
        const { loginId, password } = req.body;

        if (!loginId || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/mobile and password are required."
            });
        }

        const result = await authService.loginUser(
            loginId,
            password
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token: result.token,
            user: result.user
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Unable to login."
        });
    }
};


// ======================================
// GET CURRENT USER
// ======================================

exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                mobile: user.mobile,
                address: user.address || "",
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });
    }
};


// ======================================
// UPDATE USER PROFILE
// ======================================

exports.updateUserProfile = async (req, res) => {
    try {
        const { firstName, lastName, mobile, address } = req.body;

        if (!firstName?.trim() || !lastName?.trim() || !mobile?.trim()) {
            return res.status(400).json({
                success: false,
                message: "First name, last name and mobile are required."
            });
        }

        if (!/^[0-9]{10}$/.test(mobile.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });
        }

        const user = await authService.updateUserProfile(
            req.user.userId,
            { firstName, lastName, mobile, address }
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Unable to update profile."
        });
    }
};


// ======================================
// CHANGE USER PASSWORD
// ======================================

exports.changeUserPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all password fields."
            });
        }

        const passwordPattern =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/;

        if (!passwordPattern.test(newPassword)) {
            return res.status(400).json({
                success: false,
                message: "New password must contain 9+ characters, uppercase, lowercase, number and special character."
            });
        }

        await authService.changeUserPassword(
            req.user.userId,
            currentPassword,
            newPassword
        );

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Unable to change password."
        });
    }
};