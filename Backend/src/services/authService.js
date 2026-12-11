
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// GENERATE JWT TOKEN
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is missing in environment variables."
    );
  }

  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
};

// FORMAT USER DATA
const formatUser = (user) => {
  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    mobile: user.mobile,
    address: user.address || "",
    role: user.role,
    isActive: user.isActive !== false,
    createdAt: user.createdAt,
  };
};

// REGISTER USER
exports.registerUser = async (userData) => {
  try {
    const {
      firstName,
      lastName,
      email,
      mobile,
      password,
    } = userData;

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobile.trim();

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { mobile: normalizedMobile },
      ],
    });

    if (existingUser) {
      const error = new Error(
        existingUser.email === normalizedEmail
          ? "Email is already registered."
          : "Mobile number is already registered."
      );

      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      mobile: normalizedMobile,
      password: hashedPassword,
      isActive: true,
    });

    const token = generateToken(user);

    return {
      token,
      user: formatUser(user),
    };
  } catch (error) {
    if (error.code === 11000) {
      const duplicateField = Object.keys(
        error.keyPattern || {}
      )[0];

      const message =
        duplicateField === "email"
          ? "Email is already registered."
          : "Mobile number is already registered.";

      const duplicateError = new Error(message);
      duplicateError.statusCode = 409;

      throw duplicateError;
    }

    throw error;
  }
};

// LOGIN USER
exports.loginUser = async (loginId, password) => {
  const normalizedLoginId = loginId.trim().toLowerCase();

  const user = await User.findOne({
    $or: [
      { email: normalizedLoginId },
      { mobile: loginId.trim() },
    ],
  }).select("+password");

  if (!user) {
    const error = new Error(
      "Invalid email/mobile number or password."
    );

    error.statusCode = 401;
    throw error;
  }

  // INACTIVE ACCOUNT CHECK
  if (user.isActive === false) {
    const error = new Error(
      "Your account has been deactivated. Please contact the administrator."
    );

    error.statusCode = 403;
    throw error;
  }

  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordCorrect) {
    const error = new Error(
      "Invalid email/mobile number or password."
    );

    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user);

  return {
    token,
    user: formatUser(user),
  };
};

// UPDATE USER PROFILE
exports.updateUserProfile = async (
  userId,
  profileData
) => {
  const {
    firstName,
    lastName,
    mobile,
    address,
  } = profileData;

  const existingMobile = await User.findOne({
    mobile: mobile.trim(),
    _id: { $ne: userId },
  });

  if (existingMobile) {
    const error = new Error(
      "This mobile number is already registered to another account."
    );

    error.statusCode = 409;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  user.firstName = firstName.trim();
  user.lastName = lastName.trim();
  user.mobile = mobile.trim();
  user.address = address?.trim() || "";

  await user.save();

  return formatUser(user);
};

// CHANGE USER PASSWORD
exports.changeUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const user = await User.findById(userId).select(
    "+password"
  );

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordCorrect = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isPasswordCorrect) {
    const error = new Error(
      "Your current password is incorrect."
    );

    error.statusCode = 400;
    throw error;
  }

  user.password = await bcrypt.hash(
    newPassword,
    12
  );

  await user.save();

  return true;
};
