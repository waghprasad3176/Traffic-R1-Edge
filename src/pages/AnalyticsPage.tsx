import {
  BarChart3,
  Clock,
  Save,
  Trash2,
  TrendingDown,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';
import {
  ComparisonSnapshot,
  SavedSimulationRun,
  SimulationState,
  VehicleCategory,
} from '../types/traffic';
import {
  formatRelativeTime,
  formatTimeClock,
  VEHICLE_META,
} from '../utils/formatters';

interface AnalyticsPageProps {
  simState: SimulationState;
  comparison: ComparisonSnapshot;
  savedRuns: SavedSimulationRun[];
  onSaveRun: () => void;
  onClearRuns: () => void;
}

const CATEGORIES: VehicleCategory[] = [
  'car',
  'motorcycle',
  'auto-rickshaw',
  'bus',
  'truck',
];

function computeDeltaPct(baseline: number, candidate: number): string {
  if (baseline <= 0) return '0.0%';
  const pct = ((baseline - candidate) / baseline) * 100;
  const sign = pct > 0 ? '-' : pct < 0 ? '+' : '';
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}

export function AnalyticsPage({
  simState,
  comparison,
  savedRuns,
  onSaveRun,
  onClearRuns,
}: AnalyticsPageProps) {
  const { metrics } = simState;
  const { fixed, adaptive } = comparison;

  const pieData = CATEGORIES.map((cat) => ({
    name: VEHICLE_META[cat].label,
    value: metrics.countsByCategory[cat],
    color: VEHICLE_META[cat].color,
  })).filter((d) => d.value > 0);

  const fallbackPieData =
    pieData.length > 0
      ? pieData
      : [{ name: 'No active vehicles', value: 1, color: '#334155' }];

  // Merge Fixed and Adaptive histories by timeSec for synchronized comparison
  const timeSeriesData = adaptive.history.map((aPt, idx) => {
    const fPt = fixed.history[idx];
    return {
      label: aPt.label,
      adaptiveQueue: aPt.totalQueue,
      fixedQueue: fPt ? fPt.totalQueue : aPt.totalQueue,
      adaptiveWait: aPt.avgWaitSec,
      fixedWait: fPt ? fPt.avgWaitSec : aPt.avgWaitSec,
    };
  });

  const barComparisonData = [
    {
      metric: 'Avg Wait (s)',
      Fixed: fixed.avgWaitTimeSec,
      Adaptive: adaptive.avgWaitTimeSec,
    },
    {
      metric: 'Max Queue',
      Fixed: fixed.maxQueueLength,
      Adaptive: adaptive.maxQueueLength,
    },
    {
      metric: 'Throughput (/m)',
      Fixed: fixed.throughputPerMin,
      Adaptive: adaptive.throughputPerMin,
    },
  ];

  const waitDelta = computeDeltaPct(
    fixed.avgWaitTimeSec,
    adaptive.avgWaitTimeSec
  );
  const queueDelta = computeDeltaPct(
    fixed.maxQueueLength,
    adaptive.maxQueueLength
  );

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Save Snapshot */}
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge tone="cyan">LIVE SIMULATOR TELEMETRY</StatusBadge>
              <span className="font-mono text-[11px] text-[#94A3B8]">
                Elapsed {formatTimeClock(comparison.simTimeSec)}
              </span>
            </div>
            <h1 className="mt-1.5 text-base font-bold text-[#F8FAFC] sm:text-lg">
              Traffic Performance & Signal Comparison
            </h1>
            <p className="text-xs text-[#94A3B8]">
              Metrics are computed directly from paired Fixed-Time vs. Adaptive
              runners sharing arrival seed #{comparison.seed}.
            </p>
          </div>

          <button
            type="button"
            onClick={onSaveRun}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/40 bg-[#00D9FF]/15 px-3 py-2 text-xs font-semibold text-[#00D9FF] hover:bg-[#00D9FF]/25"
          >
            <Save className="h-3.5 w-3.5" />
            Save Snapshot
          </button>
        </div>
      </GlassCard>

      {/* Computed Comparison KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px]">Avg Wait (Adaptive)</span>
            <Clock className="h-4 w-4 text-[#00E676]" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-[#F8FAFC]">
            {adaptive.avgWaitTimeSec}s
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            Fixed: {fixed.avgWaitTimeSec}s ({waitDelta})
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px]">Max Queue (Adaptive)</span>
            <TrendingDown className="h-4 w-4 text-[#00D9FF]" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-[#F8FAFC]">
            {adaptive.maxQueueLength}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            Fixed: {fixed.maxQueueLength} ({queueDelta})
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px]">Throughput (Adaptive)</span>
            <BarChart3 className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-[#F8FAFC]">
            {adaptive.throughputPerMin}
            <span className="ml-1 text-[11px] font-normal text-[#94A3B8]">
              /min
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            Fixed: {fixed.throughputPerMin}/min
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-[#94A3B8]">
            <span className="text-[11px]">Vehicles Cleared</span>
            <Users className="h-4 w-4 text-[#FFB020]" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-[#F8FAFC]">
            {adaptive.totalCleared}
          </p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            Fixed cleared: {fixed.totalCleared}
          </p>
        </GlassCard>
      </div>

      {/* Charts Row 1: Vehicle Distribution Donut + Fixed vs Adaptive Bar Chart */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <h2 className="text-sm font-semibold text-[#F8FAFC]">
            Vehicle Distribution (Active Frame)
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            Breakdown of vehicles currently simulated across approaches
          </p>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fallbackPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {fallbackPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} stroke="#070B14" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: 'rgba(0,217,255,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-sm font-semibold text-[#F8FAFC]">
            Fixed-Time vs. Adaptive Signal Comparison
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            Side-by-side performance from identical arrival sequence
          </p>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101827',
                    borderColor: 'rgba(0,217,255,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Fixed" fill="#FFB020" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Adaptive" fill="#00E676" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Charts Row 2: Traffic Density & Congestion History Time Series */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-[#F8FAFC]">
          Queue Density & Congestion History
        </h2>
        <p className="text-[11px] text-[#94A3B8]">
          Total queued vehicles over simulation time (Fixed-Time vs. Adaptive)
        </p>
        <div className="mt-3 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                axisLine={false}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#101827',
                  borderColor: 'rgba(0,217,255,0.25)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="fixedQueue"
                name="Fixed-Time Queue"
                stroke="#FFB020"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="adaptiveQueue"
                name="Adaptive Queue"
                stroke="#00D9FF"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* LocalStorage Saved Simulation History */}
      <GlassCard>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Saved Simulation History (Local Storage)
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Persisted offline on this device for comparison review
            </p>
          </div>
          {savedRuns.length > 0 && (
            <button
              type="button"
              onClick={onClearRuns}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 text-[11px] text-[#94A3B8] hover:text-[#FF4757]"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        {savedRuns.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 py-5 text-center text-xs text-[#94A3B8]">
            No saved snapshots yet. Click "Save Snapshot" above or in the
            Simulator to log a run.
          </p>
        ) : (
          <div className="space-y-2">
            {savedRuns.map((run) => (
              <div
                key={run.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070B14]/75 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#F8FAFC]">
                    {run.junctionName}
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {formatRelativeTime(run.createdAt)} • Duration{' '}
                    {formatTimeClock(run.simTimeSec)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                  <span className="text-[#FFB020]">
                    Fixed: {run.fixedAvgWait}s / Q{run.fixedMaxQueue}
                  </span>
                  <span className="text-[#00E676]">
                    Adaptive: {run.adaptiveAvgWait}s / Q{run.adaptiveMaxQueue}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
