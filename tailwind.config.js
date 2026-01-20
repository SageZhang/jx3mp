/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#D4AF37',
        background: '#1a1a1a',
        surface: '#242424',
        textMain: '#E0E0E0',
        textMuted: '#A7A7A7',
      }
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  }
}
