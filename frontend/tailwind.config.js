/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans"', '"Segoe UI"', 'sans-serif'],
        display: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0C1118',
          900: '#172430',
          800: '#243444',
          700: '#334155',
        },
        paper: '#FAF8F5',
        'paper-alt': '#F5F1EC',
        line: '#E8E2DA',
        'line-dark': '#D4CCC0',
        copper: {
          400: '#D4845E',
          500: '#B8613A',
          600: '#9A4D2C',
          700: '#7C3C22',
        },
        brand: {
          50: '#EEF6F2',
          100: '#D5EBE2',
          200: '#A8D5C2',
          300: '#73B89E',
          400: '#4A9A7C',
          500: '#2F6B58',
          600: '#1F5648',
          700: '#163F35',
          800: '#103029',
          900: '#0D2822',
        },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(12,17,24,0.06), 0 8px 24px -8px rgba(12,17,24,0.08)',
        'card-hover': '0 4px 12px rgba(12,17,24,0.08), 0 20px 48px -12px rgba(12,17,24,0.12)',
        'elevated': '0 8px 32px -4px rgba(12,17,24,0.12), 0 24px 64px -16px rgba(12,17,24,0.16)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        'fade-in': 'fadeIn 400ms ease-out both',
        'fade-in-up': 'fadeInUp 400ms ease-out both',
        'slide-in-right': 'slideInRight 300ms ease-out both',
        'slide-in-left': 'slideInLeft 300ms ease-out both',
        'scale-in': 'scaleIn 200ms ease-out both',
        'count-up': 'countUp 800ms ease-out both',
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'accordion-down': 'accordionDown 300ms ease-out',
        'accordion-up': 'accordionUp 300ms ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.02)' },
        },
        accordionDown: {
          '0%': { height: '0', opacity: '0' },
          '100%': { height: 'var(--accordion-height)', opacity: '1' },
        },
        accordionUp: {
          '0%': { height: 'var(--accordion-height)', opacity: '1' },
          '100%': { height: '0', opacity: '0' },
        },
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'decel': 'cubic-bezier(0, 0, 0.2, 1)',
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
