import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e9f6ee',
          100: '#c9e9d5',
          200: '#a0d8b6',
          300: '#6fc394',
          400: '#3fa872',
          500: '#1B7A43',
          600: '#166937',
          700: '#12572d',
          800: '#0e4523',
          900: '#0a3319',
          DEFAULT: '#1B7A43',
        },
        surface: '#F6F7F8',
        status: {
          free: '#9CA3AF',
          occupied: '#1B7A43',
          bill: '#D97706',
        },
      },
      maxWidth: {
        app: '480px',
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
} satisfies Config;
