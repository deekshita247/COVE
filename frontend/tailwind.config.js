/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#07111F", dark: "#06101D" },
        gold: { DEFAULT: "#C7A247", light: "#D8BC72", dark: "#A9873A" },
        ink: "#06101D",
        muted: "#44516A",
        cream: "#FAFAF8",
      },
      fontFamily: {
        serif: ['"Times New Roman"', "Times", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
