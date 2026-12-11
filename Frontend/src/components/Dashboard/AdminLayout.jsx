
import React, { useState, useEffect } from "react";
import DashboardNavbar from "./DashboardNavbar";
import AdminSidebar from "./AdminSidebar";

function AdminLayout({
  admin,
  children,
  onLogout,
  onMenuClick,
  activeMenu,
  setActiveMenu,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Use the parent state setter, with onMenuClick as fallback
  const handleMenuSelect = (menu) => {
    if (setActiveMenu) {
      setActiveMenu(menu);
    } else {
      onMenuClick?.(menu);
    }

    setMobileMenuOpen(false);
  };

  // Close mobile sidebar when menu changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeMenu]);

  // Close mobile sidebar using Escape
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
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f4f8fc]">

      {/* FIXED NAVBAR */}
      <header className="relative z-50 shrink-0">
        <DashboardNavbar
          admin={admin}
          onLogout={onLogout}
          isAdmin={true}
          onMenuClick={() => setMobileMenuOpen(true)}
        />
      </header>

      {/* SIDEBAR + MAIN CONTENT */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">

        {/* DESKTOP SIDEBAR */}
        <aside className="hidden h-full w-64 shrink-0 overflow-hidden md:block">
          <AdminSidebar
            activeMenu={activeMenu}
            setActiveMenu={handleMenuSelect}
            handleLogout={onLogout}
          />
        </aside>

        {/* MOBILE BACKDROP */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-[60] bg-black/50 md:hidden"
          />
        )}

        {/* MOBILE SIDEBAR */}
        <aside
          className={`fixed bottom-0 left-0 top-[82px] z-[70] w-[min(290px,85vw)] overflow-hidden transition-transform duration-300 ease-in-out md:hidden ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
          aria-hidden={!mobileMenuOpen}
        >
          <AdminSidebar
            activeMenu={activeMenu}
            setActiveMenu={handleMenuSelect}
            handleLogout={onLogout}
            onClose={closeMobileMenu}
          />
        </aside>

        {/* WHITE CONTENT AREA + FOOTER */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#f4f8fc]">

          {/* ONLY WHITE CONTENT SCROLLS */}
          <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
            <div className="mx-auto min-h-full w-full max-w-[1800px] p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </main>

          {/* FOOTER */}
          <footer className="z-10 shrink-0 border-t border-slate-200 bg-[#041936] px-5 py-3 sm:px-8 sm:py-1">
            <div className="flex min-h-[76px] flex-col items-center justify-between gap-4 sm:flex-row">

              <div className="shrink-0 rounded-xl bg-white px-4 py-2 shadow-sm">
                <img
                  src="/images/logo2.png"
                  alt="eRakshak Logo"
                  className="h-11 w-auto object-contain sm:h-12"
                />
              </div>

              <p className="text-center text-xs text-slate-400 sm:text-right">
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

export default AdminLayout;
