
import React from "react";

function AdminComplaintsTable({ complaints }) {
  const getComplaintId = (complaint) => {
    return (
      complaint.complaintId ||
      complaint.firNumber ||
      complaint._id ||
      complaint.id ||
      "—"
    );
  };

  const getCategory = (complaint) => {
    return (
      complaint.category ||
      complaint.complaintType ||
      complaint.type ||
      "General"
    );
  };

  const getStatus = (complaint) => {
    return (
      complaint.status ||
      complaint.complaintStatus ||
      "Pending"
    );
  };

  const getDate = (complaint) => {
    const date =
      complaint.createdAt ||
      complaint.date ||
      complaint.createdDate;

    return date
      ? new Date(date).toLocaleDateString()
      : "—";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-5">
        <div>
          <h2 className="text-lg font-bold text-[#041936]">
            Recent Complaints
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Overview of registered complaints
          </p>
        </div>

        <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
          {complaints.length} Records
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Complaint ID</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {complaints.slice(0, 10).map((complaint) => (
              <tr
                key={complaint._id || complaint.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4 text-sm font-semibold text-[#041936]">
                  {getComplaintId(complaint)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {getCategory(complaint)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-500">
                  {getDate(complaint)}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                    {getStatus(complaint)}
                  </span>
                </td>
              </tr>
            ))}

            {complaints.length === 0 && (
              <tr>
                <td
                  colSpan="4"
                  className="px-5 py-10 text-center text-sm text-slate-500"
                >
                  No complaints found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminComplaintsTable;
