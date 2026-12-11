
import React, { useCallback, useEffect, useState } from "react";

import {
  MessageSquare,
  RefreshCw,
  Search,
  Phone,
  Calendar,
  User,
  X,
  Eye,
} from "lucide-react";

import API from "../../api/axios";
import { showSuccess, showError } from "../../utils/toast";

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusStyle = {
  New: "bg-amber-50 text-amber-700 border-amber-200",
  Read: "bg-blue-50 text-blue-700 border-blue-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchMessages = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await API.get("/admin/contact-messages");

      setMessages(
        Array.isArray(response.data.messages)
          ? response.data.messages
          : []
      );
    } catch (err) {
      console.error("Fetch contact messages error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load contact messages."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const filteredMessages = messages.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.fullName?.toLowerCase().includes(query) ||
      item.phone?.includes(query) ||
      item.message?.toLowerCase().includes(query) ||
      item.status?.toLowerCase().includes(query)
    );
  });

  const handleStatusChange = async (status) => {
    if (!selectedMessage?._id) return;

    try {
      setSaving(true);

      const response = await API.patch(
        `/admin/contact-messages/${selectedMessage._id}/status`,
        { status }
      );

      const updatedMessage = response.data.contactMessage;

      setMessages((previous) =>
        previous.map((item) =>
          item._id === updatedMessage._id ? updatedMessage : item
        )
      );

      setSelectedMessage(updatedMessage);

      showSuccess(
        response.data.message || "Message status updated."
      );
    } catch (err) {
      console.error("Update contact message error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to update message status."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleOpenMessage = async (message) => {
    setSelectedMessage(message);

    if (message.status === "New") {
      try {
        const response = await API.patch(
          `/admin/contact-messages/${message._id}/status`,
          { status: "Read" }
        );

        const updatedMessage = response.data.contactMessage;

        setSelectedMessage(updatedMessage);

        setMessages((previous) =>
          previous.map((item) =>
            item._id === updatedMessage._id ? updatedMessage : item
          )
        );
      } catch (err) {
        console.error("Mark message as read error:", err);
      }
    }
  };

  const closeMessage = () => {
    if (saving) return;
    setSelectedMessage(null);
  };

  return (
    <section className="w-full min-w-0">

      {/* PAGE HEADER */}

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-700">
            ADMINISTRATION
          </p>

          <h1 className="mt-1 text-xl font-bold text-[#041936] sm:text-2xl">
            Contact Messages
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            View and manage messages submitted by citizens.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchMessages(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#041936] transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* MESSAGE STATISTICS */}

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Total Messages
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#041936]">
            {messages.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            New Messages
          </p>
          <p className="mt-1.5 text-2xl font-bold text-amber-600">
            {messages.filter((item) => item.status === "New").length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Resolved Messages
          </p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-600">
            {messages.filter((item) => item.status === "Resolved").length}
          </p>
        </div>

      </div>

      {/* MESSAGE TABLE */}

      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-[#041936]">
            Submitted Messages
          </h2>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone or message..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-9 text-center">
            <RefreshCw
              size={24}
              className="mx-auto animate-spin text-emerald-600"
            />
            <p className="mt-2 text-xs text-slate-500">
              Loading contact messages...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-center">
            <p className="text-xs text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => fetchMessages()}
              className="mt-2 text-xs font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="rounded-lg bg-slate-50 px-4 py-9 text-center">
            <MessageSquare
              size={28}
              className="mx-auto text-slate-300"
            />
            <p className="mt-2 text-sm font-semibold text-[#041936]">
              No messages found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Contact form submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Phone Number</th>
                  <th className="px-3 py-3">Submitted</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredMessages.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-slate-50 transition hover:bg-slate-50"
                  >
                    <td className="px-3 py-3">
                      <p className="text-xs font-semibold text-[#041936]">
                        {item.fullName}
                      </p>
                      <p className="mt-0.5 max-w-[230px] truncate text-[11px] text-slate-400">
                        {item.message}
                      </p>
                    </td>

                    <td className="px-3 py-3 text-xs text-slate-600">
                      {item.phone}
                    </td>

                    <td className="px-3 py-3 text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>

                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                          statusStyle[item.status] || statusStyle.New
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenMessage(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#041936] px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MESSAGE DETAILS MODAL */}

      {selectedMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeMessage();
            }
          }}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-2xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#041936]">
                  Message Details
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Submitted {formatDate(selectedMessage.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeMessage}
                disabled={saving}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL CONTENT */}

            <div className="space-y-4 p-5">

              <div className="grid gap-3 sm:grid-cols-2">

                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase text-slate-400">
                    <User size={13} />
                    Full Name
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#041936]">
                    {selectedMessage.fullName}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase text-slate-400">
                    <Phone size={13} />
                    Phone Number
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#041936]">
                    {selectedMessage.phone}
                  </p>
                </div>

              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase text-slate-400">
                  <Calendar size={13} />
                  Submission Date
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#041936]">
                  {formatDate(selectedMessage.createdAt)}
                </p>
              </div>

              <div>
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Citizen Message
                </p>

                <div className="min-h-24 whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-white p-3 text-xs leading-6 text-slate-700">
                  {selectedMessage.message}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Update Message Status
                </label>

                <select
                  value={selectedMessage.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#041936] outline-none focus:border-emerald-500 disabled:opacity-60"
                >
                  <option value="New">New</option>
                  <option value="Read">Read</option>
                  <option value="Resolved">Resolved</option>
                </select>

                {saving && (
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Saving status...
                  </p>
                )}
              </div>

            </div>

            {/* MODAL FOOTER */}

            <div className="flex justify-end border-t border-slate-100 px-5 py-3">
              <button
                type="button"
                onClick={closeMessage}
                disabled={saving}
                className="rounded-lg bg-[#041936] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}

export default AdminContactMessages;
