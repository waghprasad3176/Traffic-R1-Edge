import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildComparisonSnapshot,
  createRunner,
  SharedArrivalGenerator,
  SingleSimRunner,
  stepRunner,
  toSimulationState,
} from '../simulation/trafficEngine';
import {
  AppSettings,
  ComparisonSnapshot,
  DemandRates,
  Direction,
  SimulationConfig,
  SimulationMode,
  SimulationState,
} from '../types/traffic';

const DEFAULT_DEMAND: DemandRates = {
  N: 16,
  S: 10,
  E: 14,
  W: 8,
};

function settingsToConfig(settings: AppSettings): SimulationConfig {
  return {
    seed: settings.seed,
    minGreenSec: settings.minGreenSec,
    maxGreenSec: settings.maxGreenSec,
    fixedGreenSec: settings.fixedGreenSec,
    yellowSec: settings.yellowSec,
    allRedSec: settings.allRedSec,
  };
}

export function useSimulation(settings: AppSettings) {
  const [mode, setMode] = useState<SimulationMode>('adaptive');
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [demand, setDemand] = useState<DemandRates>(DEFAULT_DEMAND);

  const configRef = useRef<SimulationConfig>(settingsToConfig(settings));
  configRef.current = settingsToConfig(settings);

  const generatorRef = useRef<SharedArrivalGenerator>(
    new SharedArrivalGenerator(settings.seed)
  );
  const fixedRunnerRef = useRef<SingleSimRunner>(
    createRunner('fixed', configRef.current)
  );
  const adaptiveRunnerRef = useRef<SingleSimRunner>(
    createRunner('adaptive', configRef.current)
  );

  // Pre-warm 24 seconds of deterministic traffic on mount so dashboard & analytics have real initial state
  const prewarmedRef = useRef(false);
  if (!prewarmedRef.current) {
    prewarmedRef.current = true;
    const dt = 0.25;
    for (let i = 0; i < 96; i++) {
      const arrivals = generatorRef.current.step(dt, DEFAULT_DEMAND);
      stepRunner(fixedRunnerRef.current, dt, arrivals, configRef.current);
      stepRunner(adaptiveRunnerRef.current, dt, arrivals, configRef.current);
    }
  }

  const [simState, setSimState] = useState<SimulationState>(() =>
    toSimulationState(adaptiveRunnerRef.current, true, 1, DEFAULT_DEMAND)
  );
  const [comparison, setComparison] = useState<ComparisonSnapshot>(() =>
    buildComparisonSnapshot(
      fixedRunnerRef.current,
      adaptiveRunnerRef.current,
      DEFAULT_DEMAND
    )
  );

  const syncReactState = useCallback(
    (
      activeMode: SimulationMode,
      running: boolean,
      speed: number,
      currentDemand: DemandRates
    ) => {
      const runner =
        activeMode === 'fixed'
          ? fixedRunnerRef.current
          : adaptiveRunnerRef.current;
      setSimState(toSimulationState(runner, running, speed, currentDemand));
      setComparison(
        buildComparisonSnapshot(
          fixedRunnerRef.current,
          adaptiveRunnerRef.current,
          currentDemand
        )
      );
    },
    []
  );

  useEffect(() => {
    if (!isRunning) return;

    const intervalMs = 100;
    const id = window.setInterval(() => {
      const totalDt = (intervalMs / 1000) * speedMultiplier;
      const subSteps = Math.max(1, Math.ceil(totalDt / 0.1));
      const subDt = totalDt / subSteps;

      for (let s = 0; s < subSteps; s++) {
        const arrivals = generatorRef.current.step(subDt, demand);
        stepRunner(fixedRunnerRef.current, subDt, arrivals, configRef.current);
        stepRunner(
          adaptiveRunnerRef.current,
          subDt,
          arrivals,
          configRef.current
        );
      }

      syncReactState(mode, isRunning, speedMultiplier, demand);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isRunning, speedMultiplier, demand, mode, syncReactState]);

  const changeMode = useCallback(
    (nextMode: SimulationMode) => {
      setMode(nextMode);
      syncReactState(nextMode, isRunning, speedMultiplier, demand);
    },
    [isRunning, speedMultiplier, demand, syncReactState]
  );

  const toggleRunning = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      syncReactState(mode, next, speedMultiplier, demand);
      return next;
    });
  }, [mode, speedMultiplier, demand, syncReactState]);

  const resetSimulation = useCallback(
    (customSeed?: number) => {
      const nextConfig: SimulationConfig = {
        ...configRef.current,
        seed: customSeed ?? configRef.current.seed,
      };
      generatorRef.current = new SharedArrivalGenerator(nextConfig.seed);
      fixedRunnerRef.current = createRunner('fixed', nextConfig);
      adaptiveRunnerRef.current = createRunner('adaptive', nextConfig);
      syncReactState(mode, isRunning, speedMultiplier, demand);
    },
    [mode, isRunning, speedMultiplier, demand, syncReactState]
  );

  const updateDirectionDemand = useCallback(
    (dir: Direction, value: number) => {
      setDemand((prev) => {
        const next = { ...prev, [dir]: value };
        syncReactState(mode, isRunning, speedMultiplier, next);
        return next;
      });
    },
    [mode, isRunning, speedMultiplier, syncReactState]
  );

  return {
    simState,
    comparison,
    mode,
    isRunning,
    speedMultiplier,
    demand,
    setMode: changeMode,
    toggleRunning,
    setIsRunning,
    setSpeedMultiplier,
    updateDirectionDemand,
    resetSimulation,
  };
}
