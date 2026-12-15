import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [signalStep, setSignalStep] = useState(0);

  useEffect(() => {
    const signalTimer = window.setInterval(() => {
      setSignalStep((s) => (s + 1) % 3);
    }, 900);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      window.clearInterval(signalTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  const nsColor =
    signalStep === 0 ? '#00E676' : signalStep === 1 ? '#FFB020' : '#FF4757';
  const ewColor =
    signalStep === 2 ? '#00E676' : signalStep === 1 ? '#FFB020' : '#FF4757';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#070B14] px-6 py-10 subtle-grid-bg"
    >
      {/* Subtle radial atmospheric glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(0, 217, 255, 0.13) 0%, rgba(139, 92, 246, 0.08) 36%, transparent 70%)',
        }}
      />

      {/* Top hackathon badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex items-center gap-2 rounded-full border border-[#00D9FF]/25 bg-[#101827]/80 px-3.5 py-1 text-[11px] font-medium tracking-wider text-[#94A3B8]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
        iQOO BUILDERS CUP — INDIA EDITION
      </motion.div>

      {/* Center animated smart-city intersection + scanning waves */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative h-64 w-64 sm:h-72 sm:w-72"
        >
          <svg
            viewBox="-140 -140 280 280"
            className="h-full w-full drop-shadow-2xl"
            aria-label="Traffic-R1 Edge animated intersection"
          >
            {/* Connected smart-city outer nodes */}
            {[
              { x: -96, y: -96, label: 'NODE-A' },
              { x: 96, y: -96, label: 'NODE-B' },
              { x: -96, y: 96, label: 'NODE-C' },
              { x: 96, y: 96, label: 'NODE-D' },
            ].map((node, i) => (
              <g key={node.label}>
                <motion.line
                  x1={0}
                  y1={0}
                  x2={node.x}
                  y2={node.y}
                  stroke="#00D9FF"
                  strokeOpacity={0.28}
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                  animate={{ strokeDashoffset: [0, -16] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: i * 0.2,
                  }}
                />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={10}
                  fill="#101827"
                  stroke="#8B5CF6"
                  strokeWidth={1.5}
                />
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={3.5}
                  fill="#00D9FF"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.25,
                  }}
                />
              </g>
            ))}

            {/* 4-Way Road Intersection */}
            <rect
              x={-130}
              y={-28}
              width={260}
              height={56}
              rx={6}
              fill="#151F30"
              stroke="#334155"
              strokeWidth={1}
            />
            <rect
              x={-28}
              y={-130}
              width={56}
              height={260}
              rx={6}
              fill="#151F30"
              stroke="#334155"
              strokeWidth={1}
            />
            <rect x={-28} y={-28} width={56} height={56} fill="#182336" />

            {/* Lane center dashed markings */}
            <line
              x1={-125}
              y1={0}
              x2={-34}
              y2={0}
              stroke="#64748B"
              strokeWidth={1.2}
              strokeDasharray="6 6"
            />
            <line
              x1={34}
              y1={0}
              x2={125}
              y2={0}
              stroke="#64748B"
              strokeWidth={1.2}
              strokeDasharray="6 6"
            />
            <line
              x1={0}
              y1={-125}
              x2={0}
              y2={-34}
              stroke="#64748B"
              strokeWidth={1.2}
              strokeDasharray="6 6"
            />
            <line
              x1={0}
              y1={34}
              x2={0}
              y2={125}
              stroke="#64748B"
              strokeWidth={1.2}
              strokeDasharray="6 6"
            />

            {/* AI Scanning Radar Waves */}
            {[0, 1, 2].map((wave) => (
              <motion.circle
                key={wave}
                cx={0}
                cy={0}
                r={20}
                fill="none"
                stroke="#00D9FF"
                strokeWidth={1.4}
                initial={{ r: 16, opacity: 0.7 }}
                animate={{ r: 112, opacity: 0 }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  delay: wave * 0.7,
                  ease: 'easeOut',
                }}
              />
            ))}

            {/* Animated Moving Vehicles */}
            {/* Northbound / Southbound */}
            <motion.rect
              x={8}
              width={11}
              height={19}
              rx={3}
              fill="#00D9FF"
              initial={{ y: -128 }}
              animate={{ y: 115 }}
              transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
            />
            <motion.rect
              x={-19}
              width={11}
              height={18}
              rx={3}
              fill="#8B5CF6"
              initial={{ y: 115 }}
              animate={{ y: -128 }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'linear',
                delay: 0.4,
              }}
            />
            {/* Eastbound / Westbound */}
            <motion.rect
              y={-19}
              width={20}
              height={11}
              rx={3}
              fill="#FFB020"
              initial={{ x: -128 }}
              animate={{ x: 115 }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: 'linear',
                delay: 0.2,
              }}
            />
            <motion.rect
              y={8}
              width={24}
              height={11}
              rx={3}
              fill="#00E676"
              initial={{ x: 115 }}
              animate={{ x: -128 }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: 'linear',
                delay: 0.6,
              }}
            />

            {/* Traffic Signals Changing Colors */}
            <circle cx={-34} cy={-34} r={5.5} fill={nsColor} />
            <circle cx={34} cy={34} r={5.5} fill={nsColor} />
            <circle cx={34} cy={-34} r={5.5} fill={ewColor} />
            <circle cx={-34} cy={34} r={5.5} fill={ewColor} />

            {/* Central Traffic-R1 Edge Emblem */}
            <circle
              cx={0}
              cy={0}
              r={18}
              fill="#070B14"
              stroke="#00D9FF"
              strokeWidth={2}
            />
            <polygon
              points="0,-9 8,-3 5,8 -5,8 -8,-3"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth={1.6}
            />
            <circle cx={0} cy={0} r={3} fill="#00D9FF" />
          </svg>
        </motion.div>

        {/* Project Brand Logo & Title */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-4 text-center"
        >
          <div className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00D9FF]/40 bg-[#151F30] shadow-cyanGlow">
              <span className="font-mono text-sm font-bold text-[#00D9FF]">
                R1
              </span>
            </div>
            <h1 className="bg-gradient-to-r from-[#F8FAFC] via-[#00D9FF] to-[#8B5CF6] bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
              Traffic-R1 Edge
            </h1>
          </div>
          <p className="mt-2 text-sm font-medium text-[#94A3B8] sm:text-base">
            Smarter Roads. Powered by Your Smartphone.
          </p>
        </motion.div>
      </div>

      {/* Bottom loading bar & skip action */}
      <div className="relative z-10 flex w-full max-w-xs flex-col items-center gap-3">
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#151F30]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#00D9FF] to-[#8B5CF6]"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.9, ease: 'easeInOut' }}
          />
        </div>
        <div className="flex w-full items-center justify-between text-[11px] text-[#94A3B8]">
          <span>Initializing edge simulation modules…</span>
          <button
            type="button"
            onClick={onComplete}
            className="font-semibold text-[#00D9FF] hover:underline"
          >
            Skip
          </button>
        </div>
      </div>
    </motion.div>
  );
}
