/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glass: '0 20px 80px rgba(2, 8, 23, 0.45)',
      },
      colors: {
        ink: {
          950: '#030712',
        },
      },
    },
  },
  plugins: [],
}
