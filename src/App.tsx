import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEMO_JUNCTIONS } from './assets/junctionData';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { TopStatusBar } from './components/TopStatusBar';
import { useGeolocation } from './hooks/useGeolocation';
import { useSimulation } from './hooks/useSimulation';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { LocationPage } from './pages/LocationPage';
import { ModelInfoPage } from './pages/ModelInfoPage';
import { ScannerPage } from './pages/ScannerPage';
import { SettingsPage } from './pages/SettingsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { CameraPermissionState } from './services/cameraService';
import {
  AppRoute,
  AppSettings,
  JunctionNode,
  MonitoringLogEntry,
  SavedSimulationRun,
} from './types/traffic';
import {
  appendLocationLog,
  clearLocationLogs,
  clearSavedRuns,
  loadLocationLogs,
  loadSavedRuns,
  loadSettings,
  saveSettings,
  saveSimulationRun,
} from './utils/storage';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [route, setRoute] = useState<AppRoute>('home');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [savedRuns, setSavedRuns] = useState<SavedSimulationRun[]>(() =>
    loadSavedRuns()
  );
  const [locationLogs, setLocationLogs] = useState<MonitoringLogEntry[]>(() =>
    loadLocationLogs()
  );
  const [selectedJunction, setSelectedJunction] = useState<JunctionNode>(
    DEMO_JUNCTIONS[0]
  );

  const [cameraStatus, setCameraStatus] =
    useState<CameraPermissionState>('idle');
  const gps = useGeolocation();
  const sim = useSimulation(settings);

  const effectiveFix =
    gps.fix.source === 'GPS'
      ? gps.fix
      : {
          ...gps.fix,
          nearestJunction: selectedJunction,
          lat: selectedJunction.lat,
          lng: selectedJunction.lng,
        };

  const handleCompleteSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleApplyAndResetSim = useCallback(
    (next: AppSettings) => {
      setSettings(next);
      saveSettings(next);
      sim.resetSimulation(next.seed);
    },
    [sim]
  );

  const handleSaveRun = useCallback(() => {
    const entry: SavedSimulationRun = {
      id: `run-${Date.now()}`,
      createdAt: Date.now(),
      junctionName: effectiveFix.nearestJunction.name,
      simTimeSec: sim.comparison.simTimeSec,
      fixedAvgWait: sim.comparison.fixed.avgWaitTimeSec,
      adaptiveAvgWait: sim.comparison.adaptive.avgWaitTimeSec,
      fixedMaxQueue: sim.comparison.fixed.maxQueueLength,
      adaptiveMaxQueue: sim.comparison.adaptive.maxQueueLength,
      fixedCleared: sim.comparison.fixed.totalCleared,
      adaptiveCleared: sim.comparison.adaptive.totalCleared,
    };
    setSavedRuns(saveSimulationRun(entry));
  }, [effectiveFix.nearestJunction.name, sim.comparison]);

  const handleClearRuns = useCallback(() => {
    clearSavedRuns();
    setSavedRuns([]);
  }, []);

  const handleLogCheckIn = useCallback(() => {
    const entry: MonitoringLogEntry = {
      id: `loc-${Date.now()}`,
      timestamp: Date.now(),
      junctionName: effectiveFix.nearestJunction.name,
      lat: effectiveFix.lat,
      lng: effectiveFix.lng,
      source: effectiveFix.source,
      congestion: sim.simState.metrics.congestionLevel,
      vehicleCount: sim.simState.vehicles.length,
    };
    setLocationLogs(appendLocationLog(entry));
  }, [effectiveFix, sim.simState.metrics.congestionLevel, sim.simState.vehicles.length]);

  const handleClearLocationLogs = useCallback(() => {
    clearLocationLogs();
    setLocationLogs([]);
  }, []);

  const handleClearAllStorage = useCallback(() => {
    clearSavedRuns();
    clearLocationLogs();
    setSavedRuns([]);
    setLocationLogs([]);
  }, []);

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC] subtle-grid-bg">
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={handleCompleteSplash} />}
      </AnimatePresence>

      <TopStatusBar
        route={route}
        onBackHome={() => setRoute('home')}
        gpsFix={effectiveFix}
        cameraStatus={cameraStatus}
        modelLoaded={false}
      />

      <main className="mx-auto max-w-4xl px-4 pt-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {route === 'home' && (
              <DashboardPage
                simState={sim.simState}
                gpsFix={effectiveFix}
                cameraStatus={cameraStatus}
                modelLoaded={false}
                onNavigate={setRoute}
              />
            )}
            {route === 'scanner' && (
              <ScannerPage
                inferenceBackend={settings.inferenceBackend}
                onCameraStatusChange={setCameraStatus}
              />
            )}
            {route === 'simulator' && (
              <SimulatorPage
                simState={sim.simState}
                comparison={sim.comparison}
                mode={sim.mode}
                isRunning={sim.isRunning}
                speedMultiplier={sim.speedMultiplier}
                demand={sim.demand}
                onModeChange={sim.setMode}
                onToggleRunning={sim.toggleRunning}
                onSpeedChange={sim.setSpeedMultiplier}
                onDemandChange={sim.updateDirectionDemand}
                onReset={() => sim.resetSimulation()}
                onSaveRun={handleSaveRun}
                onOpenEmergency={() => setRoute('emergency')}
              />
            )}
            {route === 'analytics' && (
              <AnalyticsPage
                simState={sim.simState}
                comparison={sim.comparison}
                savedRuns={savedRuns}
                onSaveRun={handleSaveRun}
                onClearRuns={handleClearRuns}
              />
            )}
            {route === 'settings' && (
              <SettingsPage
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onApplyAndResetSim={handleApplyAndResetSim}
                onClearAllStorage={handleClearAllStorage}
                onNavigate={setRoute}
              />
            )}
            {route === 'emergency' && <EmergencyPage simState={sim.simState} />}
            {route === 'location' && (
              <LocationPage
                gpsFix={effectiveFix}
                isLoadingGps={gps.isLoading}
                onRefreshGps={gps.refreshGps}
                locationLogs={locationLogs}
                onLogCheckIn={handleLogCheckIn}
                onClearLogs={handleClearLocationLogs}
                selectedJunction={selectedJunction}
                onSelectJunction={setSelectedJunction}
              />
            )}
            {route === 'model-info' && <ModelInfoPage />}
            {route === 'architecture' && <ArchitecturePage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeRoute={route} onSelectTab={setRoute} />
    </div>
  );
}

export default App;
