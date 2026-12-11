
import React, { useEffect, useState } from "react";
import {
  Files,
  Clock3,
  CheckCircle2,
  FileClock,
  ShieldCheck,
} from "lucide-react";
import API from "../../api/axios";

function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchComplaints = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/complaints/my");
        const records = response.data.complaints || [];

        if (mounted) {
          setComplaints(Array.isArray(records) ? records : []);
        }
      } catch (err) {
        console.error("Citizen dashboard error:", err);

        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load your complaint records."
          );
        }

        if (err.response?.status === 401) {
          localStorage.removeItem("erakshakToken");
          localStorage.removeItem("erakshakCurrentUser");
          window.location.href = "/login";
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchComplaints();

    return () => {
      mounted = false;
    };
  }, []);

  const getStatus = (item) =>
    String(item.status || "").trim().toLowerCase();

  const total = complaints.length;

  const processing = complaints.filter((item) =>
    ["processing", "under investigation", "under working"].includes(
      getStatus(item)
    )
  ).length;

  const resolved = complaints.filter(
    (item) => getStatus(item) === "resolved"
  ).length;

  const pending = complaints.filter((item) =>
    ["submitted", "pending"].includes(getStatus(item))
  ).length;

  const stats = [
    {
      title: "Total Complaints",
      value: total,
      detail: "All your registered complaints",
      icon: Files,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Under Processing",
      value: processing,
      detail: "Currently being reviewed",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Resolved Complaints",
      value: resolved,
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Pending Complaints",
      value: pending,
      detail: "Awaiting further action",
      icon: FileClock,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const getCategory = (item) => {
    const category = item.category;

    if (typeof category === "string") return category;

    return (
      category?.category ||
      category?.subcategory ||
      category?.categoryName ||
      "Not specified"
    );
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "resolved") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (
      ["processing", "under investigation", "under working"].includes(
        value
      )
    ) {
      return "bg-blue-50 text-blue-700";
    }

    if (value === "rejected") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const recentComplaints = [...complaints]
    .sort(
      (a, b) =>
        new Date(b.submittedAt || b.createdAt || 0) -
        new Date(a.submittedAt || a.createdAt || 0)
    )
    .slice(0, 4);

  return (
    <>
      {/* PAGE HEADING */}
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
          CITIZEN PORTAL / OVERVIEW
        </p>

        <h1 className="mt-1.5 text-xl font-bold text-[#041936] sm:text-2xl">
          Dashboard Overview
        </h1>

        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Welcome back! Here's an overview of your FIR activities.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon size={19} />
                </div>

                <ShieldCheck size={15} className="text-slate-300" />
              </div>

              <h2 className="mt-3 text-2xl font-bold text-[#041936]">
                {loading ? "—" : item.value}
              </h2>

              <p className="mt-0.5 text-xs font-semibold text-slate-700">
                {item.title}
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* RECENT COMPLAINTS */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#041936]">
              Recent Complaints
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-500">
              Overview of your latest applications
            </p>
          </div>

          <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700">
            {loading
              ? "Loading..."
              : `${recentComplaints.length} Recent Records`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Complaint ID</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-4 py-7 text-center text-xs text-slate-500"
                  >
                    Loading your complaints...
                  </td>
                </tr>
              ) : recentComplaints.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-4 py-7 text-center text-xs text-slate-500"
                  >
                    You haven't submitted any complaints yet.
                  </td>
                </tr>
              ) : (
                recentComplaints.map((item) => (
                  <tr
                    key={item._id || item.complaintNo}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-blue-800">
                      {item.complaintNo || "—"}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-600">
                      {getCategory(item)}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(item.submittedAt || item.createdAt)}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(item.status)}`}
                      >
                        {item.status || "Submitted"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400">
        <ShieldCheck size={13} />
        Complaint statistics are based on your submitted records.
      </p>
    </>
  );
}

export default Dashboard;
