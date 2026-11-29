/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#6EA8FE',
          'blue-deep': '#3979D8',
          'blue-soft': '#EAF3FF',
          yellow: '#FFD76A',
          'yellow-soft': '#FFF5D9',
        },
        surface: {
          light: '#F7FAFF',
          'light-raised': '#FFFFFF',
          dark: '#101722',
          'dark-raised': '#172333',
        },
        ink: {
          primary: '#172337',
          secondary: '#718096',
          'primary-dark': '#E7ECF5',
          'secondary-dark': '#8C9AB3',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(23, 35, 55, 0.04), 0 8px 24px -12px rgba(55, 110, 216, 0.18)',
      },
      backgroundImage: {
        'brand-gradient':
          'radial-gradient(120% 120% at 0% 0%, #EAF3FF 0%, #F7FAFF 45%, #FFF5D9 100%)',
        'brand-gradient-dark':
          'radial-gradient(120% 120% at 0% 0%, #172333 0%, #101722 55%, #101722 100%)',
      },
    },
  },
  plugins: [],
};
