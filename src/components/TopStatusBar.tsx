import { ArrowLeft, Camera, Cpu, MapPin } from 'lucide-react';
import { AppRoute, SubScreen } from '../types/traffic';
import { CameraPermissionState } from '../services/cameraService';
import { GpsFix } from '../services/gpsService';

interface TopStatusBarProps {
  route: AppRoute;
  onBackHome: () => void;
  gpsFix: GpsFix;
  cameraStatus: CameraPermissionState;
  modelLoaded: boolean;
}

const SUBSCREEN_TITLES: Record<SubScreen, string> = {
  emergency: 'Emergency Vehicle Priority',
  location: 'Location Intelligence',
  'model-info': 'AI Model Information',
  architecture: 'Project Architecture',
};

export function TopStatusBar({
  route,
  onBackHome,
  gpsFix,
  cameraStatus,
  modelLoaded,
}: TopStatusBarProps) {
  const isSubScreen = route in SUBSCREEN_TITLES;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        {isSubScreen ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to dashboard"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-[#151F30] text-[#F8FAFC] hover:border-[#00D9FF]/50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#F8FAFC]">
                {SUBSCREEN_TITLES[route as SubScreen]}
              </p>
              <p className="truncate text-[11px] text-[#94A3B8]">
                Traffic-R1 Edge • {gpsFix.nearestJunction.name}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#00D9FF]/35 bg-gradient-to-br from-[#151F30] to-[#0B1220] shadow-cyanGlow">
              <span className="font-mono text-xs font-extrabold text-[#00D9FF]">
                R1
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold tracking-tight text-[#F8FAFC]">
                  Traffic-R1 Edge
                </span>
                <span className="hidden rounded bg-[#8B5CF6]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4B5FD] sm:inline-block">
                  PROTOTYPE
                </span>
              </div>
              <p className="truncate text-[11px] text-[#94A3B8]">
                {gpsFix.nearestJunction.name}
              </p>
            </div>
          </div>
        )}

        {/* Compact telemetry pills */}
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            title={gpsFix.message}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              gpsFix.source === 'GPS'
                ? 'border-[#00E676]/35 bg-[#00E676]/10 text-[#00E676]'
                : 'border-[#FFB020]/35 bg-[#FFB020]/10 text-[#FFB020]'
            }`}
          >
            <MapPin className="h-3 w-3" />
            {gpsFix.source}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              cameraStatus === 'active'
                ? 'border-[#00E676]/35 bg-[#00E676]/10 text-[#00E676]'
                : 'border-slate-700 bg-[#151F30] text-[#94A3B8]'
            }`}
          >
            <Camera className="h-3 w-3" />
            {cameraStatus === 'active' ? 'LIVE' : 'IDLE'}
          </span>
          <span
            className={`hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
              modelLoaded
                ? 'border-[#00D9FF]/35 bg-[#00D9FF]/10 text-[#00D9FF]'
                : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/12 text-[#C4B5FD]'
            }`}
          >
            <Cpu className="h-3 w-3" />
            {modelLoaded ? 'YOLOv8n' : 'SIM'}
          </span>
        </div>
      </div>
    </header>
  );
}
