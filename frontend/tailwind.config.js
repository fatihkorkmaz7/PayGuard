/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans"', 'Segoe UI', 'sans-serif'],
        display: ['Newsreader', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          950: '#101820',
          900: '#172430',
          800: '#243444',
        },
        paper: '#f3eee6',
        line: '#e3d9cc',
        copper: {
          500: '#b8613a',
          600: '#9a4d2c',
          700: '#7c3c22',
        },
        brand: {
          50: '#eef6f2',
          100: '#d5ebe2',
          500: '#2f6b58',
          600: '#1f5648',
          700: '#163f35',
          900: '#0d2822',
        },
      },
      boxShadow: {
        card: '0 18px 50px -28px rgba(16, 24, 32, 0.45)',
      },
    },
  },
  plugins: [],
}
