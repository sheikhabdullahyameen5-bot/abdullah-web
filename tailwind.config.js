/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#07070a', 900: '#0b0b10', 800: '#111118', 700: '#1a1a24', 600: '#262633' },
        bone: '#f2efe9',
        accent: { DEFAULT: '#ff5b2e', soft: '#ff8a5c', deep: '#d93a12' },
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
      },
      animation: { marquee: 'marquee 40s linear infinite', float: 'float 9s ease-in-out infinite' },
    },
  },
  plugins: [],
}
