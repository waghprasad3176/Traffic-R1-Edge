import {
  CheckCircle2,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import { useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { IntersectionCanvas } from '../components/IntersectionCanvas';
import { StatusBadge } from '../components/StatusBadge';
import { getSignalForDirection } from '../simulation/trafficEngine';
import {
  ComparisonSnapshot,
  DemandRates,
  Direction,
  SimulationMode,
  SimulationState,
} from '../types/traffic';
import { DIRECTION_LABELS, formatTimeClock } from '../utils/formatters';

interface SimulatorPageProps {
  simState: SimulationState;
  comparison: ComparisonSnapshot;
  mode: SimulationMode;
  isRunning: boolean;
  speedMultiplier: number;
  demand: DemandRates;
  onModeChange: (mode: SimulationMode) => void;
  onToggleRunning: () => void;
  onSpeedChange: (speed: number) => void;
  onDemandChange: (dir: Direction, val: number) => void;
  onReset: () => void;
  onSaveRun: () => void;
  onOpenEmergency: () => void;
}

const DIRECTIONS: Direction[] = ['N', 'S', 'E', 'W'];
const SPEEDS = [0.5, 1, 2, 4];

export function SimulatorPage({
  simState,
  comparison,
  mode,
  isRunning,
  speedMultiplier,
  demand,
  onModeChange,
  onToggleRunning,
  onSpeedChange,
  onDemandChange,
  onReset,
  onSaveRun,
  onOpenEmergency,
}: SimulatorPageProps) {
  const [savedToast, setSavedToast] = useState(false);

  const { signal, metrics, config } = simState;
  const nsLight = getSignalForDirection(signal, 'N');
  const ewLight = getSignalForDirection(signal, 'E');

  const stageTarget =
    signal.stage === 'green'
      ? signal.targetGreenDuration
      : signal.stage === 'yellow'
        ? config.yellowSec
        : config.allRedSec;
  const stageRemaining = Math.max(
    0,
    Math.ceil(stageTarget - signal.elapsedInStage)
  );

  const handleSave = () => {
    onSaveRun();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Decision-Support Banner */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#00D9FF]/25 bg-[#101827]/90 px-3 py-2 text-[11px] text-[#94A3B8]">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#00D9FF]" />
          <span>
            <strong>Decision-Support Simulation Only</strong> — Both Fixed-Time
            and Adaptive modes run in lockstep on the exact same seeded arrival
            sequence.
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenEmergency}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#FF4757]/40 bg-[#FF4757]/12 px-2 py-1 text-[10px] font-semibold text-[#FF4757] hover:bg-[#FF4757]/20"
        >
          <Siren className="h-3 w-3" />
          Emergency Demo
        </button>
      </div>

      {/* Mode Switch & Playback Controls */}
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Signal Mode Toggle */}
          <div className="flex rounded-xl border border-slate-800 bg-[#070B14] p-1">
            <button
              type="button"
              onClick={() => onModeChange('fixed')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'fixed'
                  ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              1. Fixed-Time ({config.fixedGreenSec}s)
            </button>
            <button
              type="button"
              onClick={() => onModeChange('adaptive')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'adaptive'
                  ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/30'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              2. Adaptive AI
            </button>
          </div>

          {/* Playback Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleRunning}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                isRunning
                  ? 'border-[#FFB020]/40 bg-[#FFB020]/15 text-[#FFB020]'
                  : 'border-[#00E676]/40 bg-[#00E676]/15 text-[#00E676]'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#151F30] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#00D9FF]/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/35 bg-[#00D9FF]/12 px-3 py-1.5 text-xs font-semibold text-[#00D9FF]"
            >
              {savedToast ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Run
                </>
              )}
            </button>
          </div>
        </div>

        {/* Speed Selector & Sim Clock */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span className="text-[11px] font-medium text-[#94A3B8]">
              Speed:
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  speedMultiplier === s
                    ? 'bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/40'
                    : 'bg-[#070B14] text-[#94A3B8] border border-slate-800'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <div className="font-mono text-xs text-[#94A3B8]">
            Sim Time:{' '}
            <span className="font-bold text-[#F8FAFC]">
              {formatTimeClock(metrics.simTimeSec)}
            </span>{' '}
            • Seed #{config.seed}
          </div>
        </div>
      </GlassCard>

      {/* Main Interactive Intersection + Signal Controller Readout */}
      <div className="grid gap-4 md:grid-cols-5">
        <div className="md:col-span-3">
          <IntersectionCanvas simState={simState} />
        </div>

        <div className="flex flex-col gap-3 md:col-span-2">
          {/* Active Signal Phase & Clearance Card */}
          <GlassCard elevated>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Signal Phase State
              </h2>
              <StatusBadge
                tone={
                  signal.stage === 'green'
                    ? 'green'
                    : signal.stage === 'yellow'
                      ? 'amber'
                      : 'red'
                }
              >
                {signal.activeAxis} • {signal.stage.toUpperCase()} ({stageRemaining}s)
              </StatusBadge>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-[#070B14]/80 p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  North–South
                </p>
                <p
                  className={`mt-1 font-mono text-sm font-bold ${
                    nsLight === 'green'
                      ? 'text-[#00E676]'
                      : nsLight === 'yellow'
                        ? 'text-[#FFB020]'
                        : 'text-[#FF4757]'
                  }`}
                >
                  {nsLight.toUpperCase()}
                </p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                  Rec Green: {signal.recommendedNsGreen}s
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#070B14]/80 p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  East–West
                </p>
                <p
                  className={`mt-1 font-mono text-sm font-bold ${
                    ewLight === 'green'
                      ? 'text-[#00E676]'
                      : ewLight === 'yellow'
                        ? 'text-[#FFB020]'
                        : 'text-[#FF4757]'
                  }`}
                >
                  {ewLight.toUpperCase()}
                </p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                  Rec Green: {signal.recommendedEwGreen}s
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-800 bg-[#070B14]/60 px-3 py-2 text-[11px] text-[#94A3B8]">
              Bounds: Min {config.minGreenSec}s / Max {config.maxGreenSec}s •
              Clearance: {config.yellowSec}s Yellow + {config.allRedSec}s All-Red
            </div>
          </GlassCard>

          {/* Live Twin Comparison Readout */}
          <GlassCard>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Live Fair Comparison (Same Arrivals)
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-[#FFB020]/25 bg-[#FFB020]/5 p-2.5">
                <p className="font-semibold text-[#FFB020]">Fixed-Time</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#F8FAFC]">
                  {comparison.fixed.avgWaitTimeSec}s wait
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  Max Q: {comparison.fixed.maxQueueLength} • Cleared:{' '}
                  {comparison.fixed.totalCleared}
                </p>
              </div>
              <div className="rounded-xl border border-[#00E676]/25 bg-[#00E676]/5 p-2.5">
                <p className="font-semibold text-[#00E676]">Adaptive AI</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#F8FAFC]">
                  {comparison.adaptive.avgWaitTimeSec}s wait
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  Max Q: {comparison.adaptive.maxQueueLength} • Cleared:{' '}
                  {comparison.adaptive.totalCleared}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Adjustable Traffic Demand per Direction */}
      <GlassCard>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Approach Traffic Demand (Vehicles / Min)
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Adjust arrival intensity for North, South, East, and West legs
            </p>
          </div>
          <span className="font-mono text-xs text-[#00D9FF]">
            Queue: {metrics.currentTotalQueue} veh
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {DIRECTIONS.map((dir) => (
            <div
              key={dir}
              className="rounded-xl border border-slate-800 bg-[#070B14]/70 p-3"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-[#F8FAFC]">
                  {DIRECTION_LABELS[dir]}
                </span>
                <span className="font-mono font-bold text-[#00D9FF]">
                  {demand[dir]} veh/min • Q: {metrics.queueByDirection[dir]}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={26}
                step={1}
                value={demand[dir]}
                aria-label={`${DIRECTION_LABELS[dir]} traffic demand`}
                onChange={(e) => onDemandChange(dir, Number(e.target.value))}
                className="w-full accent-[#00D9FF] cursor-pointer"
              />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
