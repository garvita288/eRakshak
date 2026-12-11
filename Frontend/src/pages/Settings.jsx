
import React, { useEffect, useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Save,
  ShieldCheck,
  ChevronRight,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  Shield,
  Clock,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

import API from "../api/axios";
import { showSuccess, showError } from "../utils/toast";

// =====================================================
// REUSABLE SECTION HEADING
// =====================================================

const SectionHeading = ({ title, description }) => (
  <div className="mb-6">
    <h2 className="text-lg font-bold text-[#041936]">
      {title}
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      {description}
    </p>
  </div>
);

// =====================================================
// REUSABLE INPUT FIELD
// =====================================================

const InputField = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  maxLength,
  readOnly = false,
}) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {label}
    </label>

    <input
      type={type}
      value={value}
      maxLength={maxLength}
      placeholder={placeholder}
      readOnly={readOnly}
      onChange={onChange}
      className={`w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition ${
        readOnly
          ? "cursor-not-allowed bg-slate-50 text-slate-500"
          : "cursor-text bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      }`}
    />
  </div>
);

// =====================================================
// REUSABLE PASSWORD FIELD
// =====================================================

const PasswordField = ({
  label,
  value,
  onChange,
  visible,
  toggle,
  placeholder,
}) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {label}
    </label>

    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        autoComplete="off"
        className="w-full cursor-text rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <button
        type="button"
        onClick={toggle}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  </div>
);

// =====================================================
// MAIN SETTINGS COMPONENT
// =====================================================

function Settings() {
  const [activeTab, setActiveTab] = useState("profile");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    address: "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  // =====================================================
  // SETTINGS TABS
  // =====================================================

  const tabs = [
    {
      id: "profile",
      label: "Personal Information",
      description: "Manage your personal details",
      icon: UserRound,
    },
    {
      id: "password",
      label: "Change Password",
      description: "Update your account password",
      icon: LockKeyhole,
    },
    {
      id: "security",
      label: "Privacy & Security",
      description: "Review your account security",
      icon: ShieldCheck,
    },
  ];

  // =====================================================
  // FETCH USER PROFILE
  // =====================================================

  useEffect(() => {
    let mounted = true;

    const fetchUser = async () => {
      try {
        const response = await API.get("/auth/me");

        const currentUser =
          response.data.user || response.data;

        if (!mounted) return;

        setUser(currentUser);

        setProfile({
          firstName: currentUser.firstName || "",
          lastName: currentUser.lastName || "",
          mobile: currentUser.mobile || "",
          address: currentUser.address || "",
        });
      } catch (error) {
        console.error("Settings profile error:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("erakshakToken");
          localStorage.removeItem("erakshakCurrentUser");

          window.location.href = "/login";
        } else {
          showError("Unable to load your profile.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      mounted = false;
    };
  }, []);

  // =====================================================
  // PROFILE UPDATE
  // =====================================================

  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (
      !profile.firstName.trim() ||
      !profile.lastName.trim()
    ) {
      showError("First name and last name are required.");
      return;
    }

    if (!/^\d{10}$/.test(profile.mobile)) {
      showError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await API.put("/auth/update-profile", {
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        mobile: profile.mobile,
        address: profile.address.trim(),
      });

      const updatedUser =
        response.data.user || response.data;

      setUser(updatedUser);

      localStorage.setItem(
        "erakshakCurrentUser",
        JSON.stringify(updatedUser)
      );

      showSuccess("Profile updated successfully.");
    } catch (error) {
      showError(
        error.response?.data?.message ||
          "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // =====================================================
  // PASSWORD UPDATE
  // =====================================================

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    const pattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwords.current) {
      showError("Please enter your current password.");
      return;
    }

    if (!pattern.test(passwords.newPassword)) {
      showError(
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      showError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (passwords.current === passwords.newPassword) {
      showError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response = await API.put("/auth/change-password", {
        currentPassword: passwords.current,
        newPassword: passwords.newPassword,
      });

      setPasswords({
        current: "",
        newPassword: "",
        confirm: "",
      });

      showSuccess(
        response.data.message ||
          "Password changed successfully."
      );
    } catch (error) {
      showError(
        error.response?.data?.message ||
          "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading account settings...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl bg-white p-6 text-slate-500 shadow-sm">
        Please login to access your settings.
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <section className="space-y-7">

      {/* PAGE HEADER */}

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / ACCOUNT
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information and account security.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">

        {/* SETTINGS SIDEBAR */}

        <aside className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">

          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-800">
              {(user.firstName || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-bold text-[#041936]">
                {user.firstName} {user.lastName}
              </h3>

              <p className="truncate text-xs text-slate-500">
                {user.email}
              </p>
            </div>

          </div>

          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Account Settings
          </p>

          <div className="space-y-1">

            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    active
                      ? "bg-[#041936] text-white"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#041936]"
                  }`}
                >
                  <Icon size={19} />

                  <span className="min-w-0 flex-1">

                    <span className="block text-sm font-semibold">
                      {tab.label}
                    </span>

                    <span
                      className={`mt-0.5 block text-[11px] ${
                        active
                          ? "text-slate-300"
                          : "text-slate-400"
                      }`}
                    >
                      {tab.description}
                    </span>

                  </span>

                  <ChevronRight size={16} />
                </button>
              );
            })}

          </div>
        </aside>

        {/* SETTINGS CONTENT */}

        <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

          {/* =========================================
              PERSONAL INFORMATION
          ========================================= */}

          {activeTab === "profile" && (

            <form onSubmit={handleProfileSave}>

              <SectionHeading
                title="Personal Information"
                description="View and update the personal details associated with your account."
              />

              <div className="mb-6 flex items-center gap-3 rounded-xl bg-blue-50 p-4">

                <UserRound
                  className="text-blue-700"
                  size={23}
                />

                <div>
                  <p className="text-sm font-semibold text-blue-900">
                    Your Profile
                  </p>

                  <p className="text-xs text-blue-700">
                    Keep your contact information up to date.
                  </p>
                </div>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <InputField
                  label="First Name"
                  value={profile.firstName}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                />

                <InputField
                  label="Last Name"
                  value={profile.lastName}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                />

                {/* EMAIL - READ ONLY */}

                <InputField
                  label="Email Address"
                  value={user.email || ""}
                  readOnly
                />

                <InputField
                  label="Mobile Number"
                  value={profile.mobile}
                  maxLength={10}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      mobile: e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10),
                    }))
                  }
                />

                {/* RESIDENTIAL ADDRESS */}

                <div className="sm:col-span-2">

                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Residential Address
                  </label>

                  <textarea
                    rows={3}
                    value={profile.address}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder="Enter your residential address"
                    className="w-full cursor-text rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

                {/* ACCOUNT ID - READ ONLY */}

                <div className="sm:col-span-2">

                  <InputField
                    label="Account ID"
                    value={user.id || user._id || ""}
                    readOnly
                  />

                </div>

              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#041936] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />

                {savingProfile
                  ? "Saving..."
                  : "Save Changes"}
              </button>

            </form>
          )}

          {/* =========================================
              CHANGE PASSWORD
          ========================================= */}

          {activeTab === "password" && (

            <form onSubmit={handlePasswordChange}>

              <SectionHeading
                title="Change Password"
                description="Update your password regularly to keep your account secure."
              />

              <div className="mb-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                <div className="flex items-center gap-3">

                  <ShieldCheck
                    className="text-emerald-700"
                    size={23}
                  />

                  <div>
                    <p className="text-sm font-semibold text-emerald-900">
                      Account Security
                    </p>

                    <p className="text-xs text-emerald-800">
                      Never share your password or login credentials.
                    </p>
                  </div>

                </div>

              </div>

              <div className="max-w-xl space-y-5">

                <PasswordField
                  label="Current Password"
                  value={passwords.current}
                  onChange={(e) =>
                    setPasswords((prev) => ({
                      ...prev,
                      current: e.target.value,
                    }))
                  }
                  visible={showCurrentPassword}
                  toggle={() =>
                    setShowCurrentPassword((prev) => !prev)
                  }
                  placeholder="Enter current password"
                />

                <PasswordField
                  label="New Password"
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  visible={showNewPassword}
                  toggle={() =>
                    setShowNewPassword((prev) => !prev)
                  }
                  placeholder="Enter new password"
                />

                <PasswordField
                  label="Confirm New Password"
                  value={passwords.confirm}
                  onChange={(e) =>
                    setPasswords((prev) => ({
                      ...prev,
                      confirm: e.target.value,
                    }))
                  }
                  visible={showConfirmPassword}
                  toggle={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  placeholder="Confirm new password"
                />

              </div>

              {/* PASSWORD REQUIREMENTS */}

              <div className="mt-5 rounded-xl bg-slate-50 p-4">

                <p className="mb-2 text-xs font-bold text-slate-700">
                  Password requirements
                </p>

                <ul className="space-y-1 text-xs text-slate-500">
                  <li>• At least 8 characters</li>
                  <li>• One uppercase letter</li>
                  <li>• One lowercase letter</li>
                  <li>• One number</li>
                  <li>• One special character</li>
                </ul>

              </div>

              <button
                type="submit"
                disabled={changingPassword}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#041936] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <KeyRound size={17} />

                {changingPassword
                  ? "Updating..."
                  : "Update Password"}
              </button>

            </form>
          )}

          {/* =========================================
              PRIVACY & SECURITY
          ========================================= */}

          {activeTab === "security" && (

            <div>

              <SectionHeading
                title="Privacy & Security"
                description="Review your account information and security practices."
              />

              <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                <div className="flex items-center gap-3">

                  <ShieldCheck
                    className="text-emerald-700"
                    size={25}
                  />

                  <div>
                    <p className="font-semibold text-emerald-900">
                      Protect Your Account
                    </p>

                    <p className="text-xs text-emerald-800">
                      Follow these practices to help keep your account safe.
                    </p>
                  </div>

                </div>

              </div>

              <div className="space-y-4">

                <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">

                  <Mail
                    className="mt-1 text-blue-700"
                    size={20}
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#041936]">
                      Registered Email
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {user.email || "Not available"}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">

                  <Smartphone
                    className="mt-1 text-blue-700"
                    size={20}
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#041936]">
                      Registered Mobile
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {user.mobile || "Not available"}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">

                  <Clock
                    className="mt-1 text-blue-700"
                    size={20}
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#041936]">
                      Account Created
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "Information unavailable"}
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">

                  <Shield
                    className="mt-1 text-blue-700"
                    size={20}
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#041936]">
                      Password Protection
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Your account uses password-based authentication.
                      Never share your login credentials.
                    </p>
                  </div>

                </div>

              </div>

              <button
                type="button"
                onClick={() => setActiveTab("password")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#041936] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <LockKeyhole size={17} />
                Change Password
              </button>

            </div>
          )}

        </div>
      </div>

      {/* FOOTER NOTE */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">

        <CheckCircle2
          className="mt-0.5 shrink-0 text-emerald-600"
          size={19}
        />

        <p className="text-xs leading-5 text-slate-500">
          Keep your account information updated. Your profile and password
          changes are saved securely through the eRakshak backend.
        </p>

      </div>

    </section>
  );
}

export default Settings;
