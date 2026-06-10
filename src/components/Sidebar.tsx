import React from 'react';
import { LayoutDashboard, Users, Ticket, Settings, ChevronLeft, ChevronRight, Menu, HelpCircle, Activity } from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'active' | 'vouchers' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'active' | 'vouchers' | 'settings') => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  routerName?: string;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  routerName = 'Default MikroTik',
  isMobileOpen,
  setIsMobileOpen,
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'active', label: 'User Aktif', icon: Users },
    { id: 'vouchers', label: 'Voucher Gen', icon: Ticket },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ] as const;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-all duration-300"
        ></div>
      )}

      {/* Main Sidebar (Both Responsive Sliding for Mobile and Collapsible for Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col justify-between border-r border-slate-800/80 transition-all duration-300 ease-in-out backdrop-blur-md bg-slate-900/85 lg:static lg:z-auto ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Upper Brand Section */}
        <div className="flex flex-col">
          {/* Logo Brand Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-800/60">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              {!isCollapsed && (
                <div className="flex flex-col shrink-0 animate-fadeIn">
                  <span className="font-extrabold text-white text-[15px] tracking-tight leading-4">
                    NEXUS
                  </span>
                  <span className="text-slate-400 font-bold text-[10px] tracking-wider uppercase">
                    HOTSPOT
                  </span>
                </div>
              )}
            </div>

            {/* Collapse toggle button for Desktop */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Connected router active badge */}
          {!isCollapsed && (
            <div className="mx-4 mt-4 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/15">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Connected:</span>
              <p className="text-white text-xs font-semibold truncate mt-0.5">{routerName}</p>
            </div>
          )}

          {/* Navigation Links List */}
          <nav className="mt-6 px-3 space-y-1">
            {menuItems.map((item) => {
              const IconComp = item.icon;
              const isSelected = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileOpen(false); // Close mobile bar on select
                  }}
                  className={`w-full group flex items-center gap-3 px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500 text-white border-sky-400/20 shadow-lg shadow-sky-500/10 font-bold'
                      : 'text-slate-400 bg-transparent hover:text-white border-transparent hover:bg-slate-800/40 hover:border-slate-800/40'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <IconComp className={`w-5 h-5 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Lower Info Section */}
        <div className="p-4 border-t border-slate-800/60 font-medium text-[10px] text-slate-500 space-y-3 shrink-0">
          {!isCollapsed ? (
            <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl space-y-1">
              <p className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">NEXUS SYSTEM v1.0.2</p>
              <p className="text-slate-500">Mikhmon Alternative SPA</p>
              <p className="text-slate-650 mt-1.5 text-[8.5px]">Local Persistent Storage Enabled</p>
            </div>
          ) : (
            <div className="text-center">
              <HelpCircle className="w-5 h-5 mx-auto text-slate-600 cursor-pointer hover:text-slate-400" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
