
import React, { useState } from "react";
import {
  Users,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  X,
  Save,
  Search,
  RefreshCw,
} from "lucide-react";

function AdminUsersTable({
  users = [],
  loading = false,
  onUpdateUser,
  onToggleStatus,
  onDeleteUser,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const userList = Array.isArray(users) ? users : [];

  // SEARCH USERS
  const filteredUsers = userList.filter((user) => {
    const fullName =
      `${user.firstName || ""} ${user.lastName || ""}`.trim();

    const searchText = search.toLowerCase();

    return (
      fullName.toLowerCase().includes(searchText) ||
      (user.email || "").toLowerCase().includes(searchText) ||
      String(user.mobile || user.phone || "").includes(searchText) ||
      (user.role || "").toLowerCase().includes(searchText)
    );
  });

  // EDIT USER
  const openEditModal = (user) => {
    setActionMessage("");
    setActionError("");

    setEditingUser({
      _id: user._id,
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      mobile: user.mobile || user.phone || "",
    });
  };

  // SAVE USER
  const handleSaveUser = async (e) => {
    e.preventDefault();

    if (!editingUser) return;

    try {
      setSaving(true);
      setActionError("");

      const { _id, ...updatedData } = editingUser;

      const success = await onUpdateUser(_id, updatedData);

      if (success) {
        setEditingUser(null);
        setActionMessage("User details updated successfully.");
      } else {
        setActionError("Unable to update user details.");
      }
    } catch (error) {
      console.error("Save user error:", error);
      setActionError("Something went wrong while updating the user.");
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE USER
  const handleStatusToggle = async (user) => {
    try {
      setActionMessage("");
      setActionError("");

      const newStatus = user.isActive === false;

      const success = await onToggleStatus(user._id, newStatus);

      if (success) {
        setActionMessage(
          newStatus
            ? "User activated successfully."
            : "User deactivated successfully."
        );
      } else {
        setActionError("Unable to update user status.");
      }
    } catch (error) {
      console.error("Status update error:", error);
      setActionError("Something went wrong while updating status.");
    }
  };

  // DELETE USER
  const handleDelete = async (user) => {
    try {
      setActionMessage("");
      setActionError("");

      const success = await onDeleteUser(user._id);

      if (success) {
        setActionMessage("User deleted successfully.");
      } else {
        setActionError("Unable to delete user.");
      }
    } catch (error) {
      console.error("Delete user error:", error);
      setActionError("Something went wrong while deleting the user.");
    }
  };

  return (
    <div className="w-full space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#061b3b]">
            Registered Users
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage users registered on eRakshak.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-xl bg-emerald-50 px-4 py-3 text-emerald-700">
          <Users size={22} />

          <span className="font-semibold">
            {userList.length} Users
          </span>
        </div>
      </div>

      {/* SEARCH AND REFRESH */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#061b3b] shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* FEEDBACK */}
      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {actionError}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-5">S. No.</th>
                <th className="px-6 py-5">Name</th>
                <th className="px-6 py-5">Email</th>
                <th className="px-6 py-5">Mobile No.</th>
                <th className="px-6 py-5">Role</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    Loading registered users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, index) => {
                  const isActive = user.isActive !== false;

                  return (
                    <tr
                      key={user._id}
                      className="transition hover:bg-slate-50"
                    >
                      {/* SERIAL NUMBER */}
                      <td className="whitespace-nowrap px-6 py-5 font-medium text-slate-500">
                        {index + 1}
                      </td>

                      {/* NAME */}
                      <td className="whitespace-nowrap px-6 py-5 font-semibold text-[#061b3b]">
                        {`${user.firstName || ""} ${user.lastName || ""}`.trim() || "N/A"}
                      </td>

                      {/* EMAIL */}
                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {user.email || "N/A"}
                      </td>

                      {/* MOBILE */}
                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {user.mobile || user.phone || "N/A"}
                      </td>

                      {/* ROLE */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <span className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold capitalize text-blue-700">
                          {user.role || "citizen"}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isActive
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />

                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="whitespace-nowrap px-6 py-5">
                        <div className="flex items-center gap-2">

                          {/* EDIT */}
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          {/* ACTIVATE / DEACTIVATE */}
                          <button
                            type="button"
                            onClick={() => handleStatusToggle(user)}
                            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                              isActive
                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {isActive ? (
                              <UserX size={15} />
                            ) : (
                              <UserCheck size={15} />
                            )}

                            {isActive ? "Inactive" : "Activate"}
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#061b3b]">
                  Edit User
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Update registered user information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">

              {/* FIRST AND LAST NAME */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    First Name
                  </label>

                  <input
                    required
                    type="text"
                    value={editingUser.firstName}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        firstName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Last Name
                  </label>

                  <input
                    required
                    type="text"
                    value={editingUser.lastName}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        lastName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      email: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              {/* MOBILE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Mobile Number
                </label>

                <input
                  required
                  type="tel"
                  maxLength={10}
                  value={editingUser.mobile}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      mobile: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#061b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminUsersTable;
