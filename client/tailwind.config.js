/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: { ink: { 950: '#0a1018', 900: '#0f1824', 800: '#16212f', 700: '#223042' } },
      keyframes: { fade: { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } } },
      animation: { fade: 'fade .25s ease-out' },
    },
  },
  plugins: [],
};
