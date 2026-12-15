import { useCallback, useEffect, useState } from 'react';
import {
  getDemoLocationFix,
  GpsFix,
  requestDeviceGps,
} from '../services/gpsService';

export function useGeolocation() {
  const [fix, setFix] = useState<GpsFix>(() =>
    getDemoLocationFix(
      'Demo Junction loaded. Tap "Use Live GPS" to query smartphone location.',
      'idle'
    )
  );
  const [isLoading, setIsLoading] = useState(false);

  const refreshGps = useCallback(async () => {
    setIsLoading(true);
    setFix((prev) => ({ ...prev, status: 'requesting' }));
    const nextFix = await requestDeviceGps();
    setFix(nextFix);
    setIsLoading(false);
    return nextFix;
  }, []);

  // Attempt silent permission check if Permissions API is supported so granted GPS auto-locks
  useEffect(() => {
    if (
      typeof navigator !== 'undefined' &&
      'permissions' in navigator &&
      typeof navigator.permissions.query === 'function'
    ) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => {
          if (res.state === 'granted') {
            refreshGps();
          }
        })
        .catch(() => undefined);
    }
  }, [refreshGps]);

  return {
    fix,
    isLoading,
    refreshGps,
  };
}
