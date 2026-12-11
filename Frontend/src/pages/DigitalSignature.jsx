
import React from "react";
import {
  ShieldCheck,
  FileCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

function DigitalSignature({ signed, onChange }) {
  const declarationText =
    "I hereby declare that the information and details provided in this complaint are true and genuine to the best of my knowledge and belief. I understand that providing false or misleading information may attract legal consequences. I voluntarily submit this complaint and authorize eRakshak to process the information provided.";

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <ShieldCheck size={26} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-[#041936]">
            Declaration and Consent
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Please read the declaration carefully and confirm
            that the information submitted in your complaint is
            genuine.
          </p>
        </div>
      </div>

      {/* Declaration Card */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[#041936]">
          <FileCheck size={20} className="text-emerald-700" />

          <h4 className="font-bold">
            Applicant Declaration
          </h4>
        </div>

        <p className="mt-4 text-sm leading-7 text-slate-600">
          {declarationText}
        </p>
      </div>

      {/* Checkbox */}
      <label
        className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition ${
          signed
            ? "border-emerald-300 bg-emerald-50"
            : "border-slate-200 bg-white hover:border-emerald-300"
        }`}
      >
        <input
          type="checkbox"
          checked={signed}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
        />

        <span className="text-sm leading-7 text-[#041936]">
          <span className="font-bold">
            I agree and confirm that:
          </span>{" "}
          I have read and understood the declaration above.
          I confirm that the information provided by me is
          correct and genuine to the best of my knowledge.
          I voluntarily provide this electronic declaration
          as my consent for submitting this complaint.
        </span>
      </label>

      {/* Status */}
      {signed ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2
            size={21}
            className="shrink-0 text-emerald-700"
          />

          <div>
            <p className="text-sm font-bold text-emerald-800">
              Declaration Accepted
            </p>

            <p className="mt-1 text-xs text-emerald-700">
              Your consent has been recorded. You can continue
              to review your complaint.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <p className="text-sm leading-6 text-amber-800">
            Please tick the declaration checkbox above to
            confirm your consent and continue.
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs leading-5 text-slate-400">
        This electronic declaration records your consent within
        the eRakshak academic demonstration project. It is not
        a cryptographically verified digital signature.
      </p>
    </div>
  );
}

export default DigitalSignature;
