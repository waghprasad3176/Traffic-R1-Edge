import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = '',
  elevated = false,
  onClick,
}: GlassCardProps) {
  const base = elevated ? 'glass-panel-elevated' : 'glass-panel';
  const interactive = onClick
    ? 'cursor-pointer transition-transform active:scale-[0.99] hover:border-[#00D9FF]/35'
    : '';

  return (
    <div
      onClick={onClick}
      className={`${base} rounded-2xl p-4 shadow-glass ${interactive} ${className}`}
    >
      {children}
    </div>
  );
}
