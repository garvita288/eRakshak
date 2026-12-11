
import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowRight,
  FileText,
  Fingerprint,
  Clock3,
} from "lucide-react";

function MainPage() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#f3faf7] via-white to-[#eef5ff]">

      {/* Background decoration */}
      <div className="absolute -right-32 -top-24 h-80 w-80 rounded-full bg-emerald-100/40 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-100/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-5 px-6 pb-12 pt-7 sm:px-10 lg:min-h-[590px] lg:grid-cols-2 lg:gap-4 lg:px-12 lg:py-10">

        {/* LEFT CONTENT */}
        <div className="flex flex-col justify-center text-center lg:text-left">

          {/* Brand label */}
          <div className="mb-5 flex justify-center lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-blue-900/12 text-blue-800 px-4 py-2 text-xs font-medium tracking-wide">

              <ShieldCheck size={16} />

              <span className="font-brand">
                eRakshak
              </span>

              <span className="text-blue-900/100">•</span>

              Justice Made Digital

            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl font-semibold leading-[1.2] tracking-tight text-[#102747] sm:text-4xl lg:text-[44px] xl:text-[48px]">

            Your Safety, Our Priority.

            <span className="mt-1 block font-medium text-blue-900/100">
              Just a Click Away.
            </span>

          </h1>

          {/* Subheading */}
          <h2 className="font-subheading mt-5 text-base font-semibold leading-relaxed text-[#173b60] sm:text-lg lg:text-xl">

            Smarter Reporting. Secure Authentication.

            <span className="text-blue-900/100 font-bold">
              {" "}Faster Action.
            </span>

          </h2>

          {/* Description */}
          <p className="mt-3 max-w-lg text-sm font-normal leading-7 text-slate-600 sm:text-[15px]">

            Report incidents effortlessly through OCR-powered forms
            and Aadhaar-based identity verification.

          </p>

          {/* Buttons */}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">

            <Link
              to="/login"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#0868f7] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-100 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
            >
              <FileText size={18} />

              File FIR Now

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#services"
              className="inline-flex items-center justify-center rounded-xl border border-[#173b60] bg-white/80 px-7 py-3.5 text-sm font-semibold text-[#173b60] transition-all duration-300 hover:bg-[#173b60] hover:text-white"
            >
              Know More
            </a>

          </div>

          {/* Trust Points */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm lg:justify-start">

            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-emerald-600" />
              Secure & Reliable
            </div>

            <div className="flex items-center gap-2">
              <Fingerprint size={17} className="text-emerald-600" />
              Identity Verified
            </div>

            <div className="flex items-center gap-2">
              <Clock3 size={17} className="text-emerald-600" />
              24/7 Access
            </div>

          </div>

        </div>

        {/* RIGHT HERO IMAGE */}
        <div className="relative flex w-full items-center justify-center lg:justify-end">

          <div className="absolute h-[75%] w-[85%] rounded-full bg-emerald-100/50 blur-3xl" />

          <img
            src="/images/eRakshak Digital Justice Station.png"
            alt="eRakshak virtual police station"
            className="relative z-10 block h-auto w-full max-w-[510px] rounded-2xl object-contain"
            fetchPriority="high"
          />

        </div>

      </div>
    </section>
  );
}

export default MainPage;
