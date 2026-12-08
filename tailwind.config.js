/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#2A3301',
        charcoal: '#262321',
        paper: '#FFF8F1',
        mist: '#EEE8DE',
        accent: '#D9D5C6',
      },
    },
  },
  plugins: [],
}
