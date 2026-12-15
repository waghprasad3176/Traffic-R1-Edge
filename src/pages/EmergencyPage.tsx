import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  Siren,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { IntersectionCanvas } from '../components/IntersectionCanvas';
import { StatusBadge } from '../components/StatusBadge';
import { Direction, SimulationState } from '../types/traffic';
import { DIRECTION_LABELS } from '../utils/formatters';

interface EmergencyPageProps {
  simState: SimulationState;
}

const DIRECTIONS: Direction[] = ['N', 'S', 'E', 'W'];

export function EmergencyPage({ simState }: EmergencyPageProps) {
  const [selectedDir, setSelectedDir] = useState<Direction>('N');
  const [corridorActive, setCorridorActive] = useState(true);
  const [ambulanceDistanceM, setAmbulanceDistanceM] = useState(140);

  // Animate approaching emergency vehicle distance in simulation
  useEffect(() => {
    if (!corridorActive) return;
    const id = window.setInterval(() => {
      setAmbulanceDistanceM((prev) => (prev <= 15 ? 160 : prev - 8));
    }, 550);
    return () => window.clearInterval(id);
  }, [corridorActive]);

  const queueAhead = simState.metrics.queueByDirection[selectedDir];
  // Estimated clearance: ~1.8s discharge per queued vehicle + 3s all-red safety buffer
  const estimatedClearanceSec = Math.max(4, Math.ceil(queueAhead * 1.8 + 3));
  const etaSec = Math.max(2, Math.round(ambulanceDistanceM / 12));

  // Build visual overlay state showing emergency vehicle on selected approach
  const previewState: SimulationState = {
    ...simState,
    signal: corridorActive
      ? {
          ...simState.signal,
          activeAxis: selectedDir === 'N' || selectedDir === 'S' ? 'NS' : 'EW',
          stage: 'green',
        }
      : simState.signal,
    vehicles: corridorActive
      ? [
          ...simState.vehicles,
          {
            id: 'sim-emergency-amb',
            arrivalSeq: 9999,
            category: 'bus',
            direction: selectedDir,
            position: -Math.min(175, Math.max(20, ambulanceDistanceM)),
            speed: 44,
            maxSpeed: 50,
            length: 22,
            width: 11,
            laneOffset: 11,
            spawnTime: 0,
            clearedTime: null,
            waitTime: 0,
            isEmergency: true,
          },
        ]
      : simState.vehicles,
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Clear Simulation / Planned Label */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#FFB020]/35 bg-[#FFB020]/10 px-3.5 py-2.5 text-xs text-[#F8FAFC]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB020]" />
        <div>
          <span className="font-bold text-[#FFB020]">
            SIMULATED / PLANNED CAPABILITY:
          </span>{' '}
          Emergency vehicle detection and priority corridor management shown
          below are simulated decision-support demonstrations. Live acoustic/CV
          siren classification requires future trained model weights.
        </div>
      </div>

      {/* Emergency Alert Notification Card */}
      <GlassCard
        elevated
        className={
          corridorActive
            ? 'border-[#FF4757]/50 bg-gradient-to-br from-[#FF4757]/12 to-[#151F30]'
            : ''
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
                corridorActive
                  ? 'border-[#FF4757]/50 bg-[#FF4757]/20 text-[#FF4757]'
                  : 'border-slate-700 bg-[#070B14] text-[#94A3B8]'
              }`}
            >
              <Siren className={corridorActive ? 'h-5 w-5 animate-pulse' : 'h-5 w-5'} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={corridorActive ? 'red' : 'slate'} pulse={corridorActive}>
                  {corridorActive
                    ? 'SIMULATED EMERGENCY ALERT'
                    : 'CORRIDOR STANDBY'}
                </StatusBadge>
              </div>
              <h1 className="mt-1 text-sm font-bold text-[#F8FAFC] sm:text-base">
                Ambulance Approaching — {DIRECTION_LABELS[selectedDir]}
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Simulated distance: {ambulanceDistanceM} m • Est. arrival in{' '}
                {etaSec}s
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCorridorActive((v) => !v)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              corridorActive
                ? 'border-[#00E676]/40 bg-[#00E676]/15 text-[#00E676]'
                : 'border-[#FF4757]/40 bg-[#FF4757]/15 text-[#FF4757]'
            }`}
          >
            {corridorActive ? 'Corridor Active (Toggle)' : 'Simulate Alert'}
          </button>
        </div>
      </GlassCard>

      {/* Approach Selector + Intersection Priority Corridor */}
      <div className="grid gap-4 md:grid-cols-5">
        <div className="md:col-span-3">
          <GlassCard className="p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F8FAFC]">
                Proposed Green Priority Corridor
              </span>
              <div className="flex gap-1">
                {DIRECTIONS.map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setSelectedDir(dir)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                      selectedDir === dir
                        ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40'
                        : 'bg-[#070B14] text-[#94A3B8] border border-slate-800'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>
            <IntersectionCanvas
              simState={previewState}
              emergencyCorridorDir={corridorActive ? selectedDir : null}
              onSelectApproach={setSelectedDir}
            />
          </GlassCard>
        </div>

        {/* Queue Clearance & Signal Recommendation Timeline */}
        <div className="flex flex-col gap-3 md:col-span-2">
          <GlassCard>
            <div className="flex items-center justify-between text-[#94A3B8]">
              <span className="text-xs font-medium">
                Estimated Queue Clearance
              </span>
              <Clock className="h-4 w-4 text-[#00D9FF]" />
            </div>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#00E676]">
              {estimatedClearanceSec} sec
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Based on <strong className="text-[#F8FAFC]">{queueAhead}</strong>{' '}
              queued vehicles on {selectedDir} approach + 3s all-red safety
              clearance.
            </p>
          </GlassCard>

          <GlassCard className="flex-1">
            <div className="mb-3 flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#00D9FF]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Signal Recommendation Sequence
              </h2>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  step: '1. Cross-Axis Yellow Clearance',
                  detail: 'Transition opposing axis safely (3.0s yellow)',
                  done: corridorActive,
                },
                {
                  step: '2. All-Red Safety Buffer',
                  detail: 'Clear intersection box before flush (2.0s all-red)',
                  done: corridorActive,
                },
                {
                  step: `3. Priority Flush on ${selectedDir} Approach`,
                  detail: `Recommended ${estimatedClearanceSec + 8}s green flush corridor`,
                  done: corridorActive,
                },
                {
                  step: '4. Adaptive Recovery',
                  detail: 'Return balance to opposing queued approaches',
                  done: false,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#070B14]/75 p-2.5"
                >
                  {item.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00E676]" />
                  ) : (
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#F8FAFC]">
                      {item.step}
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
