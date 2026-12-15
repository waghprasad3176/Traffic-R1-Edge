import {
  Cpu,
  GitBranch,
  MapPin,
  RotateCcw,
  Siren,
  Sliders,
  Trash2,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';
import { AppRoute, AppSettings } from '../types/traffic';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onApplyAndResetSim: (next: AppSettings) => void;
  onClearAllStorage: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  onApplyAndResetSim,
  onClearAllStorage,
  onNavigate,
}: SettingsPageProps) {
  const updateField = <K extends keyof AppSettings>(
    key: K,
    val: AppSettings[K]
  ) => {
    const next = { ...settings, [key]: val };
    onUpdateSettings(next);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* System Modules Hub */}
      <GlassCard>
        <h2 className="mb-2.5 text-sm font-semibold text-[#F8FAFC]">
          Edge Intelligence Modules
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              route: 'emergency' as AppRoute,
              label: 'Emergency Priority',
              icon: Siren,
              color: '#FF4757',
            },
            {
              route: 'location' as AppRoute,
              label: 'Location Intel',
              icon: MapPin,
              color: '#FFB020',
            },
            {
              route: 'model-info' as AppRoute,
              label: 'AI Model Info',
              icon: Cpu,
              color: '#8B5CF6',
            },
            {
              route: 'architecture' as AppRoute,
              label: 'Architecture',
              icon: GitBranch,
              color: '#00D9FF',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#070B14]/80 p-3 text-left hover:border-[#00D9FF]/40"
              >
                <Icon className="h-4 w-4 shrink-0" style={{ color: item.color }} />
                <span className="text-xs font-semibold text-[#F8FAFC]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* AI Inference Backend Selection */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              AI Inference Service
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Interchangeable service layer for demo vs. future ONNX/TF.js
              weights
            </p>
          </div>
          <StatusBadge tone="purple">Modular</StatusBadge>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => updateField('inferenceBackend', 'demo')}
            className={`rounded-xl border p-3 text-left transition ${
              settings.inferenceBackend === 'demo'
                ? 'border-[#00D9FF] bg-[#00D9FF]/12'
                : 'border-slate-800 bg-[#070B14]/80'
            }`}
          >
            <p className="text-xs font-bold text-[#F8FAFC]">
              DemoInferenceService
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              Explicitly labeled simulation frames on Demo Mode
            </p>
          </button>

          <button
            type="button"
            onClick={() => updateField('inferenceBackend', 'onnx-web')}
            className={`rounded-xl border p-3 text-left transition ${
              settings.inferenceBackend === 'onnx-web'
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/15'
                : 'border-slate-800 bg-[#070B14]/80'
            }`}
          >
            <p className="text-xs font-bold text-[#F8FAFC]">
              RealInferenceService (ONNX Web)
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              Adapter for future YOLOv8n .onnx deployment (no weights bundled)
            </p>
          </button>
        </div>
      </GlassCard>

      {/* Signal Controller Parameters */}
      <GlassCard>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#00D9FF]" />
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Adaptive Signal Timing Parameters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onApplyAndResetSim(DEFAULT_SETTINGS)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 text-[11px] text-[#94A3B8] hover:text-[#F8FAFC]"
          >
            <RotateCcw className="h-3 w-3" />
            Defaults
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              key: 'minGreenSec' as const,
              label: 'Minimum Green (sec)',
              min: 6,
              max: 18,
            },
            {
              key: 'maxGreenSec' as const,
              label: 'Maximum Green (sec)',
              min: 25,
              max: 60,
            },
            {
              key: 'fixedGreenSec' as const,
              label: 'Fixed-Time Green (sec)',
              min: 12,
              max: 40,
            },
            {
              key: 'yellowSec' as const,
              label: 'Yellow Clearance (sec)',
              min: 2,
              max: 5,
            },
            {
              key: 'allRedSec' as const,
              label: 'All-Red Clearance (sec)',
              min: 1,
              max: 4,
            },
          ].map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-slate-800 bg-[#070B14]/70 p-3"
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-[#F8FAFC]">{item.label}</span>
                <span className="font-mono font-bold text-[#00D9FF]">
                  {settings[item.key]}s
                </span>
              </div>
              <input
                type="range"
                min={item.min}
                max={item.max}
                value={settings[item.key]}
                onChange={(e) => updateField(item.key, Number(e.target.value))}
                className="w-full accent-[#00D9FF]"
              />
            </div>
          ))}

          <div className="rounded-xl border border-slate-800 bg-[#070B14]/70 p-3">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-[#F8FAFC]">Arrival Stream Seed</span>
              <span className="font-mono font-bold text-[#8B5CF6]">
                #{settings.seed}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onApplyAndResetSim({
                  ...settings,
                  seed: Math.floor(100000 + Math.random() * 899999),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 py-1.5 text-xs font-semibold text-[#C4B5FD]"
            >
              Randomize Seed & Restart Comparison
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Storage & About */}
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Traffic-R1 Edge • iQOO Builders Cup – India Edition
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Category: Open Innovation • Smartphone-powered adaptive traffic
              intelligence prototype.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearAllStorage}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF4757]/40 bg-[#FF4757]/12 px-3 py-2 text-xs font-semibold text-[#FF4757]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Local Data
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
