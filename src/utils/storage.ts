import {
  AppSettings,
  MonitoringLogEntry,
  SavedSimulationRun,
} from '../types/traffic';

const KEYS = {
  RUN_HISTORY: 'traffic_r1_edge_sim_runs_v1',
  LOCATION_LOGS: 'traffic_r1_edge_location_logs_v1',
  SETTINGS: 'traffic_r1_edge_settings_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  inferenceBackend: 'demo',
  minGreenSec: 10,
  maxGreenSec: 40,
  fixedGreenSec: 20,
  yellowSec: 3,
  allRedSec: 2,
  seed: 202612,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSavedRuns(): SavedSimulationRun[] {
  if (typeof window === 'undefined') return [];
  return safeParse<SavedSimulationRun[]>(
    window.localStorage.getItem(KEYS.RUN_HISTORY),
    []
  );
}

export function saveSimulationRun(run: SavedSimulationRun): SavedSimulationRun[] {
  const existing = loadSavedRuns();
  const updated = [run, ...existing].slice(0, 20);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(KEYS.RUN_HISTORY, JSON.stringify(updated));
  }
  return updated;
}

export function clearSavedRuns(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(KEYS.RUN_HISTORY);
  }
}

export function loadLocationLogs(): MonitoringLogEntry[] {
  if (typeof window === 'undefined') return [];
  return safeParse<MonitoringLogEntry[]>(
    window.localStorage.getItem(KEYS.LOCATION_LOGS),
    []
  );
}

export function appendLocationLog(
  entry: MonitoringLogEntry
): MonitoringLogEntry[] {
  const existing = loadLocationLogs();
  const updated = [entry, ...existing].slice(0, 25);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(KEYS.LOCATION_LOGS, JSON.stringify(updated));
  }
  return updated;
}

export function clearLocationLogs(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(KEYS.LOCATION_LOGS);
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  const parsed = safeParse<Partial<AppSettings>>(
    window.localStorage.getItem(KEYS.SETTINGS),
    {}
  );
  return { ...DEFAULT_SETTINGS, ...parsed };
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  }
}
