
import React from "react";
import {
  LayoutDashboard,
  Users,
  Files,
  LogOut,
  MessageSquare,
  X,
} from "lucide-react";

function AdminSidebar({
  activeMenu,
  setActiveMenu,
  handleLogout,
  onClose,
}) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Users", icon: Users },
    { name: "Complaints", icon: Files },
    { name: "Contact Messages", icon: MessageSquare },
  ];

  return (
    <aside className="relative z-20 flex h-full w-full flex-col bg-[#041936] text-white">

      <div className="flex items-center justify-between border-b border-slate-700 px-5 py-6">
        <p className="text-sm font-bold uppercase tracking-widest text-slate-300">
          Admin Menu
        </p>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-white hover:bg-[#102e50] md:hidden"
          aria-label="Close menu"
        >
          <X size={22} />
        </button>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-5">
        {menuItems.map(({ name, icon: Icon }) => {
          const isActive = activeMenu === name;

          return (
            <button
              key={name}
              type="button"
              onClick={() => {
                setActiveMenu(name);
                onClose?.();
              }}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-4 text-left text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-emerald-600 text-white"
                  : "text-slate-300 hover:bg-[#102e50] hover:text-white"
              }`}
            >
              <Icon size={22} className="shrink-0" />
              <span>{name}</span>
            </button>
          );
        })}
      </nav>

      <div className="mx-4 border-t border-slate-700 py-5">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-500/10"
        >
          <LogOut size={21} />
          Logout
        </button>
      </div>

    </aside>
  );
}

export default AdminSidebar;
