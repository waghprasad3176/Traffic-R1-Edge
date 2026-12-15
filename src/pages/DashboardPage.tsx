import {
  Activity,
  AlertTriangle,
  Camera,
  Clock,
  Cpu,
  GitBranch,
  Layers,
  MapPin,
  Navigation,
  Siren,
  Timer,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { IntersectionCanvas } from '../components/IntersectionCanvas';
import { StatusBadge } from '../components/StatusBadge';
import { CameraPermissionState } from '../services/cameraService';
import { GpsFix } from '../services/gpsService';
import { AppRoute, SimulationState, VehicleCategory } from '../types/traffic';
import { getCongestionColor, VEHICLE_META } from '../utils/formatters';

interface DashboardPageProps {
  simState: SimulationState;
  gpsFix: GpsFix;
  cameraStatus: CameraPermissionState;
  modelLoaded: boolean;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: VehicleCategory[] = [
  'car',
  'motorcycle',
  'auto-rickshaw',
  'bus',
  'truck',
];

export function DashboardPage({
  simState,
  gpsFix,
  cameraStatus,
  modelLoaded,
  onNavigate,
}: DashboardPageProps) {
  const { metrics, signal } = simState;
  const activeCount = simState.vehicles.length;
  const estQueueMeters = Math.round(metrics.currentTotalQueue * 5.2);
  const congestionStyle = getCongestionColor(metrics.congestionLevel);

  const recommendedActiveGreen =
    signal.activeAxis === 'NS'
      ? signal.recommendedNsGreen
      : signal.recommendedEwGreen;

  return (
    <div className="space-y-4 pb-6">
      {/* Junction & Edge Node Header Card */}
      <GlassCard elevated className="animate-border-pulse">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                tone={gpsFix.source === 'GPS' ? 'green' : 'amber'}
                pulse={gpsFix.source === 'GPS'}
              >
                <MapPin className="h-3 w-3" />
                {gpsFix.source === 'GPS' ? 'GPS LOCKED' : 'DEMO LOCATION'}
              </StatusBadge>
              <StatusBadge tone={modelLoaded ? 'cyan' : 'purple'}>
                <Cpu className="h-3 w-3" />
                {modelLoaded ? 'YOLOv8n ACTIVE' : 'SIMULATION MODE'}
              </StatusBadge>
            </div>
            <h1 className="mt-2.5 truncate text-lg font-bold text-[#F8FAFC] sm:text-xl">
              {gpsFix.nearestJunction.name}
            </h1>
            <p className="text-xs text-[#94A3B8]">
              {gpsFix.nearestJunction.corridor} • {gpsFix.nearestJunction.city}
            </p>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${congestionStyle.badge}`}
            >
              {metrics.congestionLevel === 'Critical' && (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {metrics.congestionLevel} Congestion
            </span>
            <p className="mt-1.5 font-mono text-[11px] text-[#94A3B8]">
              Camera:{' '}
              <span className="text-[#F8FAFC]">
                {cameraStatus === 'active' ? 'Streaming' : 'Standby'}
              </span>
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px] font-medium">Total Vehicles</span>
            <Activity className="h-4 w-4 text-[#00D9FF]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#F8FAFC]">
            {activeCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {metrics.totalCleared} cleared total
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px] font-medium">Rec. Green</span>
            <Timer className="h-4 w-4 text-[#00E676]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#00E676]">
            {recommendedActiveGreen}s
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            NS {signal.recommendedNsGreen}s / EW {signal.recommendedEwGreen}s
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px] font-medium">Est. Queue</span>
            <Navigation className="h-4 w-4 text-[#FFB020]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#F8FAFC]">
            {metrics.currentTotalQueue}
            <span className="ml-1 text-xs font-normal text-[#94A3B8]">veh</span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            ~{estQueueMeters} m back-of-queue
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px] font-medium">Avg Wait</span>
            <Clock className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#F8FAFC]">
            {metrics.avgWaitTimeSec}s
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {metrics.throughputPerMin} veh/min
          </p>
        </GlassCard>
      </div>

      {/* Miniature Interactive Traffic Intersection + Vehicle Distribution */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Live Junction Preview
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                {simState.mode === 'adaptive' ? 'Adaptive' : 'Fixed-Time'} •{' '}
                {signal.activeAxis} {signal.stage.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="rounded-lg border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#00D9FF] hover:bg-[#00D9FF]/20"
            >
              Full Sim →
            </button>
          </div>

          <IntersectionCanvas
            simState={simState}
            compact
            onSelectApproach={() => onNavigate('simulator')}
          />
        </GlassCard>

        <div className="flex flex-col gap-4">
          {/* Vehicle Distribution */}
          <GlassCard>
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Active Vehicle Distribution
              </h2>
              <span className="font-mono text-[11px] text-[#94A3B8]">
                {activeCount} on approaches
              </span>
            </div>
            <div className="space-y-2.5">
              {CATEGORIES.map((cat) => {
                const count = metrics.countsByCategory[cat];
                const pct =
                  activeCount > 0 ? Math.round((count / activeCount) * 100) : 0;
                const meta = VEHICLE_META[cat];
                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#F8FAFC]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[#94A3B8]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#070B14]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Traffic Activity Chart */}
          <GlassCard className="flex-1">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Queue Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-[11px] font-semibold text-[#00D9FF] hover:underline"
              >
                Analytics →
              </button>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.history}>
                  <defs>
                    <linearGradient id="dashQueueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#00D9FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={24}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101827',
                      borderColor: 'rgba(0,217,255,0.25)',
                      borderRadius: '10px',
                      fontSize: '11px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalQueue"
                    name="Queued Vehicles"
                    stroke="#00D9FF"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashQueueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Quick-Access Edge Modules */}
      <div>
        <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Quick Access Modules
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {[
            {
              route: 'scanner' as AppRoute,
              title: 'Live AI Scanner',
              desc: 'Camera & demo detection',
              icon: Camera,
              color: '#00D9FF',
            },
            {
              route: 'simulator' as AppRoute,
              title: 'Traffic Simulator',
              desc: 'Fixed vs Adaptive',
              icon: Activity,
              color: '#00E676',
            },
            {
              route: 'emergency' as AppRoute,
              title: 'Emergency Priority',
              desc: 'Simulated green corridor',
              icon: Siren,
              color: '#FF4757',
            },
            {
              route: 'location' as AppRoute,
              title: 'Location Intel',
              desc: 'GPS & junction radar',
              icon: MapPin,
              color: '#FFB020',
            },
            {
              route: 'model-info' as AppRoute,
              title: 'AI Model Info',
              desc: 'YOLOv8n edge specs',
              icon: Cpu,
              color: '#8B5CF6',
            },
            {
              route: 'architecture' as AppRoute,
              title: 'Architecture',
              desc: '7-stage edge pipeline',
              icon: GitBranch,
              color: '#00D9FF',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={item.route}
                onClick={() => onNavigate(item.route)}
                className="flex items-center gap-3 p-3"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-[#070B14]"
                  style={{ color: item.color }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#F8FAFC]">
                    {item.title}
                  </p>
                  <p className="truncate text-[10px] text-[#94A3B8]">
                    {item.desc}
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Decision-Support Notice */}
      <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#101827]/60 px-3 py-2 text-[11px] text-[#94A3B8]">
        <Layers className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
        <span>
          Decision-support prototype for iQOO Builders Cup. Simulation metrics
          run locally on-device; real signal hardware is never actuated.
        </span>
      </div>
    </div>
  );
}
