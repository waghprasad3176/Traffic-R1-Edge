import { DEMO_JUNCTIONS } from '../assets/junctionData';
import { JunctionNode } from '../types/traffic';

export type GpsStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable';

export interface GpsFix {
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  source: 'GPS' | 'DEMO';
  status: GpsStatus;
  nearestJunction: JunctionNode;
  message: string;
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestDemoJunction(lat: number, lng: number): JunctionNode {
  let best = DEMO_JUNCTIONS[0];
  let bestDist = Infinity;
  for (const j of DEMO_JUNCTIONS) {
    const d = haversineKm(lat, lng, j.lat, j.lng);
    if (d < bestDist) {
      bestDist = d;
      best = j;
    }
  }
  return best;
}

export function getDemoLocationFix(reason: string, status: GpsStatus): GpsFix {
  const demo = DEMO_JUNCTIONS[0];
  return {
    lat: demo.lat,
    lng: demo.lng,
    accuracyMeters: null,
    source: 'DEMO',
    status,
    nearestJunction: demo,
    message: reason,
  };
}

export function requestDeviceGps(): Promise<GpsFix> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      resolve(
        getDemoLocationFix(
          'Browser Geolocation unavailable — using Demo Location.',
          'unavailable'
        )
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const nearest = findNearestDemoJunction(lat, lng);
        const distKm = haversineKm(lat, lng, nearest.lat, nearest.lng);
        const junctionLabel: JunctionNode =
          distKm <= 5
            ? { ...nearest, isDemoFallback: false }
            : {
                id: 'live-gps-node',
                name: 'Smartphone Edge Station (Live GPS)',
                city: 'Active Field Position',
                corridor: `Nearest corridor ref: ${nearest.name} (${distKm.toFixed(1)} km)`,
                lat,
                lng,
                congestion: 'Moderate',
                estimatedVehicles: 18,
                recommendedGreenSec: 22,
                isDemoFallback: false,
              };

        resolve({
          lat,
          lng,
          accuracyMeters: Math.round(pos.coords.accuracy),
          source: 'GPS',
          status: 'active',
          nearestJunction: junctionLabel,
          message: `GPS locked (±${Math.round(pos.coords.accuracy)} m)`,
        });
      },
      (err) => {
        const denied = err.code === err.PERMISSION_DENIED;
        resolve(
          getDemoLocationFix(
            denied
              ? 'GPS permission denied — showing Demo Location (Silk Board Junction).'
              : 'GPS signal timed out — showing Demo Location (Silk Board Junction).',
            denied ? 'denied' : 'unavailable'
          )
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 30000,
      }
    );
  });
}
