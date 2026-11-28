/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        primary: {
          50:  '#EBF2EF',
          75:  '#C2D6CE',
          100: '#8FB3A6',
          200: '#264D45',
          300: '#16302B',
          400: '#0F221E',
          500: '#091512',
        },
        success: {
          50:  '#E3FCEF',
          75:  '#A5E6C3',
          100: '#79D9A6',
          200: '#4BC886',
          300: '#28A745',
          400: '#1E7E34',
          500: '#145523',
        },
        warning: {
          50:  '#FFFAE6',
          75:  '#FFF0B3',
          100: '#FFE380',
          200: '#FFC400',
          300: '#FFAB00',
          400: '#B37700',
          500: '#664400',
        },
        error: {
          50:  '#FFEBE6',
          75:  '#FFBDAD',
          100: '#FF8F73',
          200: '#FF5630',
          300: '#DE350B',
          400: '#9B2508',
          500: '#591504',
        },
        neutral: {
          50:  '#F5F4F0',
          75:  '#E5E4DF',
          100: '#D0CFC8',
          200: '#757D78',
          300: '#4A544F',
          400: '#1F2E28',
          500: '#14231D',
        },
        surface: {
          DEFAULT:  '#F5F4F0',
          card:     '#FFFFFF',
          elevated: '#F5F4F0',
          border:   '#E5E4DF',
        },
      },
      animation: {
        'fade-in':  'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'slide-in': 'slideIn 0.2s ease-out',
        'shimmer':  'shimmer 1.8s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',   opacity: '1' },
        },
        slideIn: {
          '0%':   { transform: 'translateX(-8px)', opacity: '0' },
          '100%': { transform: 'translateX(0)',    opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '100% 0' },
          '100%': { backgroundPosition: '-100% 0' },
        },
      },
      boxShadow: {
        'card':       '0 2px 10px rgba(20, 35, 29, 0.04)',
        'card-hover': '0 4px 16px rgba(20, 35, 29, 0.08)',
        'dropdown':   '0 10px 30px -5px rgba(20, 35, 29, 0.12)',
      },
    },
  },
  plugins: [],
};
