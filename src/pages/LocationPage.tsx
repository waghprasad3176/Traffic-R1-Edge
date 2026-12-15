import {
  Compass,
  Crosshair,
  MapPin,
  PlusCircle,
  Radio,
  Trash2,
} from 'lucide-react';
import { DEMO_JUNCTIONS } from '../assets/junctionData';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';
import { GpsFix } from '../services/gpsService';
import { JunctionNode, MonitoringLogEntry } from '../types/traffic';
import {
  formatCoords,
  formatRelativeTime,
  getCongestionColor,
} from '../utils/formatters';

interface LocationPageProps {
  gpsFix: GpsFix;
  isLoadingGps: boolean;
  onRefreshGps: () => void;
  locationLogs: MonitoringLogEntry[];
  onLogCheckIn: () => void;
  onClearLogs: () => void;
  selectedJunction: JunctionNode;
  onSelectJunction: (node: JunctionNode) => void;
}

export function LocationPage({
  gpsFix,
  isLoadingGps,
  onRefreshGps,
  locationLogs,
  onLogCheckIn,
  onClearLogs,
  selectedJunction,
  onSelectJunction,
}: LocationPageProps) {
  return (
    <div className="space-y-4 pb-6">
      {/* Smartphone GPS Integration Card */}
      <GlassCard elevated>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge
                tone={gpsFix.source === 'GPS' ? 'green' : 'amber'}
                pulse={gpsFix.source === 'GPS'}
              >
                {gpsFix.source === 'GPS'
                  ? 'REAL SMARTPHONE GPS'
                  : 'DEMONSTRATION LOCATION'}
              </StatusBadge>
              {gpsFix.accuracyMeters !== null && (
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  ±{gpsFix.accuracyMeters} m
                </span>
              )}
            </div>
            <h1 className="mt-2 text-base font-bold text-[#F8FAFC] sm:text-lg">
              {gpsFix.nearestJunction.name}
            </h1>
            <p className="font-mono text-xs text-[#00D9FF]">
              {formatCoords(gpsFix.lat, gpsFix.lng)}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">{gpsFix.message}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isLoadingGps}
              onClick={onRefreshGps}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/40 bg-[#00D9FF]/15 px-3 py-2 text-xs font-semibold text-[#00D9FF] disabled:opacity-50"
            >
              <Crosshair className="h-3.5 w-3.5" />
              {isLoadingGps ? 'Locating…' : 'Use Live GPS'}
            </button>
            <button
              type="button"
              onClick={onLogCheckIn}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00E676]/40 bg-[#00E676]/15 px-3 py-2 text-xs font-semibold text-[#00E676]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Log Check-In
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Interactive Smart-City Corridor Radar & Congestion Markers */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#00D9FF]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Corridor Congestion Radar (Demo Nodes)
              </h2>
            </div>
            <span className="text-[10px] text-[#94A3B8]">Tap marker</span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#070B14] p-2">
            <svg viewBox="0 0 320 220" className="w-full h-52">
              {/* Radar rings */}
              <circle
                cx={160}
                cy={110}
                r={36}
                fill="none"
                stroke="#1E293B"
                strokeDasharray="4 4"
              />
              <circle
                cx={160}
                cy={110}
                r={72}
                fill="none"
                stroke="#1E293B"
                strokeDasharray="4 4"
              />
              <circle
                cx={160}
                cy={110}
                r={104}
                fill="none"
                stroke="#1E293B"
                strokeDasharray="4 4"
              />

              {/* Road network links */}
              <line
                x1={62}
                y1={64}
                x2={160}
                y2={110}
                stroke="#00D9FF"
                strokeOpacity={0.25}
              />
              <line
                x1={250}
                y1={58}
                x2={160}
                y2={110}
                stroke="#00D9FF"
                strokeOpacity={0.25}
              />
              <line
                x1={84}
                y1={168}
                x2={160}
                y2={110}
                stroke="#00D9FF"
                strokeOpacity={0.25}
              />
              <line
                x1={244}
                y1={162}
                x2={160}
                y2={110}
                stroke="#00D9FF"
                strokeOpacity={0.25}
              />

              {/* Active station center */}
              <circle cx={160} cy={110} r={6} fill="#00D9FF" />
              <text
                x={160}
                y={128}
                fill="#00D9FF"
                fontSize="9"
                textAnchor="middle"
                fontWeight="700"
              >
                EDGE NODE
              </text>

              {/* Demo Junction Congestion Markers */}
              {DEMO_JUNCTIONS.map((node, i) => {
                const positions = [
                  { x: 64, y: 62 },
                  { x: 250, y: 58 },
                  { x: 84, y: 168 },
                  { x: 244, y: 162 },
                ];
                const pos = positions[i];
                const tone = getCongestionColor(node.congestion);
                const isSel = selectedJunction.id === node.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => onSelectJunction(node)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSel ? 15 : 11}
                      fill={tone.hex}
                      fillOpacity={0.22}
                    />
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={6.5}
                      fill={tone.hex}
                      stroke={isSel ? '#F8FAFC' : '#070B14'}
                      strokeWidth={1.6}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 13}
                      fill="#F8FAFC"
                      fontSize="8.5"
                      textAnchor="middle"
                      fontWeight="600"
                    >
                      {node.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </GlassCard>

        {/* Monitoring Junction Directory */}
        <GlassCard>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Monitoring Locations (Demo Corridor)
            </h2>
            <Radio className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <div className="space-y-2">
            {DEMO_JUNCTIONS.map((node) => {
              const tone = getCongestionColor(node.congestion);
              const isSelected = selectedJunction.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectJunction(node)}
                  className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-[#00D9FF]/50 bg-[#00D9FF]/10'
                      : 'border-slate-800 bg-[#070B14]/70 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-semibold text-[#F8FAFC]">
                      {node.name}
                    </p>
                    <p className="truncate text-[10px] text-[#94A3B8]">
                      {node.city} • {formatCoords(node.lat, node.lng)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${tone.badge}`}
                  >
                    {node.congestion}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Local Monitoring History */}
      <GlassCard>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Local Monitoring History
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Check-ins stored locally in browser storage
            </p>
          </div>
          {locationLogs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 text-[11px] text-[#94A3B8] hover:text-[#FF4757]"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        {locationLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 py-5 text-center text-xs text-[#94A3B8]">
            No monitoring check-ins logged yet. Tap "Log Check-In" to record
            this junction.
          </p>
        ) : (
          <div className="space-y-2">
            {locationLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070B14]/75 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#00D9FF]" />
                  <div>
                    <p className="font-semibold text-[#F8FAFC]">
                      {entry.junctionName}
                    </p>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      {formatCoords(entry.lat, entry.lng)} • {entry.source} •{' '}
                      {formatRelativeTime(entry.timestamp)}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  {entry.congestion} ({entry.vehicleCount} veh)
                </span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
