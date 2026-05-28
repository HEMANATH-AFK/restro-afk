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
        primary: "#0F172A", // Deep Navy
        accent: "#FF8A65",  // Soft Peach
        secondary: "#34D399", // Mint Green
        background: "#F8FAFC", // Light Gray
        "soft-gray": "#E2E8F0",
      },
      borderRadius: {
        'pebble': '2rem',
        'pebble-lg': '3rem',
      },
      boxShadow: {
        'pebble': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        'pebble-soft': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
