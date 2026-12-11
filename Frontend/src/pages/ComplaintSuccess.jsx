
import React from "react";
import {
  CheckCircle2,
  Copy,
  ArrowLeft,
} from "lucide-react";

import {
  showSuccess,
  showError,
} from "../utils/toast";

function ComplaintSuccess({ complaint, onBack }) {
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(
        String(complaint.complaintNo || "")
      );

      showSuccess(
        "Complaint number copied successfully!"
      );
    } catch {
      showError(
        `Unable to copy. Complaint Number: ${
          complaint.complaintNo || "Not available"
        }`
      );
    }
  };

  const categoryName =
    typeof complaint.category === "object"
      ? complaint.category?.category || "Not provided"
      : complaint.category || "Not provided";

  const submittedDate = complaint.submittedAt
    ? new Date(complaint.submittedAt).toLocaleString()
    : "Not available";

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={46} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-[#041936]">
          Application Submitted!
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Your complaint application has been recorded
          in the eRakshak demo system. Save your reference
          number to track the application.
        </p>

        <div className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Complaint Reference Number
          </p>

          <p className="mt-3 break-all text-2xl font-bold tracking-wide text-[#041936]">
            {complaint.complaintNo || "Not available"}
          </p>

          <button
            type="button"
            onClick={copyNumber}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm hover:bg-emerald-100"
          >
            <Copy size={16} />
            Copy Number
          </button>
        </div>

        <div className="mt-6 space-y-3 text-left">
          <div className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm">
            <span className="text-slate-500">
              Category
            </span>

            <strong className="text-slate-800">
              {categoryName}
            </strong>
          </div>

          <div className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm">
            <span className="text-slate-500">
              Submission Date
            </span>

            <strong className="text-slate-800">
              {submittedDate}
            </strong>
          </div>

          <div className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm">
            <span className="text-slate-500">
              Current Status
            </span>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Submitted
            </span>
          </div>
        </div>

        <div className="mt-7 rounded-lg bg-blue-50 p-4 text-left text-xs leading-5 text-blue-900">
          This is an acknowledgement from the eRakshak
          academic demonstration system, not an official
          FIR registration receipt.
        </div>

        <button
          type="button"
          onClick={onBack}
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#041936] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <ArrowLeft size={17} />
          File Another FIR
        </button>
      </div>
    </div>
  );
}

export default ComplaintSuccess;
