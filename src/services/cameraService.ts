export type CameraPermissionState =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'unavailable';

export async function startCameraStream(
  facingMode: 'environment' | 'user' = 'environment'
): Promise<MediaStream> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    !navigator.mediaDevices.getUserMedia
  ) {
    throw new Error('Browser Camera API (getUserMedia) is unavailable in this environment.');
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });
  } catch (err) {
    // Retry with unconstrained video if environment constraint fails on desktop webcams
    if (facingMode === 'environment') {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      } catch (fallbackErr) {
        throw fallbackErr;
      }
    }
    throw err;
  }
}

export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return;
  stream.getTracks().forEach((track) => track.stop());
}
