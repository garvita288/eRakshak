
import React from "react";
import { UserRound, Phone, Mail, MapPin } from "lucide-react";

function ComplainantDetails({ details, onChange }) {
  const update = (field, value) => {
    onChange({ ...details, [field]: value });
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#041936]">
          Complainant Information
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Enter the details of the person submitting this complaint.
        </p>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm leading-6 text-blue-900">
          Please provide accurate contact information so that updates regarding the complaint can be communicated.
        </p>
      </div>

      <div>
        <label className={labelClass}>
          Are you filing this complaint on behalf of someone else?
        </label>
        <div className="flex flex-wrap gap-5">
          {["No", "Yes"].map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="radio"
                name="onBehalf"
                checked={details.onBehalf === option}
                onChange={() => update("onBehalf", option)}
                className="accent-emerald-600"
              />
              {option}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            <UserRound size={15} className="mr-2 inline" />
            Full Name *
          </label>
          <input
            value={details.name || ""}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Enter full name"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            <Phone size={15} className="mr-2 inline" />
            Mobile Number *
          </label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={details.mobile || ""}
            onChange={(e) =>
              update("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile number"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>
            <Mail size={15} className="mr-2 inline" />
            Email Address
          </label>
          <input
            type="email"
            value={details.email || ""}
            onChange={(e) => update("email", e.target.value)}
            placeholder="example@email.com"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>
            <MapPin size={15} className="mr-2 inline" />
            Residential Address *
          </label>
          <textarea
            rows={3}
            value={details.address || ""}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Enter complete residential address"
            className={inputClass}
          />
        </div>

        {details.onBehalf === "Yes" && (
          <>
            <div>
              <label className={labelClass}>Victim's Full Name *</label>
              <input
                value={details.victimName || ""}
                onChange={(e) => update("victimName", e.target.value)}
                placeholder="Enter victim's name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Victim's Contact Number</label>
              <input
                inputMode="numeric"
                maxLength={10}
                value={details.victimMobile || ""}
                onChange={(e) =>
                  update("victimMobile", e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="10-digit number"
                className={inputClass}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ComplainantDetails;
