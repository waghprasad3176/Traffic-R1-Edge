import { CongestionLevel, Direction, VehicleCategory } from '../types/traffic';

export const VEHICLE_META: Record<
  VehicleCategory,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
  }
> = {
  car: {
    label: 'Car',
    shortLabel: 'CAR',
    color: '#00D9FF',
    bgClass: 'bg-[#00D9FF]/15',
    borderClass: 'border-[#00D9FF]',
    textClass: 'text-[#00D9FF]',
  },
  motorcycle: {
    label: 'Motorcycle',
    shortLabel: 'MOTO',
    color: '#8B5CF6',
    bgClass: 'bg-[#8B5CF6]/15',
    borderClass: 'border-[#8B5CF6]',
    textClass: 'text-[#8B5CF6]',
  },
  'auto-rickshaw': {
    label: 'Auto-rickshaw',
    shortLabel: 'AUTO',
    color: '#FFB020',
    bgClass: 'bg-[#FFB020]/15',
    borderClass: 'border-[#FFB020]',
    textClass: 'text-[#FFB020]',
  },
  bus: {
    label: 'Bus',
    shortLabel: 'BUS',
    color: '#00E676',
    bgClass: 'bg-[#00E676]/15',
    borderClass: 'border-[#00E676]',
    textClass: 'text-[#00E676]',
  },
  truck: {
    label: 'Truck',
    shortLabel: 'TRUCK',
    color: '#FF4757',
    bgClass: 'bg-[#FF4757]/15',
    borderClass: 'border-[#FF4757]',
    textClass: 'text-[#FF4757]',
  },
};

export const DIRECTION_LABELS: Record<Direction, string> = {
  N: 'Northbound (N)',
  S: 'Southbound (S)',
  E: 'Eastbound (E)',
  W: 'Westbound (W)',
};

export function formatTimeClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function getCongestionColor(level: CongestionLevel): {
  hex: string;
  badge: string;
} {
  switch (level) {
    case 'Low':
      return {
        hex: '#00E676',
        badge: 'bg-[#00E676]/15 text-[#00E676] border-[#00E676]/30',
      };
    case 'Moderate':
      return {
        hex: '#00D9FF',
        badge: 'bg-[#00D9FF]/15 text-[#00D9FF] border-[#00D9FF]/30',
      };
    case 'High':
      return {
        hex: '#FFB020',
        badge: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30',
      };
    case 'Critical':
      return {
        hex: '#FF4757',
        badge: 'bg-[#FF4757]/15 text-[#FF4757] border-[#FF4757]/30',
      };
  }
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString();
}
