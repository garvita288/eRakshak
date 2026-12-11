
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/#services" },
    { name: "About", path: "/#about" },
    { name: "How It Works", path: "/#how-it-works" },
    { name: "Contact", path: "/#contact" },
  ];

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-8">

        {/* LOGO - UNCHANGED */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <img
            src="/images/logo2.png"
            alt="eRakshak Logo"
            className="h-12 w-60 object-contain"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden flex-1 items-center justify-center gap-5 xl:gap-7 lg:flex">

          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.path}
              className="whitespace-nowrap text-sm font-semibold text-slate-600 transition-colors duration-200 hover:text-emerald-600"
            >
              {link.name}
            </a>
          ))}

        </div>

        {/* LOGIN AND REGISTER BUTTONS */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">

          <Link
            to="/login"
            className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-emerald-700 hover:shadow-md"
          >
            Login
          </Link>

          <Link
            to="/Register"
            className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-emerald-700 hover:shadow-md"
          >
            Register
          </Link>

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-600 lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </div>

      {/* MOBILE NAVIGATION */}
      {isMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-lg lg:hidden">

          <div className="flex flex-col gap-1">

            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.path}
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                {link.name}
              </a>
            ))}

            <div className="mt-2 flex gap-3">

              <Link
                to="/login"
                onClick={closeMenu}
                className="flex-1 rounded-lg bg-blue-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Login
              </Link>

              <Link
                to="/Register"
                onClick={closeMenu}
                className="flex-1 rounded-lg bg-blue-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Register
              </Link>

            </div>

          </div>
        </div>
      )}

    </nav>
  );
}

export default Navbar;
