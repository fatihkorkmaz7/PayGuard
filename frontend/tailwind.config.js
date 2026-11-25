/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9ecff',
          500: '#1d72d8',
          600: '#155db3',
          700: '#124a8d',
          900: '#0b2e57',
        },
      },
    },
  },
  plugins: [],
}
