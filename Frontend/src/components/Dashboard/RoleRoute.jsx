
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../../api/axios";

function RoleRoute({ requiredRole, children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("erakshakToken");

      // No token means user is not logged in
      if (!token) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");

        const currentUser = response.data.user;

        if (!currentUser) {
          throw new Error("User information not found");
        }

        // Save latest user information
        localStorage.setItem(
          "erakshakCurrentUser",
          JSON.stringify(currentUser)
        );

        setUser(currentUser);
      } catch (err) {
        console.error("RoleRoute error:", err);

        setError(true);

        // Clear invalid authentication
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          localStorage.removeItem("erakshakToken");
          localStorage.removeItem("erakshakCurrentUser");
        }
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">
          Loading account...
        </p>
      </div>
    );
  }

  if (error || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user.role || "").toLowerCase();

  const isAdmin = role === "admin";

  const isCitizen =
    role === "user" || role === "citizen";

  // ADMIN ROUTE
  if (requiredRole === "admin") {
    if (isAdmin) {
      return children;
    }

    if (isCitizen) {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  // CITIZEN ROUTE
  if (requiredRole === "citizen") {
    if (isAdmin) {
      return <Navigate to="/admin" replace />;
    }

    if (isCitizen) {
      return children;
    }

    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default RoleRoute;
