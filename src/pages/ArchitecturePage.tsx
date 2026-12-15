import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  GitBranch,
  LayoutDashboard,
  ScanLine,
  Sliders,
} from 'lucide-react';
import { ARCHITECTURE_PIPELINE } from '../assets/junctionData';
import { GlassCard } from '../components/GlassCard';
import { StatusBadge } from '../components/StatusBadge';

const STAGE_ICONS = [
  Camera,
  Sliders,
  Cpu,
  ScanLine,
  Activity,
  GitBranch,
  LayoutDashboard,
];

export function ArchitecturePage() {
  const [selectedId, setSelectedId] = useState<string>(
    ARCHITECTURE_PIPELINE[0].id
  );

  const selectedStage =
    ARCHITECTURE_PIPELINE.find((s) => s.id === selectedId) ??
    ARCHITECTURE_PIPELINE[0];

  return (
    <div className="space-y-4 pb-6">
      <GlassCard elevated>
        <StatusBadge tone="cyan">EDGE INTELLIGENCE PIPELINE</StatusBadge>
        <h1 className="mt-2 text-base font-bold text-[#F8FAFC] sm:text-lg">
          End-to-End Smartphone Processing Architecture
        </h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Tap any stage in the animated pipeline below to inspect its role,
          implementation status, and edge engineering details.
        </p>
      </GlassCard>

      {/* Animated Pipeline Flow */}
      <GlassCard>
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
          {ARCHITECTURE_PIPELINE.map((stage, idx) => {
            const Icon = STAGE_ICONS[idx % STAGE_ICONS.length];
            const isSelected = stage.id === selectedId;
            return (
              <div
                key={stage.id}
                className="flex flex-col items-center sm:flex-row"
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  className={`relative flex w-full sm:w-auto items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-[#00D9FF] bg-[#00D9FF]/15 shadow-cyanGlow'
                      : 'border-slate-800 bg-[#070B14]/85 hover:border-slate-600'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isSelected
                        ? 'bg-[#00D9FF] text-[#070B14]'
                        : 'bg-[#151F30] text-[#00D9FF]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      STAGE 0{stage.step}
                    </p>
                    <p className="text-xs font-bold text-[#F8FAFC]">
                      {stage.shortTitle}
                    </p>
                  </div>
                </button>

                {idx < ARCHITECTURE_PIPELINE.length - 1 && (
                  <motion.div
                    animate={{ opacity: [0.35, 1, 0.35] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: idx * 0.18,
                    }}
                    className="my-1 flex items-center justify-center text-[#00D9FF] sm:mx-1.5 sm:my-0"
                  >
                    <ArrowDown className="h-4 w-4 sm:hidden" />
                    <ArrowRight className="hidden h-4 w-4 sm:block" />
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Interactive Stage Detail Card */}
      <GlassCard elevated>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] font-semibold text-[#00D9FF]">
              STAGE 0{selectedStage.step} • {selectedStage.layer.toUpperCase()}
            </span>
            <h2 className="mt-1 text-base font-bold text-[#F8FAFC]">
              {selectedStage.title}
            </h2>
          </div>
          <StatusBadge
            tone={
              selectedStage.status.startsWith('Implemented')
                ? 'green'
                : selectedStage.status.startsWith('Prototype')
                  ? 'cyan'
                  : 'purple'
            }
          >
            {selectedStage.status}
          </StatusBadge>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
          {selectedStage.summary}
        </p>

        <div className="mt-4 space-y-2">
          {selectedStage.technicalDetails.map((detail) => (
            <div
              key={detail}
              className="flex items-start gap-2 rounded-xl border border-slate-800 bg-[#070B14]/75 px-3 py-2 text-xs text-[#F8FAFC]"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E676]" />
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
