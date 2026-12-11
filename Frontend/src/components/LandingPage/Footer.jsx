
import React from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

function Footer() {
  return (
    <footer className="w-full bg-[#041936] text-white">

      {/* MAIN FOOTER */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-9 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-12 lg:px-12">

        {/* BRAND SECTION */}
        <div>

          {/* WHITE LOGO BOX */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm transition hover:shadow-md"
          >
            <img
              src="/images/logo2.png"
              alt="eRakshak Logo"
              className="h-12 w-50 shrink-0 object-contain"
            />

          </Link>

          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-300">
            Empowering citizens with accessible, secure and
            technology-driven police services. Bringing police
            services closer to every citizen.
          </p>

          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-emerald-400">
            <ShieldCheck size={16} />
            <span>Secure Digital Police Services</span>
          </div>

        </div>

        {/* QUICK LINKS */}
        <div>
          <h3 className="mb-5 text-base font-semibold text-white">
            Quick Links
          </h3>

          <div className="flex flex-col gap-3 text-sm text-slate-300">

            <Link
              to="/"
              className="transition hover:translate-x-1 hover:text-emerald-400"
            >
              Home
            </Link>

            <a
              href="/#services"
              className="transition hover:translate-x-1 hover:text-emerald-400"
            >
              Services
            </a>

            <a
              href="/#about"
              className="transition hover:translate-x-1 hover:text-emerald-400"
            >
              About Us
            </a>

            <a
              href="/#how-it-works"
              className="transition hover:translate-x-1 hover:text-emerald-400"
            >
              How It Works
            </a>

            <a
              href="/#contact"
              className="transition hover:translate-x-1 hover:text-emerald-400"
            >
              Contact
            </a>

          </div>
        </div>

        {/* CONTACT INFORMATION */}
        <div>
          <h3 className="mb-5 text-base font-semibold text-white">
            Contact Us
          </h3>

          <div className="space-y-4 text-sm text-slate-300">

            <a
              href="mailto:support@erakshak.in"
              className="flex items-center gap-3 transition hover:text-emerald-400"
            >
              <Mail size={17} className="shrink-0 text-emerald-400" />
              <span>support@erakshak.in</span>
            </a>

            <a
              href="tel:+919876543210"
              className="flex items-center gap-3 transition hover:text-emerald-400"
            >
              <Phone size={17} className="shrink-0 text-emerald-400" />
              <span>+91 98765 43210</span>
            </a>

            <div className="flex items-center gap-3">
              <MapPin size={17} className="shrink-0 text-emerald-400" />
              <span>India</span>
            </div>

          </div>
        </div>

        {/* CONNECT SECTION */}
        <div>
          <h3 className="mb-5 text-base font-semibold text-white">
            Stay Connected
          </h3>

          <p className="text-sm leading-6 text-slate-300">
            Stay connected with eRakshak for updates, information
            and announcements about digital police services.
          </p>

          <a
            href="/#services"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            Explore Our Services
            <ArrowUpRight size={17} />
          </a>

          <div className="mt-6 h-1 w-14 rounded-full bg-emerald-500" />
        </div>

      </div>

      {/* DISCLAIMER */}
      <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-8 lg:px-12">

        <div className="rounded-lg border border-blue-900/70 bg-[#092448] px-4 py-4 sm:px-5">

          <p className="text-xs leading-6 text-slate-300 sm:text-sm">
            <strong className="font-semibold text-emerald-400">
              Disclaimer:
            </strong>{" "}
            eRakshak is an academic demonstration project. It is not
            affiliated with any government department, police authority,
            UIDAI or official FIR database. All displayed records and
            statistics are fictional demo data.
          </p>

        </div>

      </div>

      {/* COPYRIGHT SECTION */}
      <div className="border-t border-blue-900/80 px-5 py-5 text-center text-xs leading-6 text-slate-400 sm:text-sm">

        <p>
          © 2026{" "}
          <span className="font-semibold text-emerald-400">
            eRakshak
          </span>
          . All Rights Reserved.
        </p>

        <p className="mt-1">
          Empowering a Safer Society
        </p>

      </div>

    </footer>
  );
}

export default Footer;
