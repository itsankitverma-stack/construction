/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        blueprint: "#0E2A47",
        blueprintLine: "#4A6FA0",
        steel: "#8A94A6",
        rebar: "#E8622C",
        concrete: "#F5F1E8",
        border: "#D8D2C4",
        success: "#5B9279",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
