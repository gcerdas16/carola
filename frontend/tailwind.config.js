/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#111111',
          soft: '#444444',
          muted: '#888888',
          subtle: '#cccccc',
        },
        border: '#e5e5e5',
        surface: '#fafafa',
        success: '#22a06b',
        warning: '#b68a00',
        danger: '#c0392b',
      },
      fontSize: {
        '2xs': ['11px', { lineHeight: '16px', letterSpacing: '0.04em' }],
      },
    },
  },
  plugins: [],
};
