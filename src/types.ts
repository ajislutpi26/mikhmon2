export interface HotspotUser {
  id: string;
  username: string;
  ipAddress: string;
  macAddress: string;
  uptime: number; // in seconds, will increment over time for simulation
  txBytes: number; // bytes sent (Upload)
  rxBytes: number; // bytes received (Download)
  totalBytes: number; // total traffic
  status: 'Connected' | 'Bypassed' | 'Expired';
  profile: string;
}

export interface Voucher {
  id: string;
  code: string;
  username: string; // usually same as code / password for hotspot
  password?: string;
  duration: string;
  limitBytes?: number; // optional, limit size in bytes
  limitString?: string; // friendly representation (e.g. 1 GB)
  profile: string; // e.g. "1 Hour Member"
  creationDate: string;
  price: number; // in IDR/Rp
  isUsed: boolean;
  batchId: string;
}

export interface RouterConfig {
  id: string;
  name: string;
  ipAddress: string;
  username: string;
  password?: string;
  port: number;
  isActive: boolean;
}

export interface TrafficDataPoint {
  time: string;
  upload: number; // MBs
  download: number; // MBs
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}
