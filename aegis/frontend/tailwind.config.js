/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0E1015",
          900: "#12141A",
          800: "#1A1D25",
          700: "#232733",
        },
        line: "#2E3340",
        bone: "#EDEAE0",
        slate: {
          DEFAULT: "#8E92A3",
          dim: "#5F6373",
        },
        brass: {
          DEFAULT: "#B4894F",
          bright: "#D1A768",
          dim: "#7A6440",
        },
        rust: {
          DEFAULT: "#B5544A",
          bright: "#CC6A5F",
        },
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        widest2: "0.14em",
      },
    },
  },
  plugins: [],
};
