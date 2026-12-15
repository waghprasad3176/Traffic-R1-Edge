import { getSignalForDirection } from '../simulation/trafficEngine';
import {
  Direction,
  SignalColor,
  SimulationState,
  SimVehicle,
} from '../types/traffic';
import { VEHICLE_META } from '../utils/formatters';

interface IntersectionCanvasProps {
  simState: SimulationState;
  compact?: boolean;
  emergencyCorridorDir?: Direction | null;
  onSelectApproach?: (dir: Direction) => void;
}

const SIGNAL_HEX: Record<SignalColor, string> = {
  green: '#00E676',
  yellow: '#FFB020',
  red: '#FF4757',
};

function getVehicleTransform(v: SimVehicle): {
  x: number;
  y: number;
  angle: number;
} {
  // Left-Hand Traffic (Indian road convention)
  // N: enters top (-190), travels South (+y) on screen-right (+x)
  // S: enters bottom (+190), travels North (-y) on screen-left (-x)
  // E: enters right (+190), travels West (-x) on screen-bottom (+y)
  // W: enters left (-190), travels East (+x) on screen-top (-y)
  switch (v.direction) {
    case 'N':
      return { x: v.laneOffset, y: v.position, angle: 90 };
    case 'S':
      return { x: -v.laneOffset, y: -v.position, angle: -90 };
    case 'E':
      return { x: -v.position, y: v.laneOffset, angle: 180 };
    case 'W':
      return { x: v.position, y: -v.laneOffset, angle: 0 };
  }
}

export function IntersectionCanvas({
  simState,
  compact = false,
  emergencyCorridorDir = null,
  onSelectApproach,
}: IntersectionCanvasProps) {
  const nLight = getSignalForDirection(simState.signal, 'N');
  const sLight = getSignalForDirection(simState.signal, 'S');
  const eLight = getSignalForDirection(simState.signal, 'E');
  const wLight = getSignalForDirection(simState.signal, 'W');

  const q = simState.metrics.queueByDirection;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800/90 bg-[#080E1A]">
      <svg
        viewBox="-200 -200 400 400"
        className={`w-full ${compact ? 'max-h-56' : 'max-h-[420px]'} block`}
        role="img"
        aria-label="Four-way traffic intersection simulation"
      >
        <defs>
          <linearGradient id="corridorGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00E676" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* City blocks / corner quadrants */}
        <rect x={-200} y={-200} width={400} height={400} fill="#080E1A" />
        {[
          { x: -190, y: -190 },
          { x: 42, y: -190 },
          { x: -190, y: 42 },
          { x: 42, y: 42 },
        ].map((block, idx) => (
          <rect
            key={idx}
            x={block.x}
            y={block.y}
            width={148}
            height={148}
            rx={14}
            fill="#0D1526"
            stroke="#1E293B"
            strokeWidth={1}
          />
        ))}

        {/* Asphalt Roads */}
        <rect x={-200} y={-34} width={400} height={68} fill="#162033" />
        <rect x={-34} y={-200} width={68} height={400} fill="#162033" />
        <rect x={-34} y={-34} width={68} height={68} fill="#1B273D" />

        {/* Emergency Priority Corridor Highlight */}
        {emergencyCorridorDir === 'N' && (
          <rect
            x={2}
            y={-200}
            width={30}
            height={234}
            fill="url(#corridorGlow)"
          />
        )}
        {emergencyCorridorDir === 'S' && (
          <rect
            x={-32}
            y={-34}
            width={30}
            height={234}
            fill="url(#corridorGlow)"
          />
        )}
        {emergencyCorridorDir === 'E' && (
          <rect
            x={-34}
            y={2}
            width={234}
            height={30}
            fill="url(#corridorGlow)"
          />
        )}
        {emergencyCorridorDir === 'W' && (
          <rect
            x={-200}
            y={-32}
            width={234}
            height={30}
            fill="url(#corridorGlow)"
          />
        )}

        {/* Center Medians */}
        <line x1={0} y1={-200} x2={0} y2={-52} stroke="#FFB020" strokeOpacity={0.55} strokeWidth={1.6} />
        <line x1={0} y1={52} x2={0} y2={200} stroke="#FFB020" strokeOpacity={0.55} strokeWidth={1.6} />
        <line x1={-200} y1={0} x2={-52} y2={0} stroke="#FFB020" strokeOpacity={0.55} strokeWidth={1.6} />
        <line x1={52} y1={0} x2={200} y2={0} stroke="#FFB020" strokeOpacity={0.55} strokeWidth={1.6} />

        {/* Dashed Lane Dividers */}
        {[-16.5, 16.5].map((offset) => (
          <g key={offset}>
            <line
              x1={offset}
              y1={-196}
              x2={offset}
              y2={-56}
              stroke="#64748B"
              strokeOpacity={0.45}
              strokeWidth={1}
              strokeDasharray="6 6"
            />
            <line
              x1={offset}
              y1={56}
              x2={offset}
              y2={196}
              stroke="#64748B"
              strokeOpacity={0.45}
              strokeWidth={1}
              strokeDasharray="6 6"
            />
            <line
              x1={-196}
              y1={offset}
              x2={-56}
              y2={offset}
              stroke="#64748B"
              strokeOpacity={0.45}
              strokeWidth={1}
              strokeDasharray="6 6"
            />
            <line
              x1={56}
              y1={offset}
              x2={196}
              y2={offset}
              stroke="#64748B"
              strokeOpacity={0.45}
              strokeWidth={1}
              strokeDasharray="6 6"
            />
          </g>
        ))}

        {/* Pedestrian Crosswalks (Zebra stripes) */}
        {[-26, -18, -10, -2, 6, 14, 22].map((stripe) => (
          <g key={stripe} fill="#CBD5E1" fillOpacity={0.38}>
            {/* North & South crossings */}
            <rect x={stripe} y={-46} width={4} height={11} rx={0.8} />
            <rect x={stripe} y={35} width={4} height={11} rx={0.8} />
            {/* West & East crossings */}
            <rect x={-46} y={stripe} width={11} height={4} rx={0.8} />
            <rect x={35} y={stripe} width={11} height={4} rx={0.8} />
          </g>
        ))}

        {/* Stop Lines */}
        <line x1={2} y1={-52} x2={32} y2={-52} stroke="#F8FAFC" strokeOpacity={0.85} strokeWidth={2} />
        <line x1={-32} y1={52} x2={-2} y2={52} stroke="#F8FAFC" strokeOpacity={0.85} strokeWidth={2} />
        <line x1={52} y1={2} x2={52} y2={32} stroke="#F8FAFC" strokeOpacity={0.85} strokeWidth={2} />
        <line x1={-52} y1={-32} x2={-52} y2={-2} stroke="#F8FAFC" strokeOpacity={0.85} strokeWidth={2} />

        {/* Approach Direction Arrows */}
        <g fill="#94A3B8" fillOpacity={0.45} fontSize="11" fontWeight="700" textAnchor="middle">
          <text x={16} y={-166}>↓</text>
          <text x={-16} y={174}>↑</text>
          <text x={170} y={20}>←</text>
          <text x={-170} y={-12}>→</text>
        </g>

        {/* Moving & Queued Vehicles */}
        {simState.vehicles.map((v) => {
          const { x, y, angle } = getVehicleTransform(v);
          const color = v.isEmergency
            ? '#FF4757'
            : VEHICLE_META[v.category].color;
          const isQueued = v.position <= -48 && v.speed < 8;

          return (
            <g
              key={v.id}
              transform={`translate(${x}, ${y}) rotate(${angle})`}
            >
              {/* Vehicle body */}
              <rect
                x={-v.length / 2}
                y={-v.width / 2}
                width={v.length}
                height={v.width}
                rx={v.category === 'motorcycle' ? 2.5 : 3}
                fill={color}
                fillOpacity={0.92}
                stroke={isQueued ? '#F8FAFC' : '#070B14'}
                strokeOpacity={isQueued ? 0.6 : 0.7}
                strokeWidth={0.9}
              />
              {/* Windshield detail for cars/buses/trucks/autos */}
              {v.category !== 'motorcycle' && (
                <rect
                  x={v.length / 2 - 5}
                  y={-v.width / 2 + 1.5}
                  width={3}
                  height={v.width - 3}
                  rx={0.8}
                  fill="#070B14"
                  fillOpacity={0.65}
                />
              )}
              {/* Headlight glow when moving */}
              {v.speed > 12 && (
                <circle
                  cx={v.length / 2 + 1}
                  cy={0}
                  r={1.6}
                  fill="#F8FAFC"
                  fillOpacity={0.7}
                />
              )}
            </g>
          );
        })}

        {/* Traffic Signal Heads */}
        {[
          { dir: 'N' as Direction, x: 42, y: -44, color: SIGNAL_HEX[nLight] },
          { dir: 'S' as Direction, x: -42, y: 44, color: SIGNAL_HEX[sLight] },
          { dir: 'E' as Direction, x: 44, y: 42, color: SIGNAL_HEX[eLight] },
          { dir: 'W' as Direction, x: -44, y: -42, color: SIGNAL_HEX[wLight] },
        ].map((sig) => (
          <g key={sig.dir}>
            <circle
              cx={sig.x}
              cy={sig.y}
              r={10}
              fill={sig.color}
              fillOpacity={0.22}
            />
            <circle
              cx={sig.x}
              cy={sig.y}
              r={6.5}
              fill="#0B1220"
              stroke="#334155"
              strokeWidth={1.2}
            />
            <circle cx={sig.x} cy={sig.y} r={4.2} fill={sig.color} />
          </g>
        ))}

        {/* Approach Queue Badges (N / S / E / W) */}
        {[
          { dir: 'N' as Direction, x: 76, y: -110, label: `N • Q:${q.N}` },
          { dir: 'S' as Direction, x: -76, y: 110, label: `S • Q:${q.S}` },
          { dir: 'E' as Direction, x: 112, y: 76, label: `E • Q:${q.E}` },
          { dir: 'W' as Direction, x: -112, y: -76, label: `W • Q:${q.W}` },
        ].map((badge) => (
          <g
            key={badge.dir}
            onClick={() => onSelectApproach?.(badge.dir)}
            className={onSelectApproach ? 'cursor-pointer' : ''}
          >
            <rect
              x={badge.x - 28}
              y={badge.y - 11}
              width={56}
              height={22}
              rx={7}
              fill="#101827"
              fillOpacity={0.92}
              stroke={
                emergencyCorridorDir === badge.dir
                  ? '#00E676'
                  : 'rgba(148,163,184,0.28)'
              }
              strokeWidth={emergencyCorridorDir === badge.dir ? 1.5 : 1}
            />
            <text
              x={badge.x}
              y={badge.y + 3.5}
              fill="#F8FAFC"
              fontSize={compact ? '9.5' : '9'}
              fontWeight="700"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
            >
              {badge.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
