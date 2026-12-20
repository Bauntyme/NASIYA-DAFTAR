/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: '#286451',
        primaryDark: '#174738',
        forest: '#204C40',
        canvasLight: '#F7F5EF',
        canvasDark: '#0A0D0C',
        surfaceLight: '#FFFFFF',
        surfaceDark: '#121614',
      },
    },
  },
  plugins: [],
};
