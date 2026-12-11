/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#16A34A',
        primaryDark: '#15803D',
        surfaceLight: '#FFFFFF',
        surfaceDark: '#1E293B',
      },
    },
  },
  plugins: [],
};
