
import React, { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";

import API from "../api/axios";

const complaintsPerPage = 7;

const statusStyle = {
  Submitted: "bg-blue-50 text-blue-700",
  Pending: "bg-amber-50 text-amber-700",
  Processing: "bg-indigo-50 text-indigo-700",
  "Under Processing": "bg-indigo-50 text-indigo-700",
  "Under Investigation": "bg-purple-50 text-purple-700",
  "Under Working": "bg-orange-50 text-orange-700",
  "Under Review": "bg-indigo-50 text-indigo-700",
  Verified: "bg-emerald-50 text-emerald-700",
  Resolved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
};

function DetailRow({ label, value }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm text-slate-700">
        {value || "—"}
      </p>
    </div>
  );
}

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // --------------------------------------------------
  // FETCH CITIZEN COMPLAINTS
  // --------------------------------------------------

  const fetchMyComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/complaints/my");

      setComplaints(
        Array.isArray(response.data?.complaints)
          ? response.data.complaints
          : []
      );
    } catch (err) {
      console.error(
        "Fetch complaints error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load your submitted complaints."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyComplaints();
  }, [fetchMyComplaints]);

  // --------------------------------------------------
  // FETCH ONE COMPLAINT DETAILS
  // --------------------------------------------------

  const handleViewDetails = async (complaintId) => {
    try {
      setLoadingDetails(true);
      setDetailsError("");
      setSelectedComplaint(null);

      const response = await API.get(
        `/complaints/${complaintId}`
      );

      if (!response.data?.complaint) {
        throw new Error("Complaint details not found.");
      }

      setSelectedComplaint(response.data.complaint);
    } catch (err) {
      console.error("Complaint details error:", err);

      setDetailsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load complaint details."
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  const filteredComplaints = complaints.filter((item) => {
    const category =
      item.category?.subcategory ||
      item.category?.category ||
      "";

    const complaintNo = item.complaintNo || "";

    const query = search.toLowerCase();

    return (
      complaintNo.toLowerCase().includes(query) ||
      category.toLowerCase().includes(query) ||
      String(item.status || "").toLowerCase().includes(query)
    );
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const totalPages = Math.ceil(
    filteredComplaints.length / complaintsPerPage
  );

  const startIndex = (currentPage - 1) * complaintsPerPage;
  const endIndex = startIndex + complaintsPerPage;

  const currentComplaints = filteredComplaints.slice(
    startIndex,
    endIndex
  );

  return (
    <section>
      {/* PAGE HEADING */}

      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          CITIZEN PORTAL / RECORDS
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          My Complaints
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View your submitted complaints and track their latest status.
        </p>
      </div>

      {/* MAIN CARD */}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#041936]">
              Submitted Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {complaints.length} complaint(s) associated with your account
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={17} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaint or category"
                className="w-full py-2.5 text-sm outline-none sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={fetchMyComplaints}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="py-14 text-center">
            <p className="text-sm text-slate-500">
              Loading your submitted complaints...
            </p>
          </div>
        ) : error ? (
          <div className="py-14 text-center">
            <FileText
              size={38}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-red-600">
              Unable to load complaints
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchMyComplaints}
              className="mt-4 rounded-lg bg-[#041936] px-5 py-2 text-sm font-semibold text-white hover:bg-[#092951]"
            >
              Try Again
            </button>
          </div>
        ) : filteredComplaints.length > 0 ? (
          <>
            {/* TABLE */}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-4">
                      Complaint ID
                    </th>

                    <th className="px-4 py-4">
                      Category
                    </th>

                    <th className="px-4 py-4">
                      Date
                    </th>

                    <th className="px-4 py-4">
                      Status
                    </th>

                    <th className="px-4 py-4">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {currentComplaints.map((item) => (
                    <tr
                      key={item._id || item.complaintNo}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 text-sm font-semibold text-blue-800">
                        {item.complaintNo || "—"}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.category?.subcategory ||
                          item.category?.category ||
                          "General Complaint"}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-500">
                        {item.submittedAt
                          ? new Date(
                              item.submittedAt
                            ).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyle[item.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.status || "Submitted"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleViewDetails(item._id)
                          }
                          className="flex items-center gap-2 rounded-lg bg-[#041936] px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}

            {totalPages > 1 && (
              <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-[#041936]">
                    {startIndex + 1}
                  </span>
                  {" "}to{" "}
                  <span className="font-semibold text-[#041936]">
                    {Math.min(endIndex, filteredComplaints.length)}
                  </span>
                  {" "}of{" "}
                  <span className="font-semibold text-[#041936]">
                    {filteredComplaints.length}
                  </span>
                  {" "}complaints
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.max(prev - 1, 1)
                      )
                    }
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold ${
                        currentPage === page
                          ? "bg-[#041936] text-white"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(prev + 1, totalPages)
                      )
                    }
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-14 text-center">
            <FileText
              size={38}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-[#041936]">
              {search
                ? "No matching complaints"
                : "No complaints submitted yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try searching with another complaint number or category."
                : "Your submitted complaints will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* COMPLAINT DETAILS MODAL */}

      {(selectedComplaint || loadingDetails || detailsError) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-[#041936]">
                  Complaint Details
                </h2>

                {selectedComplaint && (
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedComplaint.complaintNo}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(null);
                  setDetailsError("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-7">
              {loadingDetails ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Loading complaint details...
                </p>
              ) : detailsError ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-red-600">
                    {detailsError}
                  </p>

                  <button
                    type="button"
                    onClick={() => setDetailsError("")}
                    className="mt-4 text-sm font-semibold text-slate-600 underline"
                  >
                    Close
                  </button>
                </div>
              ) : selectedComplaint ? (
                <>
                  {/* CURRENT STATUS */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Current Complaint Status
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                        statusStyle[selectedComplaint.status] ||
                        "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {selectedComplaint.status || "Submitted"}
                    </span>

                    <p className="mt-3 text-xs text-slate-500">
                      Submitted:{" "}
                      {selectedComplaint.submittedAt
                        ? new Date(
                            selectedComplaint.submittedAt
                          ).toLocaleString("en-IN")
                        : "—"}
                    </p>
                  </div>

                  {/* ADMIN REMARKS */}

                  <h3 className="mb-3 mt-6 font-bold text-[#041936]">
                    Admin Remarks
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    {selectedComplaint.adminRemarks ? (
                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {selectedComplaint.adminRemarks}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-400">
                        No remarks have been added yet.
                      </p>
                    )}
                  </div>

                  {/* CATEGORY */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Complaint Information
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    <DetailRow
                      label="Complaint Number"
                      value={selectedComplaint.complaintNo}
                    />

                    <DetailRow
                      label="Category"
                      value={selectedComplaint.category?.category}
                    />

                    <DetailRow
                      label="Subcategory"
                      value={selectedComplaint.category?.subcategory}
                    />

                    <DetailRow
                      label="Other Details"
                      value={selectedComplaint.category?.otherSubcategory}
                    />
                  </div>

                  {/* INCIDENT */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Incident Details
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <DetailRow
                        label="Date"
                        value={selectedComplaint.incident?.date}
                      />

                      <DetailRow
                        label="Time"
                        value={selectedComplaint.incident?.time}
                      />

                      <DetailRow
                        label="State"
                        value={selectedComplaint.incident?.state}
                      />

                      <DetailRow
                        label="District"
                        value={selectedComplaint.incident?.district}
                      />

                      <DetailRow
                        label="Area"
                        value={selectedComplaint.incident?.area}
                      />

                      <DetailRow
                        label="PIN Code"
                        value={selectedComplaint.incident?.pincode}
                      />
                    </div>

                    <DetailRow
                      label="Address"
                      value={selectedComplaint.incident?.address}
                    />

                    <DetailRow
                      label="Description"
                      value={selectedComplaint.incident?.description}
                    />
                  </div>

                  {/* COMPLAINANT */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Complainant Details
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    <DetailRow
                      label="Name"
                      value={selectedComplaint.complainant?.name}
                    />

                    <DetailRow
                      label="Mobile"
                      value={selectedComplaint.complainant?.mobile}
                    />

                    <DetailRow
                      label="Email"
                      value={selectedComplaint.complainant?.email}
                    />

                    <DetailRow
                      label="Address"
                      value={selectedComplaint.complainant?.address}
                    />

                    {selectedComplaint.complainant?.onBehalf && (
                      <>
                        <DetailRow
                          label="Victim Name"
                          value={selectedComplaint.complainant?.victimName}
                        />

                        <DetailRow
                          label="Victim Mobile"
                          value={selectedComplaint.complainant?.victimMobile}
                        />
                      </>
                    )}
                  </div>

                  {/* EVIDENCE */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Uploaded Evidence
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    {selectedComplaint.evidence?.length > 0 ? (
                      selectedComplaint.evidence.map((file, index) => (
                        <div
                          key={file._id || index}
                          className="mb-3 flex items-center gap-3 rounded-lg bg-slate-50 p-3 last:mb-0"
                        >
                          <FileText
                            size={20}
                            className="shrink-0 text-emerald-700"
                          />

                          <div className="min-w-0">
                            <p className="break-all text-sm font-medium text-slate-700">
                              {file.name}
                            </p>

                            <p className="text-xs text-slate-400">
                              {file.type || "File"}
                              {file.size
                                ? ` • ${(file.size / 1024).toFixed(1)} KB`
                                : ""}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No evidence files uploaded.
                      </p>
                    )}
                  </div>

                  {/* STATUS HISTORY */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Status History
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">
                    {selectedComplaint.statusHistory?.length > 0 ? (
                      [...selectedComplaint.statusHistory]
                        .reverse()
                        .map((history, index) => (
                          <div
                            key={history._id || index}
                            className="mb-4 border-l-2 border-emerald-500 pl-4 last:mb-0"
                          >
                            <p className="text-sm font-semibold text-[#041936]">
                              {history.status}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {history.date
                                ? new Date(history.date).toLocaleString(
                                    "en-IN"
                                  )
                                : "—"}
                            </p>

                            {history.note && (
                              <p className="mt-2 text-sm text-slate-600">
                                {history.note}
                              </p>
                            )}
                          </div>
                        ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No status history available.
                      </p>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default MyComplaints;
