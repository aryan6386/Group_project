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
          dark: "#0f172a",
          card: "#1e293b",
          blue: "#38bdf8",
          accents: "#0ea5e9",
        }
      }
    },
  },
  plugins: [],
}
