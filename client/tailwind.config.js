/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(34, 197, 94, 0.16)",
        soft: "0 16px 60px rgba(15, 23, 42, 0.12)"
      }
    }
  },
  plugins: []
};
