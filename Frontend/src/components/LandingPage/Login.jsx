
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, ArrowLeft } from "lucide-react";
import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/toast";

function Login() {
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        loginId: loginId.trim(),
        password,
      });

      const token = response.data.token;
      const loggedInUser = response.data.user;

      if (!token || !loggedInUser) {
        throw new Error("Login response is missing token or user information.");
      }

      localStorage.setItem("erakshakToken", token);
      localStorage.setItem(
        "erakshakCurrentUser",
        JSON.stringify(loggedInUser)
      );

      const role = String(loggedInUser.role || "").toLowerCase();

      if (role === "admin") {
        showSuccess("Welcome to Admin Portal!");
        navigate("/admin", { replace: true });
      } else if (role === "user" || role === "citizen") {
        showSuccess("Login successful! Welcome to eRakshak.");
        navigate("/dashboard", { replace: true });
      } else {
        localStorage.removeItem("erakshakToken");
        localStorage.removeItem("erakshakCurrentUser");
        showError("Your account role is not recognized.");
      }
    } catch (error) {
      console.error("Login error:", error);

      showError(
        error.response?.data?.message ||
        error.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3faf7] via-white to-[#eef5ff] flex items-center justify-center px-5 py-1">
      <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl">
        <div className="text-center mb-2">
          <div className="w-60 h-20 flex items-center justify-center mx-auto mb-1">
            <img
              src="/images/logo2.png"
              alt="eRakshak Logo"
              className="h-12 w-60 object-contain"
            />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Welcome Back!
        </h2>

        <p className="text-gray-500 text-sm mb-5">
          Login to access your account and police services.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Email or Mobile Number
            </label>

            <div className="flex items-center border rounded-xl px-4">
              <User size={19} className="text-gray-400" />
              <input
                type="text"
                placeholder="Enter registered email or mobile"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full p-3 outline-none"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-blue-600 text-xs font-semibold hover:text-blue-800"
              >
                Forgot Password?
              </Link>
            </div>

            <div className="flex items-center border rounded-xl px-4">
              <Lock size={19} className="text-gray-400" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 outline-none"
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-3">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold">
            Register
          </Link>
        </p>

        <Link
          to="/"
          className="flex justify-center items-center gap-2 text-blue-600 mt-3 text-sm font-semibold"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Login;
