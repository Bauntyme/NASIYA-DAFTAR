/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#2563EB',
        primaryDark: '#1D4ED8',
        surfaceLight: '#FFFFFF',
        surfaceDark: '#1E293B',
      },
    },
  },
  plugins: [],
};
