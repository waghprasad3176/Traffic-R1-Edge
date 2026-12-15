export type VehicleCategory =
  | 'car'
  | 'bus'
  | 'truck'
  | 'motorcycle'
  | 'auto-rickshaw';

export type Direction = 'N' | 'S' | 'E' | 'W';

export type SignalColor = 'green' | 'yellow' | 'red';

export type SignalAxis = 'NS' | 'EW';

export type PhaseStage = 'green' | 'yellow' | 'all-red';

export type SimulationMode = 'fixed' | 'adaptive';

export type CongestionLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export type NavTab =
  | 'home'
  | 'scanner'
  | 'simulator'
  | 'analytics'
  | 'settings';

export type SubScreen =
  | 'emergency'
  | 'location'
  | 'model-info'
  | 'architecture';

export type AppRoute = NavTab | SubScreen;

export interface BoundingBox {
  id: string;
  trackId: string;
  category: VehicleCategory;
  confidence: number;
  /** Normalized 0..1 coordinates relative to frame */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InferenceResult {
  mode: 'SIMULATION' | 'REAL';
  modelAvailable: boolean;
  backendLabel: string;
  timestamp: number;
  latencyMs: number | null;
  fps: number | null;
  boxes: BoundingBox[];
  countsByCategory: Record<VehicleCategory, number>;
  totalVehicles: number;
  densityLevel: CongestionLevel;
  note: string;
}

export interface DemandRates {
  N: number; // vehicles per minute (approx 2..24)
  S: number;
  E: number;
  W: number;
}

export interface SimVehicle {
  id: string;
  arrivalSeq: number;
  category: VehicleCategory;
  direction: Direction;
  /** Position along approach: -180 (entry) -> 0 (stop line) -> +220 (cleared) */
  position: number;
  speed: number;
  maxSpeed: number;
  length: number;
  width: number;
  laneOffset: number;
  spawnTime: number;
  clearedTime: number | null;
  waitTime: number;
  isEmergency?: boolean;
}

export interface SignalControllerState {
  activeAxis: SignalAxis;
  stage: PhaseStage;
  elapsedInStage: number;
  targetGreenDuration: number;
  recommendedNsGreen: number;
  recommendedEwGreen: number;
  cycleCount: number;
}

export interface SimulationConfig {
  seed: number;
  minGreenSec: number;
  maxGreenSec: number;
  fixedGreenSec: number;
  yellowSec: number;
  allRedSec: number;
}

export interface DensityPoint {
  timeSec: number;
  label: string;
  nsQueue: number;
  ewQueue: number;
  totalQueue: number;
  throughput: number;
  avgWaitSec: number;
}

export interface SimulationMetrics {
  simTimeSec: number;
  totalSpawned: number;
  totalCleared: number;
  throughputPerMin: number;
  avgWaitTimeSec: number;
  maxWaitTimeSec: number;
  currentTotalQueue: number;
  maxQueueLength: number;
  queueByDirection: Record<Direction, number>;
  waitByDirection: Record<Direction, number>;
  countsByCategory: Record<VehicleCategory, number>;
  congestionLevel: CongestionLevel;
  history: DensityPoint[];
}

export interface SimulationState {
  mode: SimulationMode;
  isRunning: boolean;
  speedMultiplier: number;
  demand: DemandRates;
  config: SimulationConfig;
  signal: SignalControllerState;
  vehicles: SimVehicle[];
  metrics: SimulationMetrics;
  emergencyActive: boolean;
  emergencyDirection: Direction;
}

export interface ComparisonSnapshot {
  timestamp: number;
  simTimeSec: number;
  seed: number;
  demand: DemandRates;
  fixed: {
    avgWaitTimeSec: number;
    maxQueueLength: number;
    totalCleared: number;
    throughputPerMin: number;
    currentTotalQueue: number;
    history: DensityPoint[];
  };
  adaptive: {
    avgWaitTimeSec: number;
    maxQueueLength: number;
    totalCleared: number;
    throughputPerMin: number;
    currentTotalQueue: number;
    history: DensityPoint[];
  };
}

export interface SavedSimulationRun {
  id: string;
  createdAt: number;
  junctionName: string;
  simTimeSec: number;
  fixedAvgWait: number;
  adaptiveAvgWait: number;
  fixedMaxQueue: number;
  adaptiveMaxQueue: number;
  fixedCleared: number;
  adaptiveCleared: number;
}

export interface JunctionNode {
  id: string;
  name: string;
  city: string;
  corridor: string;
  lat: number;
  lng: number;
  congestion: CongestionLevel;
  estimatedVehicles: number;
  recommendedGreenSec: number;
  isDemoFallback?: boolean;
}

export interface MonitoringLogEntry {
  id: string;
  timestamp: number;
  junctionName: string;
  lat: number;
  lng: number;
  source: 'GPS' | 'DEMO';
  congestion: CongestionLevel;
  vehicleCount: number;
}

export interface AppSettings {
  inferenceBackend: 'demo' | 'onnx-web';
  minGreenSec: number;
  maxGreenSec: number;
  fixedGreenSec: number;
  yellowSec: number;
  allRedSec: number;
  seed: number;
}
