import { Cpu, Database, Gauge, Layers, ShieldCheck } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';
import { VEHICLE_META } from '../utils/formatters';
import { VehicleCategory } from '../types/traffic';

const TARGET_CLASSES: VehicleCategory[] = [
  'car',
  'bus',
  'truck',
  'motorcycle',
  'auto-rickshaw',
];

export function ModelInfoPage() {
  return (
    <div className="space-y-4 pb-6">
      {/* Model Identity Card */}
      <GlassCard elevated>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <StatusBadge tone="purple">
              <Cpu className="h-3 w-3" />
              PROPOSED EDGE MODEL ARCHITECTURE
            </StatusBadge>
            <h1 className="mt-2 text-lg font-bold text-[#F8FAFC] sm:text-xl">
              YOLOv8n (Nano) — Traffic-R1 Edge Vision
            </h1>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Lightweight single-stage anchor-free object detector planned for
              on-device multi-class Indian roadside traffic monitoring.
            </p>
          </div>
          <StatusBadge tone="amber">
            PROTOTYPE — WEIGHTS NOT BUNDLED
          </StatusBadge>
        </div>
      </GlassCard>

      {/* Architecture & Specification Grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          {
            label: 'Proposed Model',
            value: 'YOLOv8n (Ultralytics Nano)',
            icon: Cpu,
            sub: 'Anchor-free decoupled detection head',
          },
          {
            label: 'Model Architecture',
            value: 'CSPDarknet + PANet Neck',
            icon: Layers,
            sub: 'C2f bottleneck modules, SPPF pyramid',
          },
          {
            label: 'Input Resolution',
            value: '640 × 640 RGB (Letterboxed)',
            icon: ShieldCheck,
            sub: 'NCHW float32 / INT8 quantized target',
          },
          {
            label: 'Planned Model Size',
            value: '~6.2 MB (FP16) / ~3.2M Params',
            icon: Database,
            sub: 'Architectural spec for YOLOv8n',
          },
          {
            label: 'Planned Training Dataset',
            value: 'IDD + BDD100K + Curbside Edge Clips',
            icon: Database,
            sub: 'Indian Driving Dataset for auto-rickshaws & two-wheelers',
          },
          {
            label: 'Inference Backend',
            value: 'ONNX Runtime Web / Android NNAPI',
            icon: Gauge,
            sub: 'Modular RealInferenceService adapter ready',
          },
        ].map((spec) => {
          const Icon = spec.icon;
          return (
            <GlassCard key={spec.label} className="p-3.5">
              <div className="flex items-center justify-between text-[#94A3B8]">
                <span className="text-[11px] font-medium">{spec.label}</span>
                <Icon className="h-4 w-4 text-[#00D9FF]" />
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#F8FAFC]">
                {spec.value}
              </p>
              <p className="mt-0.5 text-[11px] text-[#94A3B8]">{spec.sub}</p>
            </GlassCard>
          );
        })}
      </div>

      {/* Vehicle Categories */}
      <GlassCard>
        <h2 className="text-sm font-semibold text-[#F8FAFC]">
          Target Vehicle Categories (5 Classes)
        </h2>
        <p className="mt-0.5 text-xs text-[#94A3B8]">
          Color-coded classes tailored for mixed Indian urban traffic streams
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TARGET_CLASSES.map((cat) => {
            const meta = VEHICLE_META[cat];
            return (
              <span
                key={cat}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                {meta.label}
              </span>
            );
          })}
        </div>
      </GlassCard>

      {/* Honest Evaluation Metrics Card */}
      <GlassCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Evaluation Metrics & On-Device Status
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Unverified benchmarks are never fabricated in this prototype
            </p>
          </div>
          <StatusBadge tone="slate">On-Device Status: Pending Training</StatusBadge>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            'mAP@0.5',
            'mAP@0.5:0.95',
            'Precision / Recall',
            'Smartphone FPS (Snapdragon)',
          ].map((metricName) => (
            <div
              key={metricName}
              className="rounded-xl border border-slate-800 bg-[#070B14]/80 p-3"
            >
              <p className="text-[11px] text-[#94A3B8]">{metricName}</p>
              <p className="mt-1.5 font-mono text-sm font-bold text-[#FFB020]">
                Not evaluated
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
