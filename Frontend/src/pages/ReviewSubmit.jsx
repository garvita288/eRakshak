
import React from "react";
import {
  FileCheck,
  ShieldCheck,
  FileSignature,
  Paperclip,
} from "lucide-react";

function ReviewSubmit({
  data,
  onSubmit,
  isSubmitting = false,
}) {
  const Row = ({ label, value }) => {
    const displayValue =
      typeof value === "object" && value !== null
        ? value.category || value.subcategory || "Not provided"
        : value;

    return (
      <div className="flex flex-col gap-1 border-b border-slate-100 py-3 sm:flex-row sm:justify-between">
        <span className="text-sm text-slate-500">
          {label}
        </span>

        <span className="text-sm font-semibold text-slate-800 sm:max-w-[65%] sm:text-right">
          {String(displayValue || "Not provided")}
        </span>
      </div>
    );
  };

  const category = data.category || {};
  const incident = data.incident || {};
  const complainant = data.complainant || {};
  const files = data.files || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#041936]">
          Review Your Application
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Please verify all information before submitting.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-[#041936]">
          Complaint Information
        </h3>

        <Row label="Category" value={category.category} />

        <Row
          label="Subcategory"
          value={
            category.subcategoryKey === "other"
              ? category.otherSubcategory
              : category.subcategory
          }
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-[#041936]">
          Incident Details
        </h3>

        <Row label="Date" value={incident.date} />
        <Row label="Time" value={incident.time} />
        <Row label="State" value={incident.state} />
        <Row label="District" value={incident.district} />
        <Row label="Area" value={incident.area} />
        <Row label="PIN Code" value={incident.pincode} />
        <Row label="Address" value={incident.address} />
        <Row label="Description" value={incident.description} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-[#041936]">
          Complainant Information
        </h3>

        <Row label="Name" value={complainant.name} />
        <Row label="Mobile" value={complainant.mobile} />
        <Row label="Email" value={complainant.email} />
        <Row label="Address" value={complainant.address} />

        <Row
          label="Filing on behalf of someone"
          value={complainant.onBehalf ? "Yes" : "No"}
        />

        {complainant.onBehalf && (
          <>
            <Row
              label="Victim's Name"
              value={complainant.victimName}
            />

            <Row
              label="Victim's Mobile"
              value={complainant.victimMobile}
            />
          </>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-[#041936]">
          Evidence & Verification
        </h3>

        <div className="mt-4 flex items-center gap-3 text-sm text-slate-600">
          <Paperclip size={19} />

          {files.length} evidence file(s) selected
        </div>

        <div className="mt-4 flex items-center gap-3 text-sm">
          <ShieldCheck
            className="text-emerald-700"
            size={19}
          />

          Identity demo verification:

          <strong className="text-emerald-700">
            {data.verified ? "Completed" : "Not completed"}
          </strong>
        </div>

        <div className="mt-3 flex items-center gap-3 text-sm">
          <FileSignature
            className="text-emerald-700"
            size={19}
          />

          Digital signature demo:

          <strong className="text-emerald-700">
            {data.signed ? "Confirmed" : "Not confirmed"}
          </strong>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm leading-6 text-amber-900">
          By submitting, you confirm that the information
          provided is accurate to the best of your knowledge.
          This academic demonstration does not submit an
          official FIR to a police authority.
        </p>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FileCheck size={20} />

        {isSubmitting
          ? "Submitting Complaint..."
          : "Submit Complaint Application"}
      </button>
    </div>
  );
}

export default ReviewSubmit;
