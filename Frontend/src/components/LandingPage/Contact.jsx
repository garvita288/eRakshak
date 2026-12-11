
import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Loader2,
} from "lucide-react";

import API from "../../api/axios";
function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);

      setFormData((prev) => ({
        ...prev,
        phone: digitsOnly,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSuccess("");
    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your name.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Please enter your phone number.";
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid 10-digit phone number.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setApiError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await API.post("/contact", {
        fullName: formData.name.trim(),
        phone: formData.phone,
        message: formData.message.trim(),
      });

      setSuccess(
        response.data.message ||
          "Thank you! Your message has been submitted successfully."
      );

      setFormData({
        name: "",
        phone: "",
        message: "",
      });

      setErrors({});
    } catch (error) {
      console.error("Contact submission error:", error);

      setApiError(
        error.response?.data?.message ||
          "Unable to submit your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="w-full bg-white px-5 py-8 sm:px-8 lg:px-12 lg:py-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* SECTION HEADING */}
        <div className="mb-6 text-center">
          <span className="inline-block rounded-full bg-blue-900/12 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-blue-800">
            Get In Touch
          </span>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Contact <span className="text-blue-900">Us</span>
          </h2>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-5 text-slate-600">
            Have questions or need assistance? We are here to help.
            Send us a message through the eRakshak portal.
          </p>
        </div>

        {/* CONTACT CONTENT */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-10">

          {/* LEFT: CONTACT INFORMATION */}
          <div className="w-full pt-1">
            <h3 className="text-xl font-bold text-slate-900">
              Let's Connect
            </h3>

            <p className="mt-2 max-w-md text-sm leading-5 text-slate-600">
              Your questions and feedback matter to us. Get in touch
              with our support team for information about digital
              police services and the eRakshak platform.
            </p>

            <div className="mt-5 space-y-4">

              {/* SUPPORT EMAIL */}
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-blue-900">
                  <Mail size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Email Address
                  </h4>
                  <p className="text-xs text-slate-600">
                    help@eRakshak.demo
                  </p>
                </div>
              </div>

              {/* PHONE */}
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-blue-900">
                  <Phone size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Phone Number
                  </h4>
                  <p className="text-xs text-slate-600">
                    +91 00000 00000
                  </p>
                </div>
              </div>

              {/* LOCATION */}
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-blue-900">
                  <MapPin size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Location
                  </h4>
                  <p className="text-xs text-slate-600">
                    India - Digital Police Service Portal
                  </p>
                </div>
              </div>
            </div>

            {/* BOTTOM MESSAGE */}
            <div className="mt-5 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
              <p className="text-sm font-semibold text-blue-800">
                Your Safety, Our Priority
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Making police services more accessible through
                digital technology.
              </p>
            </div>
          </div>

          {/* RIGHT: CONTACT FORM */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-md sm:p-5">

            <h3 className="text-lg font-bold text-slate-900">
              Send Us a Message
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Fill in the details below and share your query with us.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-4">

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  maxLength={100}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${
                    errors.name ? "border-red-500" : "border-slate-200"
                  }`}
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* PHONE NUMBER */}
              <div className="mt-3">
                <label
                  htmlFor="contact-phone"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Phone Number
                </label>

                <input
                  id="contact-phone"
                  type="tel"
                  inputMode="numeric"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your 10-digit phone number"
                  maxLength={10}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${
                    errors.phone ? "border-red-500" : "border-slate-200"
                  }`}
                />

                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* MESSAGE */}
              <div className="mt-3">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Your Message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  rows="3"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  maxLength={3000}
                  className={`w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${
                    errors.message ? "border-red-500" : "border-slate-200"
                  }`}
                />

                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* API ERROR */}
              {apiError && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                  {apiError}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-700">
                  {success}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={15} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
