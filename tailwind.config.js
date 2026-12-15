/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#070B14',
          secondary: '#101827',
          card: '#151F30',
        },
        accent: {
          cyan: '#00D9FF',
          purple: '#8B5CF6',
          green: '#00E676',
          amber: '#FFB020',
          red: '#FF4757',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.38)',
        cyanGlow: '0 0 20px rgba(0, 217, 255, 0.16)',
      },
    },
  },
  plugins: [],
};
