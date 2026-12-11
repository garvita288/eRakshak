
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import API from "../../api/axios";

import AdminLayout from "./AdminLayout";
import AdminUsersTable from "./AdminUsersTable";
import AdminComplaints from "./AdminComplaints";
import AdminContactMessages from "./AdminContactMessages";

import { useConfirmPopup } from "../common/ConfirmPopup";

const AdminPage = () => {
  const navigate = useNavigate();

  const { confirm, confirmPopup } = useConfirmPopup();

  const [admin, setAdmin] = useState(null);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [complaintsLoading, setComplaintsLoading] = useState(false);

  const [error, setError] = useState("");

  // LOGOUT WITH CONFIRMATION
  const handleLogout = useCallback(async () => {
    const confirmed = await confirm({
      title: "Confirm Logout",
      message:
        "Are you sure you want to logout from your admin account?",
      confirmText: "Yes, Logout",
      cancelText: "Cancel",
      variant: "danger",
    });

    if (!confirmed) return;

    localStorage.removeItem("erakshakToken");
    localStorage.removeItem("erakshakCurrentUser");

    navigate("/login", { replace: true });
  }, [confirm, navigate]);

  // VERIFY ADMIN
  const verifyAdmin = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/auth/me");

      const user =
        response.data?.user ||
        response.data?.data?.user;

      if (!user) {
        throw new Error("Unable to verify admin account.");
      }

      if (user.role !== "admin") {
        navigate("/dashboard", { replace: true });
        return;
      }

      setAdmin(user);
    } catch (err) {
      console.error("Admin verification error:", err);

      const status = err.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("erakshakToken");
        localStorage.removeItem("erakshakCurrentUser");

        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to verify admin account."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    try {
      setUsersLoading(true);

      const response = await API.get("/admin/users");

      const userList =
        response.data?.users ||
        response.data?.data?.users ||
        response.data?.data ||
        [];

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err) {
      console.error("Fetch users error:", err);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  // FETCH COMPLAINTS
  const fetchComplaints = useCallback(async () => {
    try {
      setComplaintsLoading(true);

      const response = await API.get("/admin/complaints");

      const complaintList =
        response.data?.complaints ||
        response.data?.data?.complaints ||
        response.data?.data ||
        [];

      setComplaints(
        Array.isArray(complaintList) ? complaintList : []
      );
    } catch (err) {
      console.error("Fetch complaints error:", err);
    } finally {
      setComplaintsLoading(false);
    }
  }, []);

  // INITIAL ADMIN CHECK
  useEffect(() => {
    verifyAdmin();
  }, [verifyAdmin]);

  // LOAD ADMIN DATA
  useEffect(() => {
    if (!admin) return;

    fetchUsers();
    fetchComplaints();
  }, [admin, fetchUsers, fetchComplaints]);

  // UPDATE USER
  const handleUpdateUser = async (userId, updatedData) => {
    try {
      await API.put(`/admin/users/${userId}`, updatedData);

      await fetchUsers();

      return true;
    } catch (err) {
      console.error("Update user error:", err);
      return false;
    }
  };

  // ACTIVATE / DEACTIVATE USER
  const handleToggleUserStatus = async (userId, status) => {
    try {
      await API.patch(`/admin/users/${userId}/status`, {
        isActive: status,
      });

      await fetchUsers();

      return true;
    } catch (err) {
      console.error("Update user status error:", err);
      return false;
    }
  };

  // DELETE USER
  const handleDeleteUser = async (userId) => {
    try {
      const confirmed = await confirm({
        title: "Delete User",
        message:
          "Are you sure you want to permanently delete this user? This action cannot be undone.",
        confirmText: "Yes, Delete",
        cancelText: "Cancel",
        variant: "danger",
      });

      if (!confirmed) return false;

      await API.delete(`/admin/users/${userId}`);

      await fetchUsers();

      return true;
    } catch (err) {
      console.error("Delete user error:", err);
      return false;
    }
  };

  // UPDATE COMPLAINT STATUS
  const handleUpdateComplaintStatus = async (
    complaintId,
    status,
    remarks = ""
  ) => {
    try {
      await API.patch(
        `/admin/complaints/${complaintId}/status`,
        {
          status,
          remarks,
        }
      );

      await fetchComplaints();

      return true;
    } catch (err) {
      console.error("Update complaint status error:", err);
      return false;
    }
  };

  // REFRESH DATA
  const handleRefresh = () => {
    fetchUsers();
    fetchComplaints();
  };

  // COMPLAINT STATISTICS
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter((complaint) =>
    ["pending", "submitted"].includes(
      String(complaint.status || "").toLowerCase()
    )
  ).length;

  const processingComplaints = complaints.filter((complaint) =>
    ["processing", "under review", "in progress"].includes(
      String(complaint.status || "").toLowerCase()
    )
  ).length;

  const resolvedComplaints = complaints.filter((complaint) =>
    ["resolved", "closed"].includes(
      String(complaint.status || "").toLowerCase()
    )
  ).length;

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Verifying admin account...
          </p>
        </div>
      </div>
    );
  }

  // ERROR SCREEN
  if (error && !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Unable to Load Admin Panel
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={verifyAdmin}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#061b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <>
      <AdminLayout
        admin={admin}
        onLogout={handleLogout}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        onMenuClick={setActiveMenu}
      >
        {/* MAIN WHITE CONTENT AREA */}
        <div className="w-full min-w-0">

          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-[#061b3b] sm:text-3xl">
                {activeMenu === "Dashboard"
                  ? "Admin Dashboard"
                  : activeMenu}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Welcome back, {admin.firstName || "Admin"}.
                Manage eRakshak from here.
              </p>
            </div>

            <button
              onClick={handleRefresh}
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#061b3b] shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh Data
            </button>
          </div>

          {/* DASHBOARD */}
          {activeMenu === "Dashboard" && (
            <>
              {/* STATISTICS */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Total Complaints
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-[#061b3b]">
                        {totalComplaints}
                      </h2>
                    </div>

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <FileText size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Pending
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-amber-600">
                        {pendingComplaints}
                      </h2>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                      <Clock size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Processing
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-blue-600">
                        {processingComplaints}
                      </h2>
                    </div>

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Users size={24} />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Resolved
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                        {resolvedComplaints}
                      </h2>
                    </div>

                    <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                      <CheckCircle size={24} />
                    </div>
                  </div>
                </div>

              </div>

              {/* RECENT COMPLAINTS */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-[#061b3b]">
                      Recent Complaints
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Latest complaints submitted by citizens.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveMenu("Complaints")}
                    className="text-sm font-semibold text-blue-700 hover:underline"
                  >
                    View All
                  </button>
                </div>

                {complaintsLoading ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Loading complaints...
                  </div>
                ) : complaints.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    No complaints found.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-4">Complaint No.</th>
                          <th className="px-5 py-4">Category</th>
                          <th className="px-5 py-4">Complainant</th>
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {complaints.slice(0, 5).map((complaint) => (
                          <tr
                            key={complaint._id}
                            className="hover:bg-slate-50"
                          >
                            <td className="px-5 py-4 font-semibold text-[#061b3b]">
                              {complaint.complaintNo ||
                                complaint.firNumber ||
                                "N/A"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {typeof complaint.category === "object"
                                ? complaint.category?.category ||
                                  complaint.category?.name ||
                                  "N/A"
                                : complaint.category || "N/A"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {complaint.complainant?.name ||
                                complaint.complainantName ||
                                "N/A"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {complaint.createdAt
                                ? new Date(
                                    complaint.createdAt
                                  ).toLocaleDateString("en-IN")
                                : "N/A"}
                            </td>

                            <td className="px-5 py-4">
                              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                                {complaint.status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* USERS */}
          {activeMenu === "Users" && (
            <AdminUsersTable
              users={users}
              loading={usersLoading}
              onUpdateUser={handleUpdateUser}
              onToggleStatus={handleToggleUserStatus}
              onDeleteUser={handleDeleteUser}
              onRefresh={fetchUsers}
            />
          )}

          {/* COMPLAINTS */}
          {activeMenu === "Complaints" && (
            <AdminComplaints
              complaints={complaints}
              loading={complaintsLoading}
              onUpdateStatus={handleUpdateComplaintStatus}
              onRefresh={fetchComplaints}
            />
          )}

          {/* CONTACT MESSAGES */}
          {activeMenu === "Contact Messages" && (
            <AdminContactMessages />
          )}

        </div>
      </AdminLayout>

      {/* CONFIRMATION POPUP */}
      {confirmPopup}
    </>
  );
};

export default AdminPage;
