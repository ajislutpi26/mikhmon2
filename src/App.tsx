import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import ActiveUsersView from './components/ActiveUsersView';
import VouchersView from './components/VouchersView';
import RouterSettingsView from './components/RouterSettingsView';
import { HotspotUser, Voucher, RouterConfig, TrafficDataPoint } from './types';
import {
  initialActiveUsers,
  initialVouchers,
  initialRouters,
  generateTrafficLogs,
} from './mockData';
import { Menu, RefreshCw, Calendar, Clock, Database, Radio } from 'lucide-react';
import toast from 'react-hot-toast';

export default function App() {
  // Navigation tabs config
  const [activeTab, setActiveTab] = useState<'dashboard' | 'active' | 'vouchers' | 'settings'>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Core Hotspot data states
  const [activeUsers, setActiveUsers] = useState<HotspotUser[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [routers, setRouters] = useState<RouterConfig[]>([]);
  const [trafficLogs, setTrafficLogs] = useState<TrafficDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Time tracker for visual clock
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load initial settings and states (persisted via localStorage)
  useEffect(() => {
    // 1. Load active users
    const localUsers = localStorage.getItem('nexus_hotspot_users');
    if (localUsers) {
      setActiveUsers(JSON.parse(localUsers));
    } else {
      setActiveUsers(initialActiveUsers);
      localStorage.setItem('nexus_hotspot_users', JSON.stringify(initialActiveUsers));
    }

    // 2. Load vouchers
    const localVouchers = localStorage.getItem('nexus_hotspot_vouchers');
    if (localVouchers) {
      setVouchers(JSON.parse(localVouchers));
    } else {
      setVouchers(initialVouchers);
      localStorage.setItem('nexus_hotspot_vouchers', JSON.stringify(initialVouchers));
    }

    // 3. Load routers
    const localRouters = localStorage.getItem('nexus_hotspot_routers');
    if (localRouters) {
      setRouters(JSON.parse(localRouters));
    } else {
      setRouters(initialRouters);
      localStorage.setItem('nexus_hotspot_routers', JSON.stringify(initialRouters));
    }

    // 4. Generate visual traffic logs
    setTrafficLogs(generateTrafficLogs());

    // Stop loading simulation mask after 600ms
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  // Sync state to local storage helper
  const syncToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // ----------------------------------------------------
  // Live Active Router Tic Simulation Engine
  // Adds ticking seconds (uptime) and tiny traffic increments
  // ----------------------------------------------------
  useEffect(() => {
    if (activeUsers.length === 0) return;

    const interval = setInterval(() => {
      setActiveUsers((prevUsers) => {
        const updated = prevUsers.map((user) => {
          if (user.status === 'Expired') return user;

          // Increment uptime by 1s
          const newUptime = user.uptime + 1;

          // Random traffic increment (simulation of browsing activity: ~50KB to ~800KB upload/download per sec)
          const rxInc = Math.floor(Math.random() * 800 * 1024);
          const txInc = Math.floor(Math.random() * 150 * 1024);
          const newRx = user.rxBytes + rxInc;
          const newTx = user.txBytes + txInc;

          return {
            ...user,
            uptime: newUptime,
            rxBytes: newRx,
            txBytes: newTx,
            totalBytes: newRx + newTx,
          };
        });

        syncToStorage('nexus_hotspot_users', updated);
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeUsers.length]);

  // Live Date/Clock update (every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Get active selected router information
  const activeRouter = routers.find((r) => r.isActive) || routers[0] || null;

  // ----------------------------------------------------
  // Action Handlers
  // ----------------------------------------------------

  // Disconnect User Session
  const handleDisconnectUser = (id: string, username: string) => {
    const updated = activeUsers.filter((u) => u.id !== id);
    setActiveUsers(updated);
    syncToStorage('nexus_hotspot_users', updated);

    // Toast feedback
    toast.success(`User [${username}] berhasil diputus (disconnect)!`, {
      icon: '⚡',
      style: {
        borderRadius: '12px',
        background: '#1e293b',
        color: '#f43f5e',
        border: '1px solid #f43f5e30',
        fontSize: '13px',
      },
    });
  };

  // Generate Voucher Batch
  const handleGenerateVouchers = (
    count: number,
    duration: string,
    quota: string,
    price: number,
    profile: string
  ) => {
    const newBatchId = `batch-${Date.now().toString().slice(-6)}`;
    const newCreatedDate = new Date().toISOString().split('T')[0];

    const generatedVouchers: Voucher[] = Array.from({ length: count }, (_, idx) => {
      // Generate standard 6-char capitalized alphanumeric codes (classic hotspot voucher vouchers)
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      return {
        id: `voucher-${Date.now()}-${idx}`,
        code,
        username: code,
        password: code,
        duration,
        limitString: quota,
        profile,
        creationDate: newCreatedDate,
        price,
        isUsed: false,
        batchId: newBatchId,
      };
    });

    const updated = [...generatedVouchers, ...vouchers];
    setVouchers(updated);
    syncToStorage('nexus_hotspot_vouchers', updated);

    toast.success(`API Success! Sukses menerbitkan ${count} voucher [Profil: ${profile}]`, {
      icon: '🎉',
      style: {
        borderRadius: '12px',
        background: '#1e293b',
        color: '#10b981',
        border: '1px solid #10b98130',
        fontSize: '13px',
      },
    });
  };

  // Clear Used / Expired Vouchers
  const handleClearUsedVouchers = () => {
    const beforeCount = vouchers.length;
    const updated = vouchers.filter((v) => !v.isUsed);
    const deletedCount = beforeCount - updated.length;

    if (deletedCount === 0) {
      toast.error('Tidak ditemukan voucher expired / terpakai untuk dibersihkan.');
      return;
    }

    setVouchers(updated);
    syncToStorage('nexus_hotspot_vouchers', updated);

    toast.success(`Berhasil menghapus ${deletedCount} voucher terpakai!`, {
      style: {
        borderRadius: '12px',
        background: '#1e293b',
        color: '#f59e0b',
        border: '1px solid #f59e0b30',
      },
    });
  };

  // Add Host Router Configuration
  const handleAddRouter = (newRouter: RouterConfig) => {
    // If it's the first router, set it active
    const isFirst = routers.length === 0;
    const updated = [...routers, { ...newRouter, isActive: isFirst }];
    setRouters(updated);
    syncToStorage('nexus_hotspot_routers', updated);
  };

  // Switch Selected active router AP
  const handleSelectRouter = (id: string) => {
    const updated = routers.map((r) => ({
      ...r,
      isActive: r.id === id,
    }));
    setRouters(updated);
    syncToStorage('nexus_hotspot_routers', updated);

    const selectedName = routers.find((r) => r.id === id)?.name || '';
    toast.success(`Router Utama diganti ke: "${selectedName}"`, {
      icon: '🔌',
      style: {
        borderRadius: '12px',
        background: '#1e293b',
        color: '#0ea5e9',
        border: '1px solid #0ea5e930',
      },
    });
  };

  // Deregister / Delete router configuration
  const handleDeleteRouter = (id: string) => {
    const routerToDelete = routers.find((r) => r.id === id);
    if (!routerToDelete) return;

    if (routerToDelete.isActive && routers.length > 1) {
      toast.error('Tidak boleh menghapus router yang sedang Aktif digunakan! Ganti router aktif dahulu.');
      return;
    }

    const updated = routers.filter((r) => r.id !== id);
    
    // Auto active if none active but some exist
    if (updated.length > 0 && !updated.some((r) => r.isActive)) {
      updated[0].isActive = true;
    }

    setRouters(updated);
    syncToStorage('nexus_hotspot_routers', updated);

    toast.success(`Router "${routerToDelete.name}" berhasil dihapus dari history lokal.`, {
      style: {
        borderRadius: '12px',
        background: '#1e293b',
        color: '#f43f5e',
        border: '1px solid #f43f5e30',
      },
    });
  };

  // Simulate refreshing data from Router
  const handleForceRefresh = () => {
    setIsLoading(true);
    toast.loading('Memperbarui data hotspot dari IP router...', { id: 'loader' });
    
    setTimeout(() => {
      setTrafficLogs(generateTrafficLogs());
      toast.success('Koneksi sinkron! Data hotspot diperbarui.', { id: 'loader' });
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen bg-slate-900 font-sans text-slate-100 antialiased overflow-x-hidden">
      {/* Toast Notification Container Overlay */}
      <Toaster position="top-right" reverseOrder={false} />

      {/* Main Left Collapsible / Responsive Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        routerName={activeRouter ? activeRouter.name : 'Unknown API host'}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header / Stats and Quick Info */}
        <header className="sticky top-0 z-30 h-16 bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Trigger menu button */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Tiny live diagnostic indicator */}
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
              <Radio className="w-4.5 h-4.5 text-emerald-500 animate-pulse" />
              <span className="hidden sm:inline">Active API IP:</span>
              <span className="font-mono text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                {activeRouter ? activeRouter.ipAddress : '127.0.0.1'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Core Clock */}
            <div className="flex items-center gap-1.5 font-mono text-slate-300 text-xs font-bold bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>{currentTime.toLocaleTimeString('id-ID')} WITA</span>
            </div>

            {/* Quick Refresh action */}
            <button
              onClick={handleForceRefresh}
              disabled={isLoading}
              className="p-2.5 rounded-xl bg-slate-800/85 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-750 cursor-pointer hover:rotate-18 transition duration-200"
              title="Perbarui Koneksi Router"
            >
              <RefreshCw className={`w-4.5 h-4.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </header>

        {/* Content Segment */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              activeUsers={activeUsers}
              voucherCount={vouchers.filter((v) => !v.isUsed).length}
              trafficLogs={trafficLogs}
              onDisconnect={handleDisconnectUser}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'active' && (
            <ActiveUsersView
              activeUsers={activeUsers}
              onDisconnect={handleDisconnectUser}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'vouchers' && (
            <VouchersView
              vouchers={vouchers}
              onGenerateVouchers={handleGenerateVouchers}
              onClearUsed={handleClearUsedVouchers}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'settings' && (
            <RouterSettingsView
              routers={routers}
              onAddRouter={handleAddRouter}
              onSelectRouter={handleSelectRouter}
              onDeleteRouter={handleDeleteRouter}
              isLoading={isLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
}
