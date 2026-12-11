
import React from "react";
import { MapPin, CalendarDays, Clock3 } from "lucide-react";

function IncidentDetails({ details, onChange }) {
  const update = (field, value) => {
    onChange({ ...details, [field]: value });
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#041936]">
          Incident Information
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Provide the details of when and where the incident occurred.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            <CalendarDays size={15} className="mr-2 inline" />
            Incident Date *
          </label>
          <input
            type="date"
            value={details.date || ""}
            onChange={(e) => update("date", e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            <Clock3 size={15} className="mr-2 inline" />
            Approximate Incident Time *
          </label>
          <input
            type="time"
            value={details.time || ""}
            onChange={(e) => update("time", e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>State *</label>
          <input
            value={details.state || ""}
            onChange={(e) => update("state", e.target.value)}
            placeholder="Enter state"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>District *</label>
          <input
            value={details.district || ""}
            onChange={(e) => update("district", e.target.value)}
            placeholder="Enter district"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>City / Area *</label>
          <input
            value={details.area || ""}
            onChange={(e) => update("area", e.target.value)}
            placeholder="Enter city or area"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>PIN Code *</label>
          <input
            inputMode="numeric"
            maxLength={6}
            value={details.pincode || ""}
            onChange={(e) =>
              update("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="6-digit PIN code"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>
            <MapPin size={15} className="mr-2 inline" />
            Full Incident Address *
          </label>
          <input
            value={details.address || ""}
            onChange={(e) => update("address", e.target.value)}
            placeholder="House number, street, locality and nearby landmark"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Describe the Incident *</label>
          <textarea
            rows={5}
            value={details.description || ""}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Explain what happened, including relevant details..."
            className={inputClass}
            required
          />
          <p className="mt-1 text-xs text-slate-400">
            Please provide accurate information and avoid including unrelated personal details.
          </p>
        </div>
      </div>
    </div>
  );
}

export default IncidentDetails;
