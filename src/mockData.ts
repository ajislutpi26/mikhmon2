import { HotspotUser, Voucher, RouterConfig, TrafficDataPoint } from './types';

// Helper to format bytes
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Generate realistic 24 hours smooth traffic log (Upload/Download)
export const generateTrafficLogs = (): TrafficDataPoint[] => {
  const data: TrafficDataPoint[] = [];
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = i.toString().padStart(2, '0');
    return `${h}:00`;
  });

  hours.forEach((time, index) => {
    // Traffic peaks around 20:00 - 22:00
    const factor = index >= 18 && index <= 23 ? 2.5 : index >= 0 && index <= 5 ? 0.3 : 1.2;
    const downloadSeed = 100 + Math.sin(index / 3) * 60 + Math.random() * 30;
    const uploadSeed = 30 + Math.sin(index / 3) * 15 + Math.random() * 10;
    
    data.push({
      time,
      download: Math.round(downloadSeed * factor * 10) / 10, // in Mbps or MB
      upload: Math.round(uploadSeed * factor * 10) / 10,
    });
  });

  return data;
};

// Top active users
export const initialActiveUsers: HotspotUser[] = [
  {
    id: 'usr-1',
    username: 'rahmat_ganteng',
    ipAddress: '192.168.88.101',
    macAddress: 'D8:F2:74:AC:4B:11',
    uptime: 4850, // seconds
    txBytes: 450 * 1024 * 1024, // 450 MB Upload
    rxBytes: 1540 * 1024 * 1024, // 1.5 GB Download
    totalBytes: 1990 * 1024 * 1024,
    status: 'Connected',
    profile: 'Vip_Unlimited',
  },
  {
    id: 'usr-2',
    username: 'budi_gaming',
    ipAddress: '192.168.88.142',
    macAddress: 'E4:90:7E:21:BC:0A',
    uptime: 7210,
    txBytes: 180 * 1024 * 1024,
    rxBytes: 980 * 1024 * 1024,
    totalBytes: 1160 * 1024 * 1024,
    status: 'Connected',
    profile: '1_Day_Quota',
  },
  {
    id: 'usr-3',
    username: 'siska_99',
    ipAddress: '192.168.88.89',
    macAddress: '00:1A:11:F3:1E:E2',
    uptime: 1240,
    txBytes: 50 * 1024 * 1024,
    rxBytes: 310 * 1024 * 1024,
    totalBytes: 360 * 1024 * 1024,
    status: 'Connected',
    profile: '3_Hour_Speed',
  },
  {
    id: 'usr-4',
    username: 'warkop_wifi_7',
    ipAddress: '192.168.88.22',
    macAddress: '7C:B0:C2:55:FF:3E',
    uptime: 43200, // 12 hours
    txBytes: 1200 * 1024 * 1024,
    rxBytes: 5400 * 1024 * 1024,
    totalBytes: 6600 * 1024 * 1024,
    status: 'Bypassed',
    profile: 'Premium_Unlimited',
  },
  {
    id: 'usr-5',
    username: 'lia_nur',
    ipAddress: '192.168.88.115',
    macAddress: 'BC:DD:C2:90:AB:ED',
    uptime: 9540,
    txBytes: 90 * 1024 * 1024,
    rxBytes: 420 * 1024 * 1024,
    totalBytes: 510 * 1024 * 1024,
    status: 'Connected',
    profile: '1_Day_Quota',
  },
  {
    id: 'usr-6',
    username: 'andi_setiawan',
    ipAddress: '192.168.88.120',
    macAddress: 'AC:77:FF:3E:12:0A',
    uptime: 3600,
    txBytes: 120 * 1024 * 1024,
    rxBytes: 512 * 1024 * 1024,
    totalBytes: 632 * 1024 * 1024,
    status: 'Connected',
    profile: '3_Hour_Speed',
  },
  {
    id: 'usr-7',
    username: 'makan_siang_member',
    ipAddress: '192.168.88.150',
    macAddress: '90:B1:1C:12:34:56',
    uptime: 1800,
    txBytes: 45 * 1024 * 1024,
    rxBytes: 250 * 1024 * 1024,
    totalBytes: 295 * 1024 * 1024,
    status: 'Connected',
    profile: '1_Hour_Member',
  }
];

// Initial vouchers list
export const initialVouchers: Voucher[] = [
  ...Array.from({ length: 4 }, (_, idx) => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    return {
      id: `voucher-a-${idx}`,
      code,
      username: code,
      password: code,
      duration: '1h',
      limitString: '500 MB',
      profile: '1_Hour_Member',
      creationDate: '2026-06-01',
      price: 2000,
      isUsed: false,
      batchId: 'batch-jun-01',
    };
  }),
  ...Array.from({ length: 5 }, (_, idx) => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    return {
      id: `voucher-b-${idx}`,
      code,
      username: code,
      password: code,
      duration: '1d',
      limitString: '2 GB',
      profile: '1_Day_Quota',
      creationDate: '2026-06-01',
      price: 5000,
      isUsed: false,
      batchId: 'batch-jun-01',
    };
  }),
  ...Array.from({ length: 3 }, (_, idx) => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    return {
      id: `voucher-c-${idx}`,
      code,
      username: code,
      password: code,
      duration: '1w',
      limitString: 'Unlimited',
      profile: 'Vip_Unlimited',
      creationDate: '2026-05-28',
      price: 25000,
      isUsed: true,
      batchId: 'batch-may-28',
    };
  })
];

// Initial routers
export const initialRouters: RouterConfig[] = [
  {
    id: 'router-1',
    name: 'MikroTik CCR2004 Utama',
    ipAddress: '192.168.88.1',
    username: 'admin',
    password: 'password_aman_123',
    port: 8728,
    isActive: true,
  },
  {
    id: 'router-2',
    name: 'MikroTik hAP ac2 Cafe',
    ipAddress: '192.168.100.1',
    username: 'cafe_admin',
    password: 'password_cafe_99',
    port: 8728,
    isActive: false,
  }
];
