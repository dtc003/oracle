/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F3EE',      // page background
        surface: '#FFFFFF',
        ink: { DEFAULT: '#151513', soft: '#3A3935', muted: '#75726B', faint: '#A39F96' },
        line: { DEFAULT: '#E2DED5', strong: '#CFCAC0' },
        oxblood: { DEFAULT: '#7A2121', dark: '#601818', tint: '#F6ECEA' },
        verdict: { sustained: '#2E5B3C', 'sustained-tint': '#EAF1EC', overruled: '#8A5A12', 'overruled-tint': '#F7EFE2' },
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: { eyebrow: '0.14em' },
    },
  },
  plugins: [],
}
