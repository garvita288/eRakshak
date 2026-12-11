
import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import DashboardNavbar from "./DashboardNavbar";
import Sidebar from "./Sidebar";

function CitizenLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close sidebar whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close sidebar using Escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#f4f8fc]">

      {/* NAVBAR */}
      <div className="relative z-50 shrink-0">
        <DashboardNavbar
          onMenuClick={() => setMobileMenuOpen(true)}
        />
      </div>

      {/* SIDEBAR + PAGE CONTENT */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">

        {/* DESKTOP SIDEBAR */}
        <aside className="hidden h-full w-60 shrink-0 md:block">
          <Sidebar />
        </aside>

        {/* MOBILE BACKDROP */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
          />
        )}

        {/* MOBILE SIDEBAR */}
        <aside
          className={`fixed bottom-0 left-0 top-[72px] z-40 w-[min(290px,85vw)] transform transition-transform duration-300 ease-in-out md:hidden ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
          aria-hidden={!mobileMenuOpen}
        >
          <Sidebar
            mobile
            onNavigate={closeMobileMenu}
          />
        </aside>

        {/* MAIN CONTENT */}
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <Outlet />
          </main>

          {/* FOOTER */}
          <footer className="z-10 shrink-0 border-t border-slate-200 bg-[#041936] px-5 py-3 sm:px-8 sm:py-1">
            <div className="mx-auto flex w-full max-w-[1600px] flex-row items-center justify-between gap-3">

              {/* LEFT: LOGO */}
              <div className="flex shrink-0 items-center rounded-xl bg-white px-3 py-2 shadow-sm sm:px-4">
                <img
                  src="/images/logo2.png"
                  alt="eRakshak Logo"
                  className="h-10 w-auto object-contain sm:h-12"
                />
              </div>

              {/* RIGHT: COPYRIGHT */}
              <p className="text-right text-[10px] leading-5 text-slate-400 sm:text-xs">
                © 2026{" "}
                <span className="font-semibold text-white">
                  eRakshak
                </span>
                . All Rights Reserved.
              </p>

            </div>
          </footer>

        </div>
      </div>
    </div>
  );
}

export default CitizenLayout;
