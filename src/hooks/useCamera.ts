import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CameraPermissionState,
  startCameraStream,
  stopCameraStream,
} from '../services/cameraService';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraPermissionState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );

  const stop = useCallback(() => {
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
    setError(null);
  }, []);

  const start = useCallback(
    async (requestedFacing: 'environment' | 'user' = facingMode) => {
      setStatus('requesting');
      setError(null);
      stopCameraStream(streamRef.current);
      try {
        const stream = await startCameraStream(requestedFacing);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setFacingMode(requestedFacing);
        setStatus('active');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Camera access denied or unavailable.';
        const isDenied =
          msg.toLowerCase().includes('denied') ||
          msg.toLowerCase().includes('permission') ||
          msg.toLowerCase().includes('notallowed');
        setStatus(isDenied ? 'denied' : 'unavailable');
        setError(msg);
      }
    },
    [facingMode]
  );

  useEffect(() => {
    return () => {
      stopCameraStream(streamRef.current);
    };
  }, []);

  return {
    videoRef,
    status,
    error,
    facingMode,
    start,
    stop,
  };
}
