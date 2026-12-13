/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          950: '#030712',
          900: '#0b1120',
          800: '#111827',
          700: '#1f2937',
        },
        neon: {
          cyan: '#22d3ee',
          emerald: '#34d399',
          amber: '#fbbf24',
          rose: '#fb7185',
          violet: '#a78bfa',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(34, 211, 238, 0.25), 0 18px 60px -24px rgba(34, 211, 238, 0.55)',
        panel: '0 24px 70px -30px rgba(0, 0, 0, 0.9)',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.94)', opacity: '0' },
          '70%': { transform: 'scale(1.02)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(400%)' },
        },
      },
      animation: {
        pop: 'pop 220ms ease-out',
        shake: 'shake 260ms ease-in-out',
        pulseGlow: 'pulseGlow 1.8s ease-in-out infinite',
        float: 'float 3.4s ease-in-out infinite',
        scan: 'scan 2.6s linear infinite',
      },
    },
  },
  plugins: [],
}
