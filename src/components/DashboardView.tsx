import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Users, Activity, Ticket, Award, WifiOff, RefreshCw } from 'lucide-react';
import { HotspotUser, TrafficDataPoint } from '../types';
import { formatBytes } from '../mockData';
import toast from 'react-hot-toast';

interface DashboardViewProps {
  activeUsers: HotspotUser[];
  voucherCount: number;
  trafficLogs: TrafficDataPoint[];
  onDisconnect: (id: string, username: string) => void;
  isLoading: boolean;
}

export default function DashboardView({
  activeUsers,
  voucherCount,
  trafficLogs,
  onDisconnect,
  isLoading,
}: DashboardViewProps) {
  // Simple loading skeletons if loading is true
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 bg-slate-800/50 rounded-2xl border border-slate-700/50"></div>
          ))}
        </div>
        <div className="bg-slate-800/50 h-80 rounded-2xl border border-slate-700/50"></div>
        <div className="bg-slate-800/50 h-64 rounded-2xl border border-slate-700/50"></div>
      </div>
    );
  }

  // Calculate total active traffic
  const totalTrafficBytes = activeUsers.reduce((sum, u) => sum + u.totalBytes, 0);
  const formattedTraffic = formatBytes(totalTrafficBytes);

  // Sorting users by weight to find top contributors
  const topUsers = [...activeUsers]
    .sort((a, b) => b.totalBytes - a.totalBytes)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Heading banner inside Router context */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 id="dashboard-title" className="text-2xl font-bold text-white tracking-tight sm:text-3xl">
            Sistem Informasi Hotspot
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Status real-time MikroTik RouterOS v7.14 • Server Utama Aktif
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-full text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          KONEKSI AMAN (API PORT 8728)
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Stat 1: Active Users */}
        <div className="relative group overflow-hidden bg-slate-800/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:border-sky-500/45">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-2xl group-hover:bg-sky-500/10 transition-all"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">User Aktif</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
                {activeUsers.length}
              </h3>
            </div>
            <div className="bg-sky-500/10 text-sky-400 p-2.5 rounded-xl border border-sky-500/15">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-sky-400/90 font-medium">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping"></span>
            Simulasi Live monitoring
          </div>
        </div>

        {/* Stat 2: Active Traffic */}
        <div className="relative group overflow-hidden bg-slate-800/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:border-emerald-500/45">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Lalu Lintas Data</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
                {formattedTraffic}
              </h3>
            </div>
            <div className="bg-emerald-500/10 text-emerald-400 p-2.5 rounded-xl border border-emerald-500/15">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-400/90 font-medium">
            <span>↑ formatBytes(totalBytes)</span>
          </div>
        </div>

        {/* Stat 3: Available Vouchers */}
        <div className="relative group overflow-hidden bg-slate-800/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:border-purple-500/45">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Voucher Tersedia</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
                {voucherCount}
              </h3>
            </div>
            <div className="bg-purple-500/10 text-purple-400 p-2.5 rounded-xl border border-purple-500/15">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-purple-400/90 font-medium">
            <span>Disimpan di LocalState & DB</span>
          </div>
        </div>

        {/* Stat 4: Peak Hours */}
        <div className="relative group overflow-hidden bg-slate-800/60 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:border-amber-500/45">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Waktu Terpadat</p>
              <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
                21:00 WITA
              </h3>
            </div>
            <div className="bg-amber-500/10 text-amber-400 p-2.5 rounded-xl border border-amber-500/15">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-amber-400/90 font-medium">
            <span>Rata-rata 4.8 Gbps peak</span>
          </div>
        </div>
      </div>

      {/* Traffic Recharts Graph (Smooth Area) */}
      <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-5 rounded-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Grafik Lalu Lintas Hotspot (24 Jam Terakhir)
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Visualisasi dynamic upload / download traffic dalam satuan Mbps
            </p>
          </div>
          <div className="flex gap-4 text-xs font-medium bg-slate-900/40 p-2 rounded-xl border border-slate-700/40">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-gradient-to-r from-sky-500 to-blue-600 block"></span>
              <span className="text-slate-300">Download Traffic</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-gradient-to-r from-emerald-400 to-teal-500 block"></span>
              <span className="text-slate-300">Upload Traffic</span>
            </div>
          </div>
        </div>

        {/* Graph Container */}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trafficLogs}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorDownload" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="colorUpload" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
                unit="MB"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  borderColor: '#475569',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="download"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorDownload)"
                name="Download"
              />
              <Area
                type="monotone"
                dataKey="upload"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorUpload)"
                name="Upload"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top 5 Active Users Table Container */}
      <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/10">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Top 5 Konsumen Data</h3>
            <p className="text-slate-400 text-xs mt-0.5">Pengguna hotspot dengan lalu lintas data terberat saat ini</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase text-slate-400 bg-slate-900/60 font-semibold tracking-wider">
              <tr>
                <th className="py-3 px-5">Nama Username</th>
                <th className="py-3 px-5">IP Address</th>
                <th className="py-3 px-5">Mac Address</th>
                <th className="py-3 px-5">Total Pemakaian</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {topUsers.map((user) => (
                <tr 
                  key={user.id} 
                  className="hover:bg-slate-700/20 transition-all duration-150"
                >
                  <td className="py-3.5 px-5 font-medium text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
                    {user.username}
                  </td>
                  <td className="py-3.5 px-5 font-mono text-xs">{user.ipAddress}</td>
                  <td className="py-3.5 px-5 font-mono text-xs text-slate-400">{user.macAddress}</td>
                  <td className="py-3.5 px-5">
                    <span className="text-sky-400 font-semibold">{formatBytes(user.totalBytes)}</span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => onDisconnect(user.id, user.username)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/25 transition-all duration-150"
                      title="Putus Koneksi"
                    >
                      <WifiOff className="w-3.5 h-3.5" />
                      Disconnect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
