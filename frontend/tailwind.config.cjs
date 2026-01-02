/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx,jsx,js}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          50: '#EEF4FF',
          100: '#E0EAFF',
          500: '#4C6FFF',
          600: '#335DFF',
          700: '#2544D4'
        }
      }
    }
  },
  plugins: []
};


