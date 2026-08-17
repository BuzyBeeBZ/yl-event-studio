/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B133C',
        paper: '#F7F6FB',
        mist: '#E9E5FA',
        lavender: '#C9C2F3',
      },
    },
  },
  plugins: [],
}
