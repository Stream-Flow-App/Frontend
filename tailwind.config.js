import plugin from 'tailwindcss/plugin'

/** The player is as wide as the room between the side panels, so it asks how wide it is itself, not the window. */
const BAR = { 'bar-sm': '600px', 'bar-md': '720px', 'bar-lg': '1000px' }

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        // A phone on its side: hardly any height
        short: { raw: '(max-height: 500px) and (min-width: 640px)' },
      },
      colors: {
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#52525B', // Neutral muted text
          700: '#2A2A2A', // Dark mode inputs/borders (Whiter)
          800: '#000000', // Dark mode panels/nav/side (Darker/OLED Black)
          900: '#121212', // Dark mode background/body (Whiter/Dark Grey)
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      animation: {
        'blob': 'blob 7s infinite',
        'fade-in': 'fade-in 150ms ease-out',
        'slide-in': 'slide-in 200ms ease-out',
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
        },
        'fade-in': { from: { opacity: '0' } },
        'slide-in': { from: { opacity: '0', transform: 'translateX(1rem)' } },
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => Object.entries(BAR).forEach(([name, width]) => addVariant(name, `@container player (min-width: ${width})`))),
  ],
}
