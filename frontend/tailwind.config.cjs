/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f6f8fb',
        card: '#ffffff',
        primary: {
          DEFAULT: '#0f4c81',
          50: '#f0f6fc',
          100: '#e0ecf9',
          200: '#c1d9f2',
          300: '#92bfe9',
          400: '#5c9edd',
          500: '#3480cf',
          600: '#2065b3',
          700: '#0f4c81',
          800: '#13416b',
          900: '#153859',
        },
        accent: {
          DEFAULT: '#06b6d4',
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
        muted: '#64748b',
        success: '#16a34a',
        error: '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.05)',
        'card-hover': '0 8px 16px rgba(0,0,0,0.08)',
      }
    },
  },
  plugins: [],
}
