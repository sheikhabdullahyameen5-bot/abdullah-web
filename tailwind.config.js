/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        black: '#000000',
        coal: { 950: '#050505', 900: '#0A0A0A', 850: '#0E0E0E', 800: '#111111', 700: '#1A1A1A', 600: '#242424', 500: '#2E2E2E' },
        gold: { DEFAULT: '#FFC204', soft: '#FFD54A', deep: '#C99700' },
        bone: '#FFFFFF',
      },
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: { tightest: '-0.055em' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shimmer: { from: { transform: 'translateX(-120%) skewX(-20deg)' }, to: { transform: 'translateX(220%) skewX(-20deg)' } },
        spin: { to: { transform: 'rotate(360deg)' } },
        breathe: { '0%,100%': { opacity: '.55', transform: 'scale(1)' }, '50%': { opacity: '.9', transform: 'scale(1.06)' } },
      },
      animation: {
        marquee: 'marquee 45s linear infinite',
        shimmer: 'shimmer 2.8s cubic-bezier(.4,0,.2,1) infinite',
        'spin-slow': 'spin 6s linear infinite',
        breathe: 'breathe 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
