/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          dark: '#064e3b',
          gold: '#d4af37',
          cream: '#fffbeb',
          paper: '#fdf6e3',
          text: '#1a1a1a',
        }
      }
    },
  },
  plugins: [],
}
