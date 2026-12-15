import { ReactNode } from 'react';

type Tone = 'cyan' | 'purple' | 'green' | 'amber' | 'red' | 'slate';

const TONE_MAP: Record<Tone, string> = {
  cyan: 'bg-[#00D9FF]/12 text-[#00D9FF] border-[#00D9FF]/30',
  purple: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/35',
  green: 'bg-[#00E676]/12 text-[#00E676] border-[#00E676]/30',
  amber: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/35',
  red: 'bg-[#FF4757]/15 text-[#FF4757] border-[#FF4757]/35',
  slate: 'bg-slate-800/70 text-[#94A3B8] border-slate-700/60',
};

interface StatusBadgeProps {
  tone?: Tone;
  children: ReactNode;
  pulse?: boolean;
  className?: string;
}

export function StatusBadge({
  tone = 'cyan',
  children,
  pulse = false,
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${TONE_MAP[tone]} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
