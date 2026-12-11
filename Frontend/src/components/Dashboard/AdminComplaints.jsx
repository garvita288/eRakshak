
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Eye,
  Search,
  RefreshCw,
  X,
  FileText,
  Save,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/toast";
import AdminOCRDocument from "./AdminOCRDocument";

const STATUSES = [
  "Pending",
  "Processing",
  "Under Investigation",
  "Under Working",
  "Resolved",
  "Rejected",
];

const PAGE_SIZE = 8;

const getDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Submitted: "bg-blue-50 text-blue-700",
    Pending: "bg-amber-50 text-amber-700",
    Processing: "bg-indigo-50 text-indigo-700",
    "Under Investigation": "bg-purple-50 text-purple-700",
    "Under Working": "bg-orange-50 text-orange-700",
    Resolved: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return styles[status] || "bg-slate-100 text-slate-600";
};

const getCategory = (category) => {
  if (!category) return "General Complaint";

  if (typeof category === "string") {
    return category;
  }

  return (
    category.subcategory ||
    category.category ||
    "General Complaint"
  );
};

function DetailRow({ label, value }) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "—"
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm text-slate-700">
        {displayValue}
      </p>
    </div>
  );
}

function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  // FETCH ALL COMPLAINTS
  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/complaints");

      setComplaints(
        Array.isArray(response.data?.complaints)
          ? response.data.complaints
          : []
      );
    } catch (err) {
      console.error("Admin complaints fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // OPEN COMPLAINT DETAILS
  const openComplaint = async (complaintId) => {
    try {
      setLoadingDetails(true);
      setSelectedComplaint(null);

      const response = await API.get(
        `/admin/complaints/${complaintId}`
      );

      const complaint = response.data?.complaint;

      if (!complaint) {
        throw new Error("Complaint details not found.");
      }

      setSelectedComplaint(complaint);
      setSelectedStatus(complaint.status || "Pending");
      setRemarks(complaint.adminRemarks || "");
    } catch (err) {
      console.error("Complaint details error:", err);

      showError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load complaint details."
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  // CLOSE DETAILS MODAL
  const closeComplaint = () => {
    if (savingStatus) return;

    setSelectedComplaint(null);
    setSelectedStatus("");
    setRemarks("");
  };

  // UPDATE COMPLAINT STATUS
  const handleStatusUpdate = async () => {
    if (!selectedComplaint?._id || !selectedStatus) {
      showError("Please select a complaint status.");
      return;
    }

    try {
      setSavingStatus(true);

      const response = await API.patch(
        `/admin/complaints/${selectedComplaint._id}/status`,
        {
          status: selectedStatus,
          remarks,
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Unable to update complaint."
        );
      }

      showSuccess(
        response.data.message ||
          "Complaint updated successfully."
      );

      await fetchComplaints();
      await openComplaint(selectedComplaint._id);
    } catch (err) {
      console.error("Complaint status update error:", err);

      showError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update complaint status."
      );
    } finally {
      setSavingStatus(false);
    }
  };

  // FILTER COMPLAINTS
  const filteredComplaints = complaints.filter((item) => {
    const citizen = item.userId || {};

    const citizenName = [
      citizen.firstName,
      citizen.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    const category = getCategory(item.category);

    const query = search.trim().toLowerCase();

    return (
      String(item.complaintNo || "")
        .toLowerCase()
        .includes(query) ||
      String(citizenName)
        .toLowerCase()
        .includes(query) ||
      String(item.complainantName || "")
        .toLowerCase()
        .includes(query) ||
      String(citizen.email || "")
        .toLowerCase()
        .includes(query) ||
      String(category)
        .toLowerCase()
        .includes(query) ||
      String(item.status || "")
        .toLowerCase()
        .includes(query)
    );
  });

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredComplaints.length / PAGE_SIZE)
  );

  const paginatedComplaints = filteredComplaints.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Keep current page valid after filtering or refreshing.
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <section className="w-full min-w-0">

      {/* PAGE HEADING */}

      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-700">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#041936] sm:text-3xl">
          Complaints Management
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View submitted complaints, review identity documents
          and update complaint status.
        </p>
      </div>

      {/* COMPLAINT LIST CARD */}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-bold text-[#041936]">
              Submitted Complaints
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredComplaints.length} complaint(s) found
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            {/* SEARCH */}

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={17} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search complaints"
                className="w-full py-2.5 text-sm outline-none sm:w-56"
              />
            </div>

            {/* REFRESH */}

            <button
              type="button"
              onClick={fetchComplaints}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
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
          <div className="py-14 text-center text-sm text-slate-500">
            Loading complaints...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchComplaints}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="py-14 text-center">
            <FileText
              size={38}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-[#041936]">
              {search
                ? "No matching complaints"
                : "No complaints submitted yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Submitted citizen complaints will appear here."}
            </p>
          </div>
        ) : (
          <>
            {/* COMPLAINT TABLE */}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">

                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-4">
                      Complaint ID
                    </th>

                    <th className="px-4 py-4">
                      Citizen
                    </th>

                    <th className="px-4 py-4">
                      Category
                    </th>

                    <th className="px-4 py-4">
                      Submitted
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

                  {paginatedComplaints.map((item) => {
                    const citizen = item.userId || {};

                    const citizenName = [
                      citizen.firstName,
                      citizen.lastName,
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-4 py-4 text-sm font-semibold text-blue-800">
                          {item.complaintNo || "—"}
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-sm font-medium text-slate-700">
                            {citizenName ||
                              item.complainantName ||
                              "—"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {citizen.email || ""}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {getCategory(item.category)}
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
                            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                              item.status
                            )}`}
                          >
                            {item.status || "Submitted"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => openComplaint(item._id)}
                            className="flex items-center gap-2 rounded-lg bg-[#041936] px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>
              </table>
            </div>

            {/* PAGINATION */}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">

              <p className="text-sm text-slate-500">
                Showing{" "}
                {Math.min(
                  (currentPage - 1) * PAGE_SIZE + 1,
                  filteredComplaints.length
                )}
                {" "}to{" "}
                {Math.min(
                  currentPage * PAGE_SIZE,
                  filteredComplaints.length
                )}
                {" "}of {filteredComplaints.length} complaints
              </p>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.max(1, page - 1)
                    )
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-sm font-semibold text-[#041936]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            </div>
          </>
        )}
      </div>

      {/* COMPLAINT DETAILS MODAL */}

      {(selectedComplaint || loadingDetails) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5">

          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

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
                onClick={closeComplaint}
                disabled={savingStatus}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={20} />
              </button>

            </div>

            {/* MODAL CONTENT */}

            <div className="overflow-y-auto p-5 sm:p-7">

              {loadingDetails ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Loading complaint details...
                </p>
              ) : selectedComplaint ? (
                <>

                  {/* CITIZEN INFORMATION */}

                  <h3 className="mb-3 font-bold text-[#041936]">
                    Citizen Information
                  </h3>

                  <div className="grid gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">

                    <DetailRow
                      label="Name"
                      value={[
                        selectedComplaint.userId?.firstName,
                        selectedComplaint.userId?.lastName,
                      ]
                        .filter(Boolean)
                        .join(" ") ||
                        selectedComplaint.complainantName}
                    />

                    <DetailRow
                      label="Email"
                      value={selectedComplaint.userId?.email}
                    />

                    <DetailRow
                      label="Mobile"
                      value={selectedComplaint.userId?.mobile}
                    />

                    <DetailRow
                      label="Complaint Number"
                      value={selectedComplaint.complaintNo}
                    />

                  </div>

                  {/* CATEGORY */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Complaint Category
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    <DetailRow
                      label="Category"
                      value={
                        typeof selectedComplaint.category === "string"
                          ? selectedComplaint.category
                          : selectedComplaint.category?.category
                      }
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

                  {/* INCIDENT DETAILS */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Incident Details
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    <div className="grid gap-3 sm:grid-cols-2">

                      <DetailRow
                        label="Incident Date"
                        value={selectedComplaint.incident?.date}
                      />

                      <DetailRow
                        label="Incident Time"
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

                  {/* COMPLAINANT DETAILS */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Complainant Details
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    <DetailRow
                      label="Complainant Name"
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

                    <DetailRow
                      label="On Behalf Of Someone"
                      value={
                        selectedComplaint.complainant?.onBehalf
                          ? "Yes"
                          : "No"
                      }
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

                  {/* UPLOADED EVIDENCE */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Uploaded Evidence
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    {selectedComplaint.evidence?.length > 0 ? (
                      <div className="space-y-3">

                        {selectedComplaint.evidence.map((file, index) => (
                          <div
                            key={file._id || index}
                            className="flex items-center gap-3 rounded-lg bg-slate-50 p-3"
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
                                {file.type || "File"}{" "}
                                {file.size
                                  ? `• ${(file.size / 1024).toFixed(1)} KB`
                                  : ""}
                              </p>

                            </div>
                          </div>
                        ))}

                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No evidence files were uploaded.
                      </p>
                    )}

                  </div>

                  {/* IDENTITY VERIFICATION */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Identity Verification
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    <DetailRow
                      label="Identity Verified"
                      value={
                        selectedComplaint.identityVerification?.verified ||
                        selectedComplaint.verified
                          ? "Yes"
                          : "No"
                      }
                    />

                    <DetailRow
                      label="OCR Record"
                      value={
                        selectedComplaint.identityVerification?.ocrRecordId
                          ?.originalName || "OCR record linked"
                      }
                    />

                    <DetailRow
                      label="OCR Status"
                      value={
                        selectedComplaint.identityVerification?.ocrRecordId
                          ?.status
                      }
                    />

                    <DetailRow
                      label="Document Type"
                      value={
                        selectedComplaint.identityVerification?.ocrRecordId
                          ?.applicantDetails?.docType
                      }
                    />

                    <DetailRow
                      label="Signature Confirmation"
                      value={
                        selectedComplaint.signed
                          ? "Confirmation recorded"
                          : "Not recorded"
                      }
                    />

                    <p className="mt-3 text-xs text-slate-400">
                      Signature confirmation is part of this academic
                      demonstration and is not a certificate-based
                      legally valid digital signature.
                    </p>

                  </div>

                  {/* PAN / AADHAAR DOCUMENT IMAGE */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    PAN / Aadhaar Verification Document
                  </h3>

                  {selectedComplaint.identityVerification?.ocrRecordId?._id ? (
                    <AdminOCRDocument
                      complaintId={selectedComplaint._id}
                      fileName={
                        selectedComplaint.identityVerification
                          .ocrRecordId.originalName
                      }
                    />
                  ) : (
                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
                      No permanent OCR document is linked to this complaint.
                    </div>
                  )}

                  {/* OCR EXTRACTED INFORMATION */}

                  {selectedComplaint.identityVerification?.ocrRecordId && (
                    <>
                      <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                        OCR Extracted Information
                      </h3>

                      <div className="rounded-xl border border-slate-100 p-4">

                        <DetailRow
                          label="OCR Language"
                          value={
                            selectedComplaint.identityVerification
                              .ocrRecordId.language
                          }
                        />

                        <DetailRow
                          label="Applicant Name"
                          value={
                            selectedComplaint.identityVerification
                              .ocrRecordId.applicantDetails?.name
                          }
                        />

                        <DetailRow
                          label="Date of Birth"
                          value={
                            selectedComplaint.identityVerification
                              .ocrRecordId.applicantDetails?.dob
                          }
                        />

                        <DetailRow
                          label="Document Type"
                          value={
                            selectedComplaint.identityVerification
                              .ocrRecordId.applicantDetails?.docType
                          }
                        />

                        <DetailRow
                          label="OCR Record Created"
                          value={getDate(
                            selectedComplaint.identityVerification
                              .ocrRecordId.createdAt
                          )}
                        />

                      </div>
                    </>
                  )}

                  {/* STATUS UPDATE */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Update Complaint Status
                  </h3>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Complaint Status
                    </label>

                    <select
                      value={selectedStatus}
                      onChange={(e) =>
                        setSelectedStatus(e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <label className="mb-2 mt-4 block text-xs font-semibold text-slate-600">
                      Admin Remarks
                    </label>

                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={remarks}
                      onChange={(e) =>
                        setRemarks(e.target.value)
                      }
                      placeholder="Enter remarks or action taken..."
                      className="w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-emerald-500"
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {remarks.length}/1000
                    </p>

                    <button
                      type="button"
                      onClick={handleStatusUpdate}
                      disabled={savingStatus}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#041936] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      <Save size={17} />

                      {savingStatus
                        ? "Saving..."
                        : "Save Status & Remarks"}
                    </button>

                  </div>

                  {/* STATUS HISTORY */}

                  <h3 className="mb-3 mt-7 font-bold text-[#041936]">
                    Status History
                  </h3>

                  <div className="rounded-xl border border-slate-100 p-4">

                    {selectedComplaint.statusHistory?.length > 0 ? (
                      <div className="space-y-4">

                        {[...selectedComplaint.statusHistory]
                          .reverse()
                          .map((history, index) => (
                            <div
                              key={history._id || index}
                              className="border-l-2 border-emerald-500 pl-4"
                            >

                              <p className="text-sm font-semibold text-[#041936]">
                                {history.status}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {getDate(history.date)}
                              </p>

                              {history.note && (
                                <p className="mt-2 text-sm text-slate-600">
                                  {history.note}
                                </p>
                              )}

                            </div>
                          ))}

                      </div>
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

export default AdminComplaints;
