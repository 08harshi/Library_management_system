/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bgDark: '#0f0f11',
        bgCard: '#1e1e1e',
        textWhite: '#f8fafc',
        primaryPink: '#f5acc4',
        textMuted: '#9ca3af',
      }
    },
  },
  plugins: [],
}
