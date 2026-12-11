
import React, { useState } from "react";
import {
  Search,
  FileSearch,
  RefreshCw,
  Clock,
  MapPin,
  FileText,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";

import API from "../api/axios";

const getStatusStyle = (status) => {
  const styles = {
    Submitted: "bg-blue-50 text-blue-700 border-blue-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "Under Investigation":
      "bg-purple-50 text-purple-700 border-purple-200",
    "Under Working": "bg-orange-50 text-orange-700 border-orange-200",
    Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    styles[status] ||
    "bg-slate-100 text-slate-700 border-slate-200"
  );
};

const hasValue = (value) => {
  if (value === null || value === undefined) return false;

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  return true;
};

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getCategory = (category) => {
  if (!category) return "";

  if (typeof category === "string") return category;

  return (
    category.subcategory ||
    category.category ||
    ""
  );
};

// Reusable information card.
// Completely hides the card if its value is empty.
function InfoItem({ label, value, icon: Icon }) {
  if (!hasValue(value)) return null;

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4">
      {Icon ? (
        <div className="mb-2 flex items-center gap-2 text-slate-400">
          <Icon size={16} />
          <span className="text-xs font-semibold uppercase tracking-wide">
            {label}
          </span>
        </div>
      ) : (
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>
      )}

      <p className="mt-1 break-words text-sm font-semibold text-[#041936]">
        {value}
      </p>
    </div>
  );
}

function TrackComplaint() {
  const [complaintNo, setComplaintNo] = useState("");
  const [complaint, setComplaint] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e?.preventDefault();

    const searchNumber = complaintNo.trim();

    if (!searchNumber) {
      setError("Please enter your complaint number.");
      setComplaint(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setComplaint(null);

      const response = await API.get(
        `/complaints/track/${encodeURIComponent(searchNumber)}`
      );

      if (!response.data?.success || !response.data?.complaint) {
        throw new Error(
          response.data?.message ||
            "Unable to find complaint details."
        );
      }

      setComplaint(response.data.complaint);
    } catch (err) {
      console.error("Track complaint error:", err);

      setComplaint(null);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to track complaint. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const citizenName = [
    complaint?.userId?.firstName,
    complaint?.userId?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const complainantName =
    complaint?.complainant?.name ||
    complaint?.complainantName ||
    citizenName;

  const incident = complaint?.incident || {};

  const categoryName = getCategory(complaint?.category);
  const submissionDate = formatDate(complaint?.submittedAt);

  const statusHistory = [
    ...(complaint?.statusHistory || []),
  ].sort(
    (a, b) =>
      new Date(b.date || 0).getTime() -
      new Date(a.date || 0).getTime()
  );

  const hasComplaintInformation = Boolean(
    complaint?.complaintNo ||
    categoryName ||
    submissionDate ||
    hasValue(complainantName) ||
    hasValue(incident.district) ||
    hasValue(incident.state)
  );

  const hasIncidentInformation = Boolean(
    hasValue(incident.date) ||
    hasValue(incident.time) ||
    hasValue(incident.area) ||
    hasValue(incident.pincode) ||
    hasValue(incident.address) ||
    hasValue(incident.description)
  );

  return (
    <section className="min-h-[calc(100vh-72px)] w-full bg-[#f4f8fc] px-4 py-8 sm:px-7 lg:px-10">
      <div className="mx-auto w-full max-w-[1250px]">

        {/* PAGE HEADING */}

        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-700">
            CITIZEN SERVICES
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#041936] sm:text-4xl">
            Track Your Complaint
          </h1>

          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            Enter your complaint number to view its latest status,
            admin remarks and complaint information.
          </p>
        </div>

        {/* SEARCH CARD */}

        <div className="mx-auto max-w-[1050px] rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-9">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50">
            <FileSearch size={37} className="text-blue-700" />
          </div>

          <h2 className="mt-7 text-center text-xl font-bold text-[#041936] sm:text-2xl">
            Complaint Status Search
          </h2>

          <p className="mt-3 text-center text-sm text-slate-500 sm:text-base">
            Search only covers complaints submitted through your account.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={complaintNo}
              onChange={(e) => setComplaintNo(e.target.value)}
              placeholder="Enter your complaint number (e.g. ER2026XXXXXXXX)"
              className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-5 py-4 text-sm text-[#041936] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-3 rounded-2xl bg-[#041936] px-8 py-4 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <RefreshCw size={19} className="animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={19} />
                  Search
                </>
              )}
            </button>
          </form>

          {/* ERROR */}

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-5">
              <AlertCircle
                size={23}
                className="mt-0.5 shrink-0 text-amber-700"
              />

              <div>
                <h3 className="font-bold text-amber-900">
                  No matching complaint found
                </h3>

                <p className="mt-1 text-sm text-amber-800">
                  {error}
                </p>
              </div>
            </div>
          )}

          {/* COMPLAINT RESULT */}

          {complaint && (
            <div className="mt-10 border-t border-slate-100 pt-8">

              {/* RESULT HEADING */}

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    COMPLAINT FOUND
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#041936] sm:text-2xl">
                    {complaint.complaintNo}
                  </h2>

                  {hasValue(submissionDate) && (
                    <p className="mt-2 text-sm text-slate-500">
                      Submitted on {submissionDate}
                    </p>
                  )}
                </div>

                <div>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${getStatusStyle(
                      complaint.status
                    )}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    {complaint.status || "Submitted"}
                  </span>
                </div>
              </div>

              {/* CURRENT STATUS */}

              <div className="mt-7 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={24}
                    className="text-emerald-700"
                  />

                  <h3 className="font-bold text-[#041936]">
                    Current Complaint Status
                  </h3>
                </div>

                <p className="mt-3 text-lg font-bold text-emerald-800">
                  {complaint.status || "Submitted"}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  This is the latest status recorded by the eRakshak
                  administration.
                </p>
              </div>

              {/* ADMIN REMARKS */}

              <div className="mt-7">
                <h3 className="mb-3 flex items-center gap-2 font-bold text-[#041936]">
                  <MessageSquare
                    size={19}
                    className="text-emerald-700"
                  />
                  Admin Remarks
                </h3>

                {complaint.adminRemarks?.trim() ? (
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                      {complaint.adminRemarks}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">
                      No remarks have been added by the admin yet.
                    </p>
                  </div>
                )}
              </div>

              {/* COMPLAINT INFORMATION */}

              {hasComplaintInformation && (
                <div className="mt-8">
                  <h3 className="mb-4 flex items-center gap-2 font-bold text-[#041936]">
                    <FileText
                      size={19}
                      className="text-emerald-700"
                    />
                    Complaint Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                      label="Complaint Number"
                      value={complaint.complaintNo}
                    />

                    <InfoItem
                      label="Category"
                      value={categoryName}
                    />

                    <InfoItem
                      label="Submission Date"
                      value={submissionDate}
                      icon={Clock}
                    />

                    <InfoItem
                      label="Complainant"
                      value={complainantName}
                      icon={User}
                    />

                    <InfoItem
                      label="District"
                      value={incident.district}
                    />

                    <InfoItem
                      label="State"
                      value={incident.state}
                    />
                  </div>
                </div>
              )}

              {/* INCIDENT INFORMATION */}

              {hasIncidentInformation && (
                <div className="mt-8">
                  <h3 className="mb-4 flex items-center gap-2 font-bold text-[#041936]">
                    <MapPin
                      size={19}
                      className="text-emerald-700"
                    />
                    Incident Information
                  </h3>

                  <div className="rounded-2xl border border-slate-100 bg-white p-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <InfoItem
                        label="Incident Date"
                        value={incident.date}
                      />

                      <InfoItem
                        label="Incident Time"
                        value={incident.time}
                      />

                      <InfoItem
                        label="Area"
                        value={incident.area}
                      />

                      <InfoItem
                        label="PIN Code"
                        value={incident.pincode}
                      />
                    </div>

                    {hasValue(incident.address) && (
                      <div className="mt-5">
                        <InfoItem
                          label="Incident Address"
                          value={incident.address}
                        />
                      </div>
                    )}

                    {hasValue(incident.description) && (
                      <div className="mt-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Incident Description
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                          {incident.description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STATUS HISTORY */}

              <div className="mt-8">
                <h3 className="mb-5 flex items-center gap-2 font-bold text-[#041936]">
                  <Clock
                    size={19}
                    className="text-emerald-700"
                  />
                  Complaint Status History
                </h3>

                {statusHistory.length > 0 ? (
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-7">
                    <div className="space-y-6">
                      {statusHistory.map((history, index) => {
                        const updatedBy = history.updatedBy;

                        const adminName = [
                          updatedBy?.firstName,
                          updatedBy?.lastName,
                        ]
                          .filter(Boolean)
                          .join(" ");

                        return (
                          <div
                            key={history._id || index}
                            className="relative flex gap-4"
                          >
                            <div className="flex flex-col items-center">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                                <CheckCircle2
                                  size={19}
                                  className="text-emerald-700"
                                />
                              </div>

                              {index !== statusHistory.length - 1 && (
                                <div className="mt-2 min-h-10 w-0.5 flex-1 bg-emerald-100" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 pb-5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-[#041936]">
                                  {history.status || "Status Updated"}
                                </p>

                                {index === 0 && (
                                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                                    LATEST
                                  </span>
                                )}
                              </div>

                              {formatDate(history.date) && (
                                <p className="mt-1 text-xs text-slate-400">
                                  {formatDate(history.date)}
                                </p>
                              )}

                              {adminName && (
                                <p className="mt-2 text-xs text-slate-500">
                                  Updated by: {adminName}
                                </p>
                              )}

                              {history.note?.trim() && (
                                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                                  <p className="text-xs font-semibold text-slate-500">
                                    Admin Remark
                                  </p>

                                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                    {history.note}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">
                      No status updates have been recorded yet.
                    </p>
                  </div>
                )}
              </div>

              {/* REFRESH */}

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSearch()}
                  disabled={loading}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-[#041936] transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh Status
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          eRakshak • Justice Made Digital
        </p>
      </div>
    </section>
  );
}

export default TrackComplaint;
