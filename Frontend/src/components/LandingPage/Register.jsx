
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  Lock,
  ArrowLeft,
  UserPlus,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/toast";

function Register() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleMobileChange = (e) => {
    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/;

    if (!/^\d{10}$/.test(mobile)) {
      showError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!passwordPattern.test(password)) {
      showError(
        "Password must contain 9+ characters, uppercase, lowercase, number and special character."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/auth/register", {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        mobile,
        password,
      });

      showSuccess(
        response.data.message ||
        "Account created successfully! Please login."
      );

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);

      showError(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3faf7] via-white to-[#eef5ff] flex items-center justify-center px-4 py-3">
      <div className="bg-white w-full max-w-md px-7 py-5 rounded-3xl shadow-xl">
        <div className="text-center mb-3">
          <div className="h-14 flex items-center justify-center mx-auto">
            <img
              src="/images/logo2.png"
              alt="eRakshak Logo"
              className="h-12 w-52 object-contain"
            />
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-800">
            Create Account
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Register to access eRakshak services.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold mb-1">
                First Name
              </label>
              <div className="flex items-center border rounded-xl px-3">
                <User size={18} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full min-w-0 p-2.5 outline-none text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                Last Name
              </label>
              <div className="flex items-center border rounded-xl px-3">
                <User size={18} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full min-w-0 p-2.5 outline-none text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Email Address
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Mail size={18} className="text-gray-400 shrink-0" />
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 outline-none text-sm"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Mobile Number
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Phone size={18} className="text-gray-400" />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="Enter 10-digit mobile number"
                value={mobile}
                onChange={handleMobileChange}
                className="w-full p-2.5 outline-none text-sm"
                maxLength={10}
                pattern="[0-9]{10}"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Password
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Lock size={18} className="text-gray-400" />
              <input
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2.5 outline-none text-sm"
                minLength={9}
                autoComplete="new-password"
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              9+ characters with uppercase, lowercase, number & special character.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
          >
            <UserPlus size={18} />
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-3">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-semibold">
            Login
          </Link>
        </p>

        <Link
          to="/"
          className="flex justify-center items-center gap-2 text-blue-600 mt-2 text-sm font-semibold"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Register;
