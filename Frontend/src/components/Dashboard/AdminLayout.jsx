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

  const handleMenuSelect = (menu) => {
    if (setActiveMenu) {
      setActiveMenu(menu);
    } else {
      onMenuClick?.(menu);
    }

    setMobileMenuOpen(false);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeMenu]);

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

        {/* MAIN CONTENT */}
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">

          <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            {children}
          </main>

          {/* FOOTER - SAME AS CITIZEN LAYOUT */}
          <footer className="z-10 shrink-0 border-t border-slate-200 bg-[#041936] px-5 py-3 sm:px-8 sm:py-1">
            <div className="mx-auto flex w-full max-w-[1600px] flex-row items-center justify-between gap-3">

              {/* LEFT: LOGO */}
              <div className="flex shrink-0 items-center rounded-xl bg-white px-1 py-1 shadow-sm sm:px-4">
                <img
                  src="/images/logo2.png"
                  alt="eRakshak Logo"
                  className="h-6 w-auto object-contain sm:h-12"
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

export default AdminLayout;