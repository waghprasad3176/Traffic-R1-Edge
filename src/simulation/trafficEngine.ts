import {
  ComparisonSnapshot,
  CongestionLevel,
  DemandRates,
  DensityPoint,
  Direction,
  SignalAxis,
  SignalColor,
  SignalControllerState,
  SimulationConfig,
  SimulationMetrics,
  SimulationMode,
  SimulationState,
  SimVehicle,
  VehicleCategory,
} from '../types/traffic';
import { createSeededRng } from '../utils/prng';

const DIRECTIONS: Direction[] = ['N', 'S', 'E', 'W'];

const VEHICLE_SPECS: Record<
  VehicleCategory,
  { length: number; width: number; maxSpeed: number; weight: number }
> = {
  car: { length: 18, width: 10, maxSpeed: 46, weight: 0.44 },
  motorcycle: { length: 11, width: 6, maxSpeed: 50, weight: 0.24 },
  'auto-rickshaw': { length: 14, width: 9, maxSpeed: 38, weight: 0.16 },
  bus: { length: 27, width: 12, maxSpeed: 33, weight: 0.08 },
  truck: { length: 25, width: 12, maxSpeed: 31, weight: 0.08 },
};

export interface ArrivalEvent {
  seq: number;
  direction: Direction;
  category: VehicleCategory;
  laneIndex: 0 | 1;
}

export class SharedArrivalGenerator {
  private rng: () => number;
  private accumulators: Record<Direction, number> = {
    N: 0.4,
    S: 0.25,
    E: 0.3,
    W: 0.15,
  };
  private seq = 0;

  constructor(seed: number) {
    this.rng = createSeededRng(seed);
  }

  private pickCategory(): VehicleCategory {
    const r = this.rng();
    let acc = 0;
    for (const cat of Object.keys(VEHICLE_SPECS) as VehicleCategory[]) {
      acc += VEHICLE_SPECS[cat].weight;
      if (r <= acc) return cat;
    }
    return 'car';
  }

  step(dt: number, demand: DemandRates): ArrivalEvent[] {
    const events: ArrivalEvent[] = [];
    for (const dir of DIRECTIONS) {
      const ratePerSec = demand[dir] / 60;
      // Add slight deterministic organic jitter around rate
      const jitter = 0.75 + this.rng() * 0.5;
      this.accumulators[dir] += ratePerSec * dt * jitter;
      if (this.accumulators[dir] >= 1) {
        this.accumulators[dir] -= 1;
        const category = this.pickCategory();
        const laneIndex: 0 | 1 =
          category === 'bus' || category === 'truck'
            ? 0
            : this.rng() > 0.45
              ? 1
              : 0;
        this.seq += 1;
        events.push({
          seq: this.seq,
          direction: dir,
          category,
          laneIndex,
        });
      }
    }
    return events;
  }
}

export function getSignalForDirection(
  signal: SignalControllerState,
  direction: Direction
): SignalColor {
  const dirAxis: SignalAxis =
    direction === 'N' || direction === 'S' ? 'NS' : 'EW';

  if (signal.stage === 'all-red') return 'red';
  if (dirAxis !== signal.activeAxis) return 'red';
  return signal.stage === 'green' ? 'green' : 'yellow';
}

function computeCongestionLevel(totalQueue: number): CongestionLevel {
  if (totalQueue <= 5) return 'Low';
  if (totalQueue <= 12) return 'Moderate';
  if (totalQueue <= 20) return 'High';
  return 'Critical';
}

function emptyCategoryCounts(): Record<VehicleCategory, number> {
  return {
    car: 0,
    bus: 0,
    truck: 0,
    motorcycle: 0,
    'auto-rickshaw': 0,
  };
}

export function computeRecommendedGreen(
  queueCount: number,
  totalWaitSec: number,
  config: SimulationConfig
): number {
  const raw =
    config.minGreenSec + queueCount * 2.1 + Math.min(10, totalWaitSec * 0.14);
  return Math.round(
    Math.max(config.minGreenSec, Math.min(config.maxGreenSec, raw))
  );
}

export interface SingleSimRunner {
  mode: SimulationMode;
  config: SimulationConfig;
  signal: SignalControllerState;
  vehicles: SimVehicle[];
  simTimeSec: number;
  totalSpawned: number;
  totalCleared: number;
  clearedWaitSum: number;
  maxWaitTimeSec: number;
  maxQueueLength: number;
  history: DensityPoint[];
  lastHistorySampleSec: number;
  emergencyActive: boolean;
  emergencyDirection: Direction;
}

export function createRunner(
  mode: SimulationMode,
  config: SimulationConfig
): SingleSimRunner {
  const initialGreen =
    mode === 'fixed' ? config.fixedGreenSec : config.minGreenSec + 4;
  return {
    mode,
    config,
    signal: {
      activeAxis: 'NS',
      stage: 'green',
      elapsedInStage: 0,
      targetGreenDuration: initialGreen,
      recommendedNsGreen: initialGreen,
      recommendedEwGreen: initialGreen,
      cycleCount: 0,
    },
    vehicles: [],
    simTimeSec: 0,
    totalSpawned: 0,
    totalCleared: 0,
    clearedWaitSum: 0,
    maxWaitTimeSec: 0,
    maxQueueLength: 0,
    history: [
      {
        timeSec: 0,
        label: '0s',
        nsQueue: 0,
        ewQueue: 0,
        totalQueue: 0,
        throughput: 0,
        avgWaitSec: 0,
      },
    ],
    lastHistorySampleSec: 0,
    emergencyActive: false,
    emergencyDirection: 'N',
  };
}

export function stepRunner(
  runner: SingleSimRunner,
  dt: number,
  arrivals: ArrivalEvent[],
  config: SimulationConfig
): void {
  runner.config = config;
  runner.simTimeSec += dt;

  // 1. Spawn deterministic arrivals
  for (const ev of arrivals) {
    const spec = VEHICLE_SPECS[ev.category];
    const laneOffset = ev.laneIndex === 0 ? 11 : 22;

    // Prevent overlap at spawn entry (-192)
    const sameLaneEntryOccupied = runner.vehicles.some(
      (v) =>
        v.direction === ev.direction &&
        Math.abs(v.laneOffset - laneOffset) < 2 &&
        v.position < -162
    );

    const spawnPos = sameLaneEntryOccupied ? -206 : -186;
    runner.totalSpawned += 1;
    runner.vehicles.push({
      id: `${runner.mode}-${ev.seq}`,
      arrivalSeq: ev.seq,
      category: ev.category,
      direction: ev.direction,
      position: spawnPos,
      speed: spec.maxSpeed * 0.7,
      maxSpeed: spec.maxSpeed,
      length: spec.length,
      width: spec.width,
      laneOffset,
      spawnTime: runner.simTimeSec,
      clearedTime: null,
      waitTime: 0,
    });
  }

  // 2. Measure queues & waiting time per direction before phase update
  const queueByDir: Record<Direction, number> = { N: 0, S: 0, E: 0, W: 0 };
  const waitByDir: Record<Direction, number> = { N: 0, S: 0, E: 0, W: 0 };

  for (const v of runner.vehicles) {
    if (v.position <= -48 && v.position >= -195) {
      if (v.speed < 12) {
        queueByDir[v.direction] += 1;
      }
      waitByDir[v.direction] += v.waitTime;
    }
  }

  const nsQueue = queueByDir.N + queueByDir.S;
  const ewQueue = queueByDir.E + queueByDir.W;
  const nsWait = waitByDir.N + waitByDir.S;
  const ewWait = waitByDir.E + waitByDir.W;

  runner.signal.recommendedNsGreen = computeRecommendedGreen(
    nsQueue,
    nsWait,
    config
  );
  runner.signal.recommendedEwGreen = computeRecommendedGreen(
    ewQueue,
    ewWait,
    config
  );

  // 3. Signal phase machine (with Yellow + All-Red clearance intervals)
  runner.signal.elapsedInStage += dt;
  const sig = runner.signal;

  if (sig.stage === 'green') {
    const activeQueue = sig.activeAxis === 'NS' ? nsQueue : ewQueue;
    const opposingQueue = sig.activeAxis === 'NS' ? ewQueue : nsQueue;

    // Count vehicles currently moving near stop-line on active axis
    const activeApproaching = runner.vehicles.filter((v) => {
      const axis: SignalAxis =
        v.direction === 'N' || v.direction === 'S' ? 'NS' : 'EW';
      return axis === sig.activeAxis && v.position <= -48 && v.position > -135;
    }).length;

    let shouldSwitchToYellow =
      sig.elapsedInStage >= sig.targetGreenDuration;

    // Adaptive early gap-out when active axis is clear and opposing axis has demand
    if (
      runner.mode === 'adaptive' &&
      sig.elapsedInStage >= config.minGreenSec &&
      activeQueue === 0 &&
      activeApproaching === 0 &&
      opposingQueue >= 1
    ) {
      shouldSwitchToYellow = true;
    }

    // Adaptive extension if active axis still has queue and opposing has zero queue
    if (
      runner.mode === 'adaptive' &&
      shouldSwitchToYellow &&
      sig.elapsedInStage < config.maxGreenSec &&
      activeQueue >= 2 &&
      opposingQueue === 0
    ) {
      shouldSwitchToYellow = false;
    }

    if (shouldSwitchToYellow) {
      sig.stage = 'yellow';
      sig.elapsedInStage = 0;
    }
  } else if (sig.stage === 'yellow') {
    if (sig.elapsedInStage >= config.yellowSec) {
      sig.stage = 'all-red';
      sig.elapsedInStage = 0;
    }
  } else if (sig.stage === 'all-red') {
    if (sig.elapsedInStage >= config.allRedSec) {
      sig.activeAxis = sig.activeAxis === 'NS' ? 'EW' : 'NS';
      sig.stage = 'green';
      sig.elapsedInStage = 0;
      sig.cycleCount += 1;

      if (runner.mode === 'fixed') {
        sig.targetGreenDuration = config.fixedGreenSec;
      } else {
        sig.targetGreenDuration =
          sig.activeAxis === 'NS'
            ? sig.recommendedNsGreen
            : sig.recommendedEwGreen;
      }
    }
  }

  // 4. Vehicle kinematics per direction + lane
  const STOP_LINE = -52;
  const SAFE_GAP = 7;

  for (const dir of DIRECTIONS) {
    const dirLight = getSignalForDirection(sig, dir);
    for (const lane of [11, 22]) {
      const laneVehicles = runner.vehicles
        .filter(
          (v) =>
            v.direction === dir && Math.abs(v.laneOffset - lane) < 2
        )
        .sort((a, b) => b.position - a.position); // front-most first

      for (let i = 0; i < laneVehicles.length; i++) {
        const v = laneVehicles[i];
        const ahead = i > 0 ? laneVehicles[i - 1] : null;

        let targetSpeed = v.maxSpeed;

        // Check car ahead
        if (ahead) {
          const frontBumper = v.position + v.length / 2;
          const aheadRearBumper = ahead.position - ahead.length / 2;
          const gap = aheadRearBumper - frontBumper;
          if (gap <= SAFE_GAP) {
            targetSpeed = 0;
          } else if (gap < SAFE_GAP + 24) {
            targetSpeed = Math.min(
              targetSpeed,
              ahead.speed * ((gap - SAFE_GAP) / 24)
            );
          }
        }

        // Check stop line on red/yellow if front bumper hasn't crossed stop line yet
        const frontBumper = v.position + v.length / 2;
        if (dirLight !== 'green' && frontBumper <= STOP_LINE + 2) {
          const distToStop = STOP_LINE - frontBumper;
          if (distToStop <= 1.5) {
            targetSpeed = 0;
          } else if (distToStop < 36) {
            targetSpeed = Math.min(targetSpeed, (distToStop / 36) * v.maxSpeed);
          }
        }

        // Smooth acceleration / braking
        const accel = targetSpeed > v.speed ? 48 : 95;
        if (v.speed < targetSpeed) {
          v.speed = Math.min(targetSpeed, v.speed + accel * dt);
        } else {
          v.speed = Math.max(targetSpeed, v.speed - accel * dt);
        }

        v.position += v.speed * dt;

        // Accumulate wait time if queued before intersection
        if (v.position <= STOP_LINE + 4 && v.speed < 5) {
          v.waitTime += dt;
          if (v.waitTime > runner.maxWaitTimeSec) {
            runner.maxWaitTimeSec = v.waitTime;
          }
        }

        // Mark cleared once vehicle exits intersection box
        if (v.clearedTime === null && v.position > 46) {
          v.clearedTime = runner.simTimeSec;
          runner.totalCleared += 1;
          runner.clearedWaitSum += v.waitTime;
        }
      }
    }
  }

  // Remove vehicles well past exit
  runner.vehicles = runner.vehicles.filter((v) => v.position < 215);

  // Recompute post-step queue length for accurate peak tracking
  const currentTotalQueue = runner.vehicles.filter(
    (v) => v.position <= -48 && v.speed < 10
  ).length;
  if (currentTotalQueue > runner.maxQueueLength) {
    runner.maxQueueLength = currentTotalQueue;
  }

  // Sample time-series every 4 simulation seconds
  if (runner.simTimeSec - runner.lastHistorySampleSec >= 4) {
    runner.lastHistorySampleSec = runner.simTimeSec;
    const postNsQ = runner.vehicles.filter(
      (v) =>
        (v.direction === 'N' || v.direction === 'S') &&
        v.position <= -48 &&
        v.speed < 10
    ).length;
    const postEwQ = runner.vehicles.filter(
      (v) =>
        (v.direction === 'E' || v.direction === 'W') &&
        v.position <= -48 &&
        v.speed < 10
    ).length;
    const activeWaitSum = runner.vehicles.reduce((s, v) => s + v.waitTime, 0);
    const denom = Math.max(1, runner.totalCleared + runner.vehicles.length);
    const avgWait = (runner.clearedWaitSum + activeWaitSum) / denom;

    runner.history.push({
      timeSec: Math.round(runner.simTimeSec),
      label: `${Math.round(runner.simTimeSec)}s`,
      nsQueue: postNsQ,
      ewQueue: postEwQ,
      totalQueue: postNsQ + postEwQ,
      throughput: runner.totalCleared,
      avgWaitSec: Number(avgWait.toFixed(1)),
    });
    if (runner.history.length > 45) {
      runner.history.shift();
    }
  }
}

export function extractMetrics(runner: SingleSimRunner): SimulationMetrics {
  const queueByDirection: Record<Direction, number> = { N: 0, S: 0, E: 0, W: 0 };
  const waitByDirection: Record<Direction, number> = { N: 0, S: 0, E: 0, W: 0 };
  const countsByCategory = emptyCategoryCounts();

  let activeWaitSum = 0;
  for (const v of runner.vehicles) {
    countsByCategory[v.category] += 1;
    activeWaitSum += v.waitTime;
    if (v.position <= -48 && v.speed < 10) {
      queueByDirection[v.direction] += 1;
      waitByDirection[v.direction] += v.waitTime;
    }
  }

  const currentTotalQueue =
    queueByDirection.N +
    queueByDirection.S +
    queueByDirection.E +
    queueByDirection.W;

  const denom = Math.max(1, runner.totalCleared + runner.vehicles.length);
  const avgWaitTimeSec = Number(
    ((runner.clearedWaitSum + activeWaitSum) / denom).toFixed(1)
  );
  const throughputPerMin =
    runner.simTimeSec > 2
      ? Number(((runner.totalCleared / runner.simTimeSec) * 60).toFixed(1))
      : 0;

  return {
    simTimeSec: runner.simTimeSec,
    totalSpawned: runner.totalSpawned,
    totalCleared: runner.totalCleared,
    throughputPerMin,
    avgWaitTimeSec,
    maxWaitTimeSec: Number(runner.maxWaitTimeSec.toFixed(1)),
    currentTotalQueue,
    maxQueueLength: runner.maxQueueLength,
    queueByDirection,
    waitByDirection,
    countsByCategory,
    congestionLevel: computeCongestionLevel(currentTotalQueue),
    history: [...runner.history],
  };
}

export function toSimulationState(
  runner: SingleSimRunner,
  isRunning: boolean,
  speedMultiplier: number,
  demand: DemandRates
): SimulationState {
  return {
    mode: runner.mode,
    isRunning,
    speedMultiplier,
    demand,
    config: runner.config,
    signal: { ...runner.signal },
    vehicles: runner.vehicles.map((v) => ({ ...v })),
    metrics: extractMetrics(runner),
    emergencyActive: runner.emergencyActive,
    emergencyDirection: runner.emergencyDirection,
  };
}

export function buildComparisonSnapshot(
  fixed: SingleSimRunner,
  adaptive: SingleSimRunner,
  demand: DemandRates
): ComparisonSnapshot {
  const fm = extractMetrics(fixed);
  const am = extractMetrics(adaptive);
  return {
    timestamp: Date.now(),
    simTimeSec: fixed.simTimeSec,
    seed: fixed.config.seed,
    demand: { ...demand },
    fixed: {
      avgWaitTimeSec: fm.avgWaitTimeSec,
      maxQueueLength: fm.maxQueueLength,
      totalCleared: fm.totalCleared,
      throughputPerMin: fm.throughputPerMin,
      currentTotalQueue: fm.currentTotalQueue,
      history: fm.history,
    },
    adaptive: {
      avgWaitTimeSec: am.avgWaitTimeSec,
      maxQueueLength: am.maxQueueLength,
      totalCleared: am.totalCleared,
      throughputPerMin: am.throughputPerMin,
      currentTotalQueue: am.currentTotalQueue,
      history: am.history,
    },
  };
}
