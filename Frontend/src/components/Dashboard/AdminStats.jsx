
import React from "react";
import {
  Files,
  Clock3,
  CheckCircle2,
  FileClock,
  Users,
} from "lucide-react";

function AdminStats({ complaints = [], totalUsers = 0 }) {
  const records = Array.isArray(complaints) ? complaints : [];

  const getStatus = (item) =>
    String(item.status || "").trim().toLowerCase();

  const total = records.length;

  const processing = records.filter((item) =>
    [
      "processing",
      "under investigation",
      "under working",
    ].includes(getStatus(item))
  ).length;

  const resolved = records.filter(
    (item) => getStatus(item) === "resolved"
  ).length;

  const pending = records.filter((item) =>
    ["submitted", "pending"].includes(getStatus(item))
  ).length;

  const stats = [
    {
      title: "Total Users",
      value: totalUsers,
      detail: "Registered platform users",
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Complaints",
      value: total,
      detail: "All registered complaints",
      icon: Files,
      color: "bg-indigo-50 text-indigo-700",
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

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
            >
              <Icon size={23} />
            </div>

            <h2 className="mt-4 text-3xl font-bold text-[#041936]">
              {item.value}
            </h2>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {item.title}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {item.detail}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default AdminStats;
