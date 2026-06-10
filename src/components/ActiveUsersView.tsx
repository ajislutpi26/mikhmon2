import React, { useState } from 'react';
import { Search, Filter, Trash2, WifiOff, Users, ArrowUpDown } from 'lucide-react';
import { HotspotUser } from '../types';
import { formatBytes } from '../mockData';

interface ActiveUsersViewProps {
  activeUsers: HotspotUser[];
  onDisconnect: (id: string, username: string) => void;
  isLoading: boolean;
}

// Format seconds into dd:hh:mm:ss or hh:mm:ss or mm:ss
export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const dDisplay = d > 0 ? `${d}d ` : '';
  const hDisplay = h.toString().padStart(2, '0');
  const mDisplay = m.toString().padStart(2, '0');
  const sDisplay = s.toString().padStart(2, '0');

  return `${dDisplay}${hDisplay}:${mDisplay}:${sDisplay}`;
}

export default function ActiveUsersView({
  activeUsers,
  onDisconnect,
  isLoading,
}: ActiveUsersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProfile, setSelectedProfile] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'username' | 'uptime' | 'traffic'>('username');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Find unique profiles for filtering list
  const uniqueProfiles = ['All', ...Array.from(new Set(activeUsers.map(u => u.profile)))];

  // Handle live search & filters
  const filteredUsers = activeUsers
    .filter((user) => {
      const matchesSearch =
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.ipAddress.includes(searchTerm) ||
        user.macAddress.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesProfile = selectedProfile === 'All' || user.profile === selectedProfile;
      const matchesStatus = selectedStatus === 'All' || user.status === selectedStatus;

      return matchesSearch && matchesProfile && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'username') {
        comparison = a.username.localeCompare(b.username);
      } else if (sortBy === 'uptime') {
        comparison = a.uptime - b.uptime;
      } else if (sortBy === 'traffic') {
        comparison = a.totalBytes - b.totalBytes;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSort = (field: 'username' | 'uptime' | 'traffic') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-slate-800/50 rounded-xl"></div>
        <div className="h-96 bg-slate-800/50 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Title */}
      <div>
        <h2 id="active-users-title" className="text-2xl font-bold text-white tracking-tight">
          Manajemen User Aktif
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Monitor, cari, saring, dan kelola sesi hotspot yang sedang tersambung ke router
        </p>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl flex flex-col lg:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          <input
            type="text"
            placeholder="Cari Username, IP, atau MAC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-700/80 rounded-xl py-2.5 pl-11 pr-4 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-sky-500 transition-all"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Profile Filter */}
          <div className="flex items-center gap-2 bg-slate-900/40 px-3 py-1.5 rounded-xl border border-slate-700/60 text-xs text-slate-300 w-full sm:w-auto">
            <span className="text-slate-400 text-[11px] uppercase font-semibold">Profile:</span>
            <select
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              {uniqueProfiles.map((p) => (
                <option key={p} value={p} className="bg-slate-800 text-white">
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-slate-900/40 px-3 py-1.5 rounded-xl border border-slate-700/60 text-xs text-slate-300 w-full sm:w-auto">
            <span className="text-slate-400 text-[11px] uppercase font-semibold">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-800">Semua</option>
              <option value="Connected" className="bg-slate-800">Connected</option>
              <option value="Bypassed" className="bg-slate-800">Bypassed</option>
            </select>
          </div>

          {/* Sort Buttons for Mobile */}
          <div className="lg:hidden flex items-center gap-2 w-full justify-between mt-1">
            <span className="text-xs text-slate-400">Urutkan:</span>
            <div className="flex gap-2">
              <button
                onClick={() => toggleSort('username')}
                className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${sortBy === 'username' ? 'bg-sky-500/20 text-sky-400 border-sky-500/40' : 'bg-slate-900/20 text-slate-400 border-slate-700'}`}
              >
                Nama
              </button>
              <button
                onClick={() => toggleSort('uptime')}
                className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${sortBy === 'uptime' ? 'bg-sky-500/20 text-sky-400 border-sky-500/40' : 'bg-slate-900/20 text-slate-400 border-slate-700'}`}
              >
                Uptime
              </button>
              <button
                onClick={() => toggleSort('traffic')}
                className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${sortBy === 'traffic' ? 'bg-sky-500/20 text-sky-400 border-sky-500/40' : 'bg-slate-900/20 text-slate-400 border-slate-700'}`}
              >
                Traffic
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container - Desktop Table & Mobile Stacked Cards */}
      <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl overflow-hidden">
        
        {/* Desktop View (hidden on small/medium screens) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase text-slate-400 bg-slate-900/60 font-semibold tracking-wider">
              <tr>
                <th className="py-4 px-5">
                  <button 
                    onClick={() => toggleSort('username')} 
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    Username <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-4 px-5">IP / Mac Address</th>
                <th className="py-4 px-5">
                  <button 
                    onClick={() => toggleSort('uptime')} 
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    Uptime <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-4 px-5">Upload / Download</th>
                <th className="py-4 px-5">
                  <button 
                    onClick={() => toggleSort('traffic')} 
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    Total Trafik <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    <Users className="w-10 h-10 mx-auto opacity-20 mb-3" />
                    Tidak ada user aktif yang cocok dengan filter atau kata kunci.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr 
                    key={user.id} 
                    className="hover:bg-slate-700/20 transition-all duration-150"
                  >
                    {/* Username Column */}
                    <td className="py-4 px-5">
                      <div>
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${user.status === 'Bypassed' ? 'bg-purple-400' : 'bg-emerald-500'} animate-pulse`}></span>
                          {user.username}
                        </div>
                        <span className="text-[10px] text-slate-400 bg-slate-900/40 px-2 py-0.5 rounded-full border border-slate-700/30 mt-1 inline-block">
                          {user.profile}
                        </span>
                      </div>
                    </td>

                    {/* Network Info */}
                    <td className="py-4 px-5">
                      <div className="font-mono text-xs text-slate-300">{user.ipAddress}</div>
                      <div className="font-mono text-[10px] text-slate-400 mt-0.5">{user.macAddress}</div>
                    </td>

                    {/* Live Uptime */}
                    <td className="py-4 px-5 font-mono text-xs">
                      {formatUptime(user.uptime)}
                    </td>

                    {/* Up/Down breakdown */}
                    <td className="py-4 px-5 text-xs text-slate-400">
                      <div className="flex items-center gap-1">
                        <span className="text-emerald-400 font-medium">↑</span> {formatBytes(user.txBytes)}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-sky-400 font-medium">↓</span> {formatBytes(user.rxBytes)}
                      </div>
                    </td>

                    {/* Total traffic weight */}
                    <td className="py-4 px-5 font-mono text-xs font-semibold text-sky-400">
                      {formatBytes(user.totalBytes)}
                    </td>

                    {/* Connection status tag */}
                    <td className="py-4 px-5">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        user.status === 'Connected'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>
                        {user.status}
                      </span>
                    </td>

                    {/* Disconnect Button */}
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => onDisconnect(user.id, user.username)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-transparent transition-all duration-150"
                        title="Disconnect User"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View (cards rendering) */}
        <div className="block md:hidden p-4 space-y-4">
          {filteredUsers.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              <Users className="w-10 h-10 mx-auto opacity-20 mb-3" />
              Tidak ada data user.
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div 
                key={user.id} 
                className="bg-slate-900/40 border border-slate-700/60 p-4 rounded-xl space-y-3 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-12 h-12 bg-sky-500/5 rounded-full blur-xl"></div>
                
                {/* Mobile Header: Username & status */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${user.status === 'Bypassed' ? 'bg-purple-400' : 'bg-emerald-500'} animate-pulse`}></span>
                      {user.username}
                    </h4>
                    <span className="text-[10px] text-slate-400 bg-slate-950/60 px-2.5 py-0.5 rounded-full border border-slate-700/50 mt-1 inline-block">
                      {user.profile}
                    </span>
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                    user.status === 'Connected'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                  }`}>
                    {user.status}
                  </span>
                </div>

                {/* Mobile Stats Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs pt-1.5 border-t border-slate-700/20">
                  <div>
                    <p className="text-slate-500 text-[10px] uppercase font-semibold">IP Address</p>
                    <p className="font-mono text-slate-300 mt-0.5">{user.ipAddress}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] uppercase font-semibold">Mac Address</p>
                    <p className="font-mono text-slate-400 mt-0.5">{user.macAddress}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] uppercase font-semibold">Uptime Sesi</p>
                    <p className="font-mono text-slate-300 mt-0.5">{formatUptime(user.uptime)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] uppercase font-semibold">Total Trafik</p>
                    <p className="font-mono text-sky-400 font-semibold mt-0.5">{formatBytes(user.totalBytes)}</p>
                  </div>
                </div>

                {/* Mobile Traffic Details */}
                <div className="flex items-center justify-between text-[11px] text-slate-450 bg-slate-950/30 px-3 py-1.5 rounded-lg">
                  <div>
                    <span className="text-emerald-450">Upl:</span> {formatBytes(user.txBytes)}
                  </div>
                  <div>
                    <span className="text-sky-455">Dwn:</span> {formatBytes(user.rxBytes)}
                  </div>
                </div>

                {/* Mobile disconnect action */}
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => onDisconnect(user.id, user.username)}
                    className="w-full flex justify-center items-center gap-1.5 py-2 rounded-xl bg-rose-500/10 active:bg-rose-500/20 text-rose-450 border border-rose-500/20 text-xs font-semibold"
                  >
                    <WifiOff className="w-3.5 h-3.5" />
                    Disconnect Sesi
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
