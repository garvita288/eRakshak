const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./src/config/db");

const authRoutes = require("./src/routes/authRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const complaintRoutes = require("./src/routes/complaintRoutes");
const firDraftRoutes = require("./src/routes/firDraftRoutes");
const ocrRoutes = require("./src/routes/ocrRoutes");
const contactRoutes = require("./src/routes/contactRoutes");

const errorMiddleware = require("./src/middleware/errorMiddleware");

const app = express();

if (typeof authRoutes !== "function") {
  throw new Error("authRoutes export is incorrect");
}

if (typeof adminRoutes !== "function") {
  throw new Error("adminRoutes export is incorrect");
}

if (typeof complaintRoutes !== "function") {
  throw new Error("complaintRoutes export is incorrect");
}

if (typeof contactRoutes !== "function") {
  throw new Error("contactRoutes export is incorrect");
}

if (typeof errorMiddleware !== "function") {
  throw new Error("errorMiddleware export is incorrect");
}

// MIDDLEWARE
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Welcome to eRakshak Backend!");
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/fir/draft", firDraftRoutes);
app.use("/api/ocr", ocrRoutes);
app.use("/api/contact", contactRoutes);

// 404 ROUTE
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ERROR MIDDLEWARE
app.use(errorMiddleware);

// START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`eRakshak server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();