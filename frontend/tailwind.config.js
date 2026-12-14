/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#16A34A',
        primaryDark: '#15803D',
        forest: '#0B2219',
        canvasLight: '#F8FAF9',
        canvasDark: '#0A0D0C',
        surfaceLight: '#FFFFFF',
        surfaceDark: '#121614',
      },
    },
  },
  plugins: [],
};
