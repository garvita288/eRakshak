
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Menu,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess } from "../../utils/toast";
import { useConfirmPopup } from "../common/ConfirmPopup";

function DashboardNavbar({ onMenuClick }) {
  const navigate = useNavigate();

  const { confirm, confirmPopup } = useConfirmPopup();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCurrentUser = async () => {
      try {
        const response = await API.get("/auth/me");
        const currentUser = response.data.user || response.data;

        if (isMounted) setUser(currentUser);
      } catch (error) {
        console.error("Profile error:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("erakshakToken");
          localStorage.removeItem("erakshakCurrentUser");

          navigate("/login", { replace: true });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCurrentUser();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const isAdmin =
    String(user?.role || "").toLowerCase() === "admin";

  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "Citizen";

  const handleLogout = async () => {
    setDropdownOpen(false);

    const confirmed = await confirm({
      title: "Confirm Logout",
      message: "Are you sure you want to logout?",
      confirmText: "Yes, Logout",
      cancelText: "Cancel",
      variant: "danger",
    });

    if (!confirmed) return;

    localStorage.removeItem("erakshakToken");
    localStorage.removeItem("erakshakCurrentUser");

    showSuccess("Logged out successfully!");

    navigate("/login", { replace: true });
  };

  const handleDashboardNavigation = () => {
    setDropdownOpen(false);
    navigate(isAdmin ? "/admin" : "/dashboard");
  };

  const handleSettingsNavigation = () => {
    setDropdownOpen(false);
    navigate("/settings");
  };

  return (
    <>
      <header className="relative z-50 flex h-[72px] w-full items-center justify-between border-b border-slate-200 bg-white px-3 shadow-sm sm:px-5">

        {/* LEFT SECTION */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">

          {/* MOBILE HAMBURGER */}
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#041936] transition hover:bg-slate-100 md:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={26} />
          </button>

          {/* LOGO */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex min-w-0 cursor-pointer items-center rounded-lg transition hover:opacity-80"
            aria-label="Go to eRakshak home page"
          >
            <img
              src="/images/logo2.png"
              alt="eRakshak"
              className="h-10 w-auto max-w-[145px] object-contain sm:h-12 sm:max-w-[180px]"
            />
          </button>
        </div>

        {/* PROFILE SECTION */}
        <div className="relative flex shrink-0 items-center">

          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2 text-left outline-none sm:gap-3"
            aria-expanded={dropdownOpen}
            aria-label="Open profile menu"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 sm:h-12 sm:w-12">
              <User size={25} className="text-blue-900" />
            </div>

            <div className="hidden sm:block">
              <h3 className="max-w-[180px] truncate text-sm font-semibold text-gray-800">
                {loading ? "Loading..." : fullName}
              </h3>

              <p className="text-xs text-gray-500">
                {loading
                  ? "Fetching profile..."
                  : isAdmin
                    ? "Administrator"
                    : "Citizen Account"}
              </p>
            </div>

            <ChevronDown
              size={19}
              className={`text-gray-500 transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* DROPDOWN */}
          {dropdownOpen && (
            <>
              <button
                type="button"
                aria-label="Close profile menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setDropdownOpen(false)}
              />

              <div className="absolute right-0 top-full z-50 mt-3 w-[min(270px,calc(100vw-24px))] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">

                <button
                  type="button"
                  onClick={handleSettingsNavigation}
                  className="w-full border-b px-4 py-4 text-left transition hover:bg-gray-50"
                >
                  <p className="font-semibold text-gray-800">
                    {fullName}
                  </p>

                  <p className="mt-1 break-all text-sm text-gray-500">
                    {user?.email || "Citizen Account"}
                  </p>

                  {isAdmin && (
                    <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Administrator
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDashboardNavigation}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/admin");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-emerald-700 transition hover:bg-emerald-50"
                  >
                    <ShieldCheck size={18} />
                    Admin Panel
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {confirmPopup}
    </>
  );
}

export default DashboardNavbar;
