import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Cpu,
  Image as ImageIcon,
  RefreshCw,
  Scan,
  Upload,
} from 'lucide-react';
import { DEMO_SCANNER_SCENES } from '../assets/junctionData';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';
import { useCamera } from '../hooks/useCamera';
import { getInferenceService } from '../services/inferenceService';
import { InferenceResult, VehicleCategory } from '../types/traffic';
import { getCongestionColor, VEHICLE_META } from '../utils/formatters';

interface ScannerPageProps {
  inferenceBackend: 'demo' | 'onnx-web';
  onCameraStatusChange?: (status: 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable') => void;
}

type FeedMode = 'demo' | 'camera' | 'upload';

const CATEGORY_ORDER: VehicleCategory[] = [
  'car',
  'motorcycle',
  'auto-rickshaw',
  'bus',
  'truck',
];

export function ScannerPage({
  inferenceBackend,
  onCameraStatusChange,
}: ScannerPageProps) {
  const camera = useCamera();

  useEffect(() => {
    onCameraStatusChange?.(camera.status);
    return () => {
      onCameraStatusChange?.('idle');
    };
  }, [camera.status, onCameraStatusChange]);
  const [feedMode, setFeedMode] = useState<FeedMode>('demo');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [scanActive, setScanActive] = useState(true);
  const [tick, setTick] = useState(0);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedKind, setUploadedKind] = useState<'image' | 'video' | null>(
    null
  );
  const [result, setResult] = useState<InferenceResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const service = useMemo(
    () => getInferenceService(inferenceBackend),
    [inferenceBackend]
  );

  // Clean up object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  // Periodic scanner inference tick
  useEffect(() => {
    if (!scanActive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 650);
    return () => window.clearInterval(id);
  }, [scanActive]);

  useEffect(() => {
    let cancelled = false;
    service
      .detectFrame({
        sceneIndex,
        tick,
        sourceType: feedMode,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      });
    return () => {
      cancelled = true;
    };
  }, [service, sceneIndex, tick, feedMode]);

  const handleStartCamera = async () => {
    setFeedMode('camera');
    await camera.start('environment');
  };

  const handleStopCamera = () => {
    camera.stop();
    setFeedMode('demo');
  };

  const handleSwitchMode = async (next: FeedMode) => {
    if (next === 'camera') {
      await handleStartCamera();
    } else {
      camera.stop();
      setFeedMode(next);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    camera.stop();
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setUploadedKind(file.type.startsWith('video/') ? 'video' : 'image');
    setFeedMode('upload');
  };

  const currentScene =
    DEMO_SCANNER_SCENES[sceneIndex % DEMO_SCANNER_SCENES.length];
  const densityTone = result
    ? getCongestionColor(result.densityLevel)
    : getCongestionColor('Low');

  // True only when in Demo Mode AND demo service is selected
  const showDemoBoxes =
    feedMode === 'demo' && inferenceBackend === 'demo' && (result?.boxes.length ?? 0) > 0;

  return (
    <div className="space-y-4 pb-6">
      {/* Mode Switch & Controls */}
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StatusBadge tone="purple" pulse={scanActive}>
              <Cpu className="h-3 w-3" />
              SIMULATION MODE
            </StatusBadge>
            <span className="text-[11px] text-[#94A3B8]">
              {service.isModelLoaded
                ? 'On-device model active'
                : 'No live YOLOv8n weights loaded'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-[#070B14] p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => handleSwitchMode('demo')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                feedMode === 'demo'
                  ? 'bg-[#00D9FF]/20 text-[#00D9FF]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Demo Scene
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('camera')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                feedMode === 'camera'
                  ? 'bg-[#00E676]/20 text-[#00E676]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Live Camera
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {camera.status === 'active' ? (
            <>
              <button
                type="button"
                onClick={handleStopCamera}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF4757]/40 bg-[#FF4757]/15 px-3 py-1.5 text-xs font-semibold text-[#FF4757]"
              >
                <CameraOff className="h-3.5 w-3.5" />
                Stop Camera
              </button>
              <button
                type="button"
                onClick={() =>
                  camera.start(
                    camera.facingMode === 'environment' ? 'user' : 'environment'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#151F30] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#00D9FF]" />
                Flip Lens
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartCamera}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/40 bg-[#00D9FF]/15 px-3 py-1.5 text-xs font-semibold text-[#00D9FF]"
            >
              <Camera className="h-3.5 w-3.5" />
              Start Camera
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#151F30] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#00D9FF]/40"
          >
            <Upload className="h-3.5 w-3.5 text-[#8B5CF6]" />
            Upload Image / Video
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setScanActive((s) => !s)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              scanActive
                ? 'border-[#00E676]/35 bg-[#00E676]/12 text-[#00E676]'
                : 'border-slate-700 bg-[#151F30] text-[#94A3B8]'
            }`}
          >
            <Scan className="h-3.5 w-3.5" />
            {scanActive ? 'Scanning On' : 'Scanning Paused'}
          </button>
        </div>

        {feedMode === 'demo' && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {DEMO_SCANNER_SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setSceneIndex(idx)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  sceneIndex === idx
                    ? 'border-[#00D9FF]/50 bg-[#00D9FF]/12 text-[#00D9FF]'
                    : 'border-slate-800 bg-[#070B14] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {scene.title.replace(' (Demo Frame)', '')}
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Smartphone Camera Viewfinder */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#050811] shadow-glass">
        {/* Top HUD overlay inside viewfinder */}
        <div className="absolute top-2.5 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 rounded-lg bg-[#070B14]/85 px-2.5 py-1 border border-slate-700/70 backdrop-blur">
            <span
              className={`h-2 w-2 rounded-full ${
                feedMode === 'camera' && camera.status === 'active'
                  ? 'bg-[#00E676] animate-pulse'
                  : 'bg-[#FFB020]'
              }`}
            />
            <span className="font-mono text-[10px] font-bold text-[#F8FAFC]">
              {feedMode === 'camera'
                ? 'LIVE CAMERA — SIMULATION MODE'
                : feedMode === 'upload'
                  ? 'UPLOADED MEDIA — SIMULATION MODE'
                  : 'DEMO FRAME — SIMULATION MODE'}
            </span>
          </div>
          <div className="rounded-lg bg-[#070B14]/85 px-2.5 py-1 border border-slate-700/70 font-mono text-[10px] text-[#00D9FF] backdrop-blur">
            {result?.fps ? `${result.fps} FPS` : 'FPS: N/A'} •{' '}
            {result?.latencyMs ? `${result.latencyMs} ms` : 'LATENCY: N/A'}
          </div>
        </div>

        {/* Viewfinder Content */}
        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
          {/* 1. Live Camera Feed */}
          <video
            ref={camera.videoRef}
            playsInline
            muted
            autoPlay
            className={`h-full w-full object-cover ${
              feedMode === 'camera' && camera.status === 'active'
                ? 'block'
                : 'hidden'
            }`}
          />

          {/* Camera permission / error fallback */}
          {feedMode === 'camera' && camera.status !== 'active' && (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <AlertCircle className="h-9 w-9 text-[#FFB020]" />
              <p className="mt-2.5 text-sm font-semibold text-[#F8FAFC]">
                {camera.status === 'requesting'
                  ? 'Requesting smartphone camera permission…'
                  : 'Camera Access Not Active'}
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#94A3B8]">
                {camera.error ??
                  'Allow browser camera access to preview live roadside footage, or switch back to Demo Scene.'}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleStartCamera}
                  className="rounded-xl bg-[#00D9FF]/20 border border-[#00D9FF]/40 px-3 py-1.5 text-xs font-semibold text-[#00D9FF]"
                >
                  Retry Camera
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('demo')}
                  className="rounded-xl bg-[#151F30] border border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]"
                >
                  Use Demo Scene
                </button>
              </div>
            </div>
          )}

          {/* 2. Uploaded Media Preview */}
          {feedMode === 'upload' && uploadedUrl && (
            <>
              {uploadedKind === 'video' ? (
                <video
                  src={uploadedUrl}
                  controls
                  autoPlay
                  loop
                  muted
                  className="h-full w-full object-contain bg-black"
                />
              ) : (
                <img
                  src={uploadedUrl}
                  alt="Uploaded traffic media"
                  className="h-full w-full object-contain bg-black"
                />
              )}
            </>
          )}

          {/* 3. Demo Scene Synthetic Road Backdrop (with visible stylized vehicles matching bounding boxes) */}
          {feedMode === 'demo' && (
            <svg
              viewBox="0 0 1000 625"
              preserveAspectRatio="none"
              className="h-full w-full bg-[#090F1D]"
            >
              {/* Dusk urban sky & horizon */}
              <defs>
                <linearGradient id="roadSurface" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#141E30" />
                  <stop offset="100%" stopColor="#0D1422" />
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="1000" height="160" fill="#0B1221" />
              {/* City skyline silhouettes */}
              <rect x="40" y="65" width="75" height="95" fill="#111A2E" />
              <rect x="135" y="42" width="95" height="118" fill="#131E34" />
              <rect x="260" y="80" width="80" height="80" fill="#101829" />
              <rect x="640" y="55" width="110" height="105" fill="#131E34" />
              <rect x="780" y="72" width="90" height="88" fill="#111A2E" />
              {/* Asphalt perspective */}
              <polygon
                points="0,160 1000,160 1000,625 0,625"
                fill="url(#roadSurface)"
              />
              {/* Lane markings */}
              <line
                x1="280"
                y1="160"
                x2="120"
                y2="625"
                stroke="#475569"
                strokeDasharray="24 18"
                strokeWidth="4"
              />
              <line
                x1="500"
                y1="160"
                x2="500"
                y2="625"
                stroke="#FFB020"
                strokeOpacity="0.45"
                strokeWidth="5"
              />
              <line
                x1="720"
                y1="160"
                x2="880"
                y2="625"
                stroke="#475569"
                strokeDasharray="24 18"
                strokeWidth="4"
              />

              {/* Stylized silhouettes inside each demo bounding box so boxes track real visual objects */}
              {currentScene.boxes.map((box) => {
                const vx = box.x * 1000;
                const vy = box.y * 625;
                const vw = box.width * 1000;
                const vh = box.height * 625;
                const fill = VEHICLE_META[box.category].color;
                return (
                  <g key={box.id} opacity={0.35}>
                    <rect
                      x={vx + vw * 0.08}
                      y={vy + vh * 0.14}
                      width={vw * 0.84}
                      height={vh * 0.72}
                      rx={12}
                      fill={fill}
                    />
                    <rect
                      x={vx + vw * 0.18}
                      y={vy + vh * 0.24}
                      width={vw * 0.64}
                      height={vh * 0.28}
                      rx={6}
                      fill="#070B14"
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* AI Scanning Sweep Animation */}
          {scanActive && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 animate-scan-sweep bg-gradient-to-b from-transparent via-[#00D9FF]/20 to-transparent border-b border-[#00D9FF]/60" />
          )}

          {/* Viewfinder Corner Reticles */}
          <div className="pointer-events-none absolute inset-3">
            <div className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#00D9FF]/70 rounded-tl" />
            <div className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#00D9FF]/70 rounded-tr" />
            <div className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#00D9FF]/70 rounded-bl" />
            <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#00D9FF]/70 rounded-br" />
          </div>

          {/* Demo Bounding Boxes Overlay (NEVER rendered over live camera or uploaded media) */}
          {showDemoBoxes &&
            result?.boxes.map((box) => {
              const meta = VEHICLE_META[box.category];
              return (
                <div
                  key={box.id}
                  style={{
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.width * 100}%`,
                    height: `${box.height * 100}%`,
                    borderColor: meta.color,
                  }}
                  className="pointer-events-none absolute rounded-md border-2 transition-all duration-300"
                >
                  <div
                    style={{ backgroundColor: meta.color }}
                    className="absolute -top-5 left-0 flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#070B14] shadow"
                  >
                    <span>{box.trackId}</span>
                    <span>•</span>
                    <span>{meta.shortLabel}</span>
                    <span>{Math.round(box.confidence * 100)}%</span>
                  </div>
                </div>
              );
            })}

          {/* Honest No-Fake-Boxes Notice on Live Camera / Upload */}
          {feedMode !== 'demo' && (
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-center gap-2 rounded-xl border border-[#FFB020]/40 bg-[#070B14]/88 px-3 py-2 text-[11px] text-[#F8FAFC] backdrop-blur">
              <ImageIcon className="h-4 w-4 shrink-0 text-[#FFB020]" />
              <span>
                <strong>SIMULATION MODE:</strong> On-device YOLOv8n weights are
                not loaded. Bounding boxes are intentionally hidden over real
                camera/uploaded footage rather than fabricated.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Detection Telemetry & Category Counters */}
      <div className="grid gap-3 sm:grid-cols-3">
        <GlassCard className="p-3.5">
          <p className="text-[11px] font-medium text-[#94A3B8]">
            Detected Vehicles
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#00D9FF]">
            {showDemoBoxes ? result?.totalVehicles ?? 0 : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {showDemoBoxes ? currentScene.roadType : 'Awaiting YOLOv8n weights'}
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <p className="text-[11px] font-medium text-[#94A3B8]">
            Traffic Density
          </p>
          <div className="mt-1.5">
            {showDemoBoxes && result ? (
              <span
                className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold ${densityTone.badge}`}
              >
                {result.densityLevel}
              </span>
            ) : (
              <span className="font-mono text-sm font-semibold text-[#94A3B8]">
                Not evaluated
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#94A3B8]">
            {result?.backendLabel}
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <p className="text-[11px] font-medium text-[#94A3B8]">
            Inference Latency / FPS
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-[#F8FAFC]">
            {showDemoBoxes && result?.latencyMs
              ? `${result.latencyMs} ms • ${result.fps} FPS`
              : 'Not evaluated'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {showDemoBoxes ? 'Simulated demo timing' : 'Requires ONNX/TF.js model'}
          </p>
        </GlassCard>
      </div>

      {/* Category Color Legend + Tracked Detections */}
      <GlassCard>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">
            Vehicle Categories & Tracking IDs
          </h2>
          <span className="text-[11px] text-[#94A3B8]">
            {showDemoBoxes ? 'Demo Tracks Active' : 'No Active Tracks'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {CATEGORY_ORDER.map((cat) => {
            const meta = VEHICLE_META[cat];
            const count = showDemoBoxes
              ? result?.countsByCategory[cat] ?? 0
              : 0;
            return (
              <div
                key={cat}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14]/80 px-2.5 py-2"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="truncate text-[11px] font-medium text-[#F8FAFC]">
                    {meta.label}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-[#94A3B8]">
                  {count}
                </span>
              </div>
            );
          })}
        </div>

        {showDemoBoxes && result && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {result.boxes.map((box) => {
              const meta = VEHICLE_META[box.category];
              return (
                <span
                  key={box.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0B1220] px-2 py-1 font-mono text-[10px] text-[#F8FAFC]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  {box.trackId} • {meta.label} ({Math.round(box.confidence * 100)}%)
                </span>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
