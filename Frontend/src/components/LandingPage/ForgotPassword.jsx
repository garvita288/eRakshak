
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Send } from "lucide-react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Connect your backend password-reset API here.
    // The backend will generate and email the secure reset link.

    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3faf7] via-white to-[#eef5ff] flex items-center justify-center px-4 py-5">

      <div className="bg-white w-full max-w-md p-7 rounded-3xl shadow-xl">

        {/* Logo */}
        <div className="text-center mb-5">
          <div className="h-16 flex items-center justify-center">
            <img
              src="/images/logo2.png"
              alt="eRakshak Logo"
              className="h-12 w-52 object-contain"
            />
          </div>

          
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
            <Mail size={27} className="text-blue-600" />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Forgot Password?
          </h2>

          <p className="text-gray-500 text-sm mt-2 leading-relaxed">
            Don't worry! Enter your registered email address
            and we'll help you reset your password.
          </p>
        </div>

        {/* Form */}
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-sm font-semibold mb-2">
                Email Address
              </label>

              <div className="flex items-center border rounded-xl px-4">
                <Mail size={19} className="text-gray-400" />

                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 outline-none text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
            >
              <Send size={17} />
              Send Reset Link
            </button>

          </form>
        ) : (
          <div className="text-center bg-green-50 border border-green-100 rounded-xl p-4">
            <p className="text-green-700 font-semibold text-sm">
              Request submitted
            </p>

            <p className="text-gray-600 text-sm mt-2">
              If an account exists for {email}, password
              reset instructions can be sent to that address.
            </p>
          </div>
        )}

        {/* Back to Login */}
        <Link
          to="/login"
          className="flex justify-center items-center gap-2 text-blue-600 mt-6 text-sm font-semibold hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>

      </div>
    </div>
  );
}

export default ForgotPassword;
