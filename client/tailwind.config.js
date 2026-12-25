/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#EEF0FF', 100: '#E0E3FF', 500: '#6366F1', 600: '#4F46E5', 700: '#4338CA' },
        ink: '#1E2235',
        muted: '#6B7085',
        line: '#E6E8F0',
        canvas: '#F7F8FC',
      },
    },
  },
  plugins: [],
};
