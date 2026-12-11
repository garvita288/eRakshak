
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FilePlus2,
  Files,
  MapPin,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

import { useConfirmPopup } from "../common/ConfirmPopup";

function Sidebar() {
  const navigate = useNavigate();
  const { confirm, confirmPopup } = useConfirmPopup();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "File New FIR", path: "/file-fir", icon: FilePlus2 },
    { name: "My Complaints", path: "/my-complaints", icon: Files },
    { name: "Track Complaint", path: "/track-complaint", icon: MapPin },
    { name: "Settings", path: "/settings", icon: Settings },
    { name: "Help & Support", path: "/help-support", icon: CircleHelp },
  ];

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Confirm Logout",
      message: "Are you sure you want to logout?",
      confirmText: "Yes, Logout",
      cancelText: "Cancel",
      variant: "danger",
    });

    if (!confirmed) return;

    localStorage.removeItem("erakshakToken");
    localStorage.removeItem("erakshakCurrentUser");

    navigate("/login", { replace: true });
  };

  return (
    <>
      <aside className="flex h-full w-full flex-shrink-0 flex-col overflow-hidden bg-[#041936] text-white">
        <div className="px-3 py-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>

          <nav className="mt-5 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md"
                        : "text-slate-300 hover:bg-[#102e50] hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mx-3 mb-4 mt-auto border-t border-slate-700 pt-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {confirmPopup}
    </>
  );
}

export default Sidebar;
