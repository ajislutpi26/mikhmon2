import React, { useState } from 'react';
import { Settings, Plus, Server, Activity, Terminal, Shield, Check, Loader2, Wifi, Trash2 } from 'lucide-react';
import { RouterConfig } from '../types';
import toast from 'react-hot-toast';

interface RouterSettingsViewProps {
  routers: RouterConfig[];
  onAddRouter: (router: RouterConfig) => void;
  onSelectRouter: (id: string) => void;
  onDeleteRouter: (id: string) => void;
  isLoading: boolean;
}

export default function RouterSettingsView({
  routers,
  onAddRouter,
  onSelectRouter,
  onDeleteRouter,
  isLoading,
}: RouterSettingsViewProps) {
  // New router form state
  const [name, setName] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [port, setPort] = useState(8728);

  // Connection testing state
  const [testingId, setTestingId] = useState<string | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !ipAddress) {
      toast.error('Nama Router dan IP Address wajib diisi!');
      return;
    }

    const newRouter: RouterConfig = {
      id: `router-${Date.now()}`,
      name,
      ipAddress,
      username,
      password,
      port,
      isActive: false, // Default not active, user will switch
    };

    onAddRouter(newRouter);
    // Reset form
    setName('');
    setIpAddress('');
    setUsername('admin');
    setPassword('');
    setPort(8728);
    
    toast.success(`Router "${name}" berhasil didaftarkan di local host!`);
  };

  const handleTestConnection = (router: RouterConfig) => {
    setTestingId(router.id);
    setIsTestModalOpen(true);
    setTerminalLogs([]);

    const addLog = (log: string, delay: number) => {
      setTimeout(() => {
        setTerminalLogs((prev) => [...prev, log]);
      }, delay);
    };

    // Simulated terminal handshakes
    addLog(`[System] Menghubungi host IP ${router.ipAddress}...`, 200);
    addLog(`[System] Menemukan TCP port ${router.port} (RouterOS API)...`, 800);
    addLog(`[API Handshake] Mengirimkan token tantangan ke RouterOS v7`, 1500);
    addLog(`[Auth] Mengautentikasi pengguna API "${router.username}" ...`, 2200);
    addLog(`[Success] Hak akses disetujui. Membaca model board...`, 3000);
    addLog(`[Hardware] MikroTik Routerboard: hAP ac2 • CPU: 4 Cores @ 716 MHz`, 3600);
    addLog(`[OS] RouterOS v7.14 (stable) • Uptime: 45d 11h 22m`, 4100);
    addLog(`[Summary] Koneksi Berhasil! Transaksi API 100% aman.`, 4800);

    setTimeout(() => {
      setTestingId(null);
      toast.success(`Koneksi ke "${router.name}" Berhasil Terhubung!`, {
        icon: '⚡',
        style: {
          borderRadius: '10px',
          background: '#0f172a',
          color: '#10b981',
          border: '1px solid #10b98130'
        },
      });
    }, 5000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 id="settings-title" className="text-2xl font-bold text-white tracking-tight">
          Pengaturan Router MikroTik
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Kelola rute API mikrotik, ganti password, uji ping, dan hubungkan sub-terminal
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main form to register new MikroTik routers */}
        <div className="lg:col-span-1 bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl h-fit">
          <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg">
            <Plus className="w-5 h-5 text-sky-400" />
            <h3>Daftarkan Router</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Field 1: Easy name alias */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold uppercase">Nama Router (Alias)</label>
              <input
                type="text"
                placeholder="Contoh: Gedung A / Cafe VIP"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-semibold"
              />
            </div>

            {/* Field 2: IP Host address */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold uppercase">Host / IP Address</label>
              <input
                type="text"
                placeholder="Contoh: 192.168.88.1"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-mono tracking-wider"
              />
            </div>

            {/* Field 3: Router Username */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold uppercase">Username Hotspot API</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-mono"
              />
            </div>

            {/* Field 4: Router Password */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold uppercase">Password API / RouterOS</label>
              <input
                type="password"
                placeholder="••••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-mono"
              />
            </div>

            {/* Field 5: API port standard 8728/8729 ssl */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold uppercase">Port API MikroTik</label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-mono"
              />
              <span className="text-[10px] text-slate-500 block mt-1">Default API port adalah 8728 (atau 8729 untuk API SSL)</span>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              className="w-full mt-2 py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              Simpan Router Baru
            </button>
          </form>
        </div>

        {/* List of enrolled router board cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-800/20 border border-slate-705 p-4 rounded-xl">
            <h3 className="text-white font-bold text-sm">Mesin / Router Hotspot Terintegrasi</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routers.map((router) => (
              <div
                key={router.id}
                className={`flex flex-col justify-between bg-slate-800/40 backdrop-blur-md rounded-2xl border p-5 relative overflow-hidden transition-all duration-200 ${
                  router.isActive
                    ? 'border-emerald-500/60 bg-emerald-500/[0.01]'
                    : 'border-slate-700 hover:border-slate-650'
                }`}
              >
                {/* Visual status indicators decoration */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-slate-500/5 rounded-full blur-xl"></div>
                {router.isActive && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[10px] px-2.5 py-1 rounded-full border border-emerald-500/20 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    TERPILIH
                  </div>
                )}

                <div className="space-y-4">
                  {/* Header metadata */}
                  <div>
                    <div className="text-slate-400 p-2 bg-slate-900/60 border border-slate-700 w-fit rounded-xl mb-3">
                      <Server className="w-5 h-5 text-sky-400" />
                    </div>
                    <h4 className="text-white font-bold text-base tracking-tight leading-5">
                      {router.name}
                    </h4>
                  </div>

                  {/* Settings detail specification list */}
                  <div className="space-y-1.5 font-mono text-[11px] text-slate-400 border-t border-slate-700/40 pt-3">
                    <p className="flex justify-between">
                      <span className="text-slate-500">HOST IP:</span>
                      <span className="text-slate-200">{router.ipAddress}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-500">API PORT:</span>
                      <span className="text-slate-300">{router.port}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-500 font-semibold">API USER:</span>
                      <span className="text-amber-400 font-medium">{router.username}</span>
                    </p>
                  </div>
                </div>

                {/* Foot Action Buttons */}
                <div className="flex gap-2 mt-5 pt-3 border-t border-slate-700/30">
                  {router.isActive ? (
                    <button
                      disabled
                      className="flex-1 py-2 text-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold select-none flex justify-center items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" /> Connected
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectRouter(router.id)}
                      className="flex-1 py-2 text-center rounded-xl bg-slate-900/40 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer border border-slate-700 transition"
                    >
                      Hubungkan API
                    </button>
                  )}

                  <button
                    onClick={() => handleTestConnection(router)}
                    disabled={testingId !== null}
                    className="px-3.5 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500 text-sky-450 hover:text-white border border-sky-500/20 hover:border-transparent text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1"
                    title="Ping Test"
                  >
                    {testingId === router.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Activity className="w-4 h-4" />
                    )}
                    Test IP
                  </button>

                  <button
                    onClick={() => onDeleteRouter(router.id)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-transparent cursor-pointer transition"
                    title="Deregister"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Test connection output block simulated terminal */}
          {isTestModalOpen && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden mt-6">
              <div className="px-4 py-3 bg-slate-900 flex justify-between items-center border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-white font-semibold font-mono">Terminal Diagnostis RouterOS</span>
                </div>
                <button
                  onClick={() => setIsTestModalOpen(false)}
                  className="text-xs text-slate-500 hover:text-slate-350 cursor-pointer"
                >
                  Tutup [x]
                </button>
              </div>

              <div className="p-4 bg-slate-950 font-mono text-[11px] text-emerald-400/90 space-y-1 max-h-56 overflow-y-auto">
                {terminalLogs.map((log, idx) => (
                  <p key={idx} className="leading-5">
                    <span className="text-slate-550 select-none mr-2">&gt;</span>
                    {log}
                  </p>
                ))}
                
                {testingId && (
                  <div className="flex items-center gap-2 text-sky-400 mt-2">
                    <span className="inline-block w-1 h-3 bg-sky-400 animate-pulse"></span>
                    <span className="animate-pulse">Mengupayakan handshake API...</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Production setup tutorial section */}
      <div className="p-4 bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-xl text-xs space-y-2">
        <div className="flex items-center gap-2 font-bold uppercase text-[11px] tracking-wider">
          <Shield className="w-4 h-4" />
          <span>Informasi Produksi (Production Connection)</span>
        </div>
        <p className="leading-relaxed text-slate-300">
          Nexus Hotspot ini berjalan dalam mode demonstrasi preview client-side. Dalam implementasi server nyata, 
          form di atas akan memicu rute backend Node.js menggunakan file <code className="font-mono bg-slate-900 border border-slate-750 px-1 py-0.5 rounded text-amber-400">node-routeros</code> atau 
          <code className="font-mono bg-slate-900 border border-slate-750 px-1 py-0.5 rounded text-amber-400">mikrotik-node</code> API client. Backend bertugas mem-proxy pertukaran data TCP API menuju Router mikrotik Anda secara aman.
        </p>
      </div>

    </div>
  );
}
