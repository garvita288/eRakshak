
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ScanText,
  ArrowRight,
  Info,
} from "lucide-react";

function IdentityVerificationPage() {
  const navigate = useNavigate();

  return (
    <section className="mx-auto w-full max-w-6xl">

      {/* PAGE HEADER */}

      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / SECURITY
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          Identity Verification
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Upload a sample document and extract information using OCR.
        </p>
      </div>

      {/* INFORMATION NOTICE */}

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <Info
          className="mt-1 shrink-0 text-amber-700"
          size={23}
        />

        <div>
          <h3 className="font-semibold text-[#041936]">
            Academic Demonstration Only
          </h3>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            This feature demonstrates text extraction from sample,
            non-sensitive documents. Do not upload real Aadhaar
            documents or biometric information.
          </p>
        </div>
      </div>

      {/* DOCUMENT OCR CARD */}

      <div className="grid gap-5 sm:grid-cols-2">

        <button
          type="button"
          onClick={() => navigate("/ocr-verification")}
          className="group rounded-2xl border border-emerald-400 bg-emerald-50/70 p-7 text-left shadow-sm ring-2 ring-emerald-100 transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-4 text-blue-800">
            <ScanText size={30} />
          </div>

          <h2 className="text-xl font-bold text-[#041936]">
            Document OCR
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Upload a sample document image and extract Hindi
            and English text using Optical Character Recognition.
          </p>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-700">
              Open OCR Verification
            </span>

            <ArrowRight
              size={20}
              className="text-emerald-700 transition-transform group-hover:translate-x-1"
            />
          </div>
        </button>

      </div>

      {/* FOOTNOTE */}

      <div className="mt-7 rounded-xl border border-slate-100 bg-white p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck
            size={22}
            className="mt-1 shrink-0 text-emerald-700"
          />

          <div>
            <h3 className="font-semibold text-[#041936]">
              Secure Document Processing
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              OCR results are associated with the logged-in citizen
              and stored in the eRakshak database for demonstration
              and record management purposes.
            </p>
          </div>
        </div>
      </div>

    </section>
  );
}

export default IdentityVerificationPage;
