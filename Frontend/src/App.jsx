
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import HomePage from "./components/LandingPage/HomePage";
import Login from "./components/LandingPage/Login";
import Register from "./components/LandingPage/Register";
import ForgotPassword from "./components/LandingPage/ForgotPassword";

import Dashboard from "./components/Dashboard/Dashboard";
import AdminPage from "./components/Dashboard/AdminPage";
import CitizenLayout from "./components/Dashboard/CitizenLayout";
import RoleRoute from "./components/Dashboard/RoleRoute";

import FileNewFIR from "./pages/FileNewFIR.jsx";
import IdentityVerificationPage from "./pages/IdentityVerificationPage.jsx";
import MyComplaints from "./pages/MyComplaints.jsx";
import TrackComplaint from "./pages/TrackComplaint.jsx";
import Settings from "./pages/Settings.jsx";
import HelpSupport from "./pages/HelpSupport.jsx";
import OCRVerification from "./pages/OCRVerification.jsx";

function App() {
  return (
    <BrowserRouter>
      {/* GLOBAL TOAST NOTIFICATIONS */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#ffffff",
            color: "#041936",
            padding: "14px 18px",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#059669",
              secondary: "#ffffff",
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: "#dc2626",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* CITIZEN ROUTES */}
        <Route element={<CitizenLayout />}>
          <Route
            path="/dashboard"
            element={
              <RoleRoute requiredRole="citizen">
                <Dashboard />
              </RoleRoute>
            }
          />

          <Route
            path="/file-fir"
            element={
              <RoleRoute requiredRole="citizen">
                <FileNewFIR />
              </RoleRoute>
            }
          />

          <Route
            path="/identity-verification"
            element={
              <RoleRoute requiredRole="citizen">
                <IdentityVerificationPage />
              </RoleRoute>
            }
          />

          <Route
            path="/my-complaints"
            element={
              <RoleRoute requiredRole="citizen">
                <MyComplaints />
              </RoleRoute>
            }
          />

          <Route
            path="/track-complaint"
            element={
              <RoleRoute requiredRole="citizen">
                <TrackComplaint />
              </RoleRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <RoleRoute requiredRole="citizen">
                <Settings />
              </RoleRoute>
            }
          />

          <Route
            path="/help-support"
            element={
              <RoleRoute requiredRole="citizen">
                <HelpSupport />
              </RoleRoute>
            }
          />
          <Route
  path="/ocr-verification"
  element={
    <RoleRoute requiredRole="citizen">
      <OCRVerification />
    </RoleRoute>
  }
/>
        </Route>

        {/* ADMIN ROUTE */}
        <Route
          path="/admin"
          element={
            <RoleRoute requiredRole="admin">
              <AdminPage />
            </RoleRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
