/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        void:    '#04060f',
        surface: '#0c1220',
        buy:     '#00e676',
        sell:    '#ff3d57',
        hold:    '#ffd600',
      },
      animation: {
        shimmer:    'shimmer 1.6s ease-in-out infinite',
        'pulse-buy':  'pulse-glow-buy 2s ease-in-out infinite',
        'pulse-sell': 'pulse-glow-sell 2s ease-in-out infinite',
        float:      'float 3s ease-in-out infinite',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
  plugins: [],
}
