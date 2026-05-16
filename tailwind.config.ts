import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sol: {
          DEFAULT: "#FF8C42",
          50: "#FFF1E5",
          100: "#FFE0C2",
          200: "#FFC089",
          300: "#FFA45E",
          400: "#FF8C42",
          500: "#F2701F",
          600: "#D45A12",
          700: "#A0420A",
        },
        baoba: {
          DEFAULT: "#4A9B5E",
          50: "#EDF8EF",
          100: "#D2EED9",
          200: "#A6DEB4",
          300: "#76C88E",
          400: "#4A9B5E",
          500: "#357F48",
          600: "#266237",
          700: "#1A4527",
        },
        milho: {
          DEFAULT: "#FFD93D",
          50: "#FFFAE0",
          100: "#FFF1A8",
          200: "#FFE470",
          300: "#FFD93D",
          400: "#F0BD12",
        },
        rio: {
          DEFAULT: "#3D9DC9",
          50: "#E6F4FA",
          100: "#C4E5F2",
          200: "#86CAE4",
          300: "#3D9DC9",
          400: "#2A7FA7",
        },
        creme: {
          DEFAULT: "#FFF8EC",
          dark: "#FBEFD5",
          deep: "#F4DFAF",
        },
        terra: {
          DEFAULT: "#4A3525",
          soft: "#6B5240",
          dim: "#9C8270",
        },
        coral: "#E8654E",
        ceu: "#FCE7C9",
      },
      fontFamily: {
        display: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        body: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-hero": "clamp(2.5rem, 6vw, 5rem)",
        "fluid-h1": "clamp(2rem, 4.5vw, 3.5rem)",
        "fluid-h2": "clamp(1.5rem, 3vw, 2.25rem)",
      },
      borderRadius: {
        chubby: "1.5rem",
        chunky: "2rem",
        boulder: "2.5rem",
      },
      boxShadow: {
        chunk: "0 6px 0 0 rgba(74, 53, 37, 0.18)",
        "chunk-sol": "0 8px 0 0 #D45A12",
        "chunk-baoba": "0 8px 0 0 #266237",
        "chunk-rio": "0 8px 0 0 #2A7FA7",
        "chunk-milho": "0 8px 0 0 #F0BD12",
        "chunk-coral": "0 8px 0 0 #B43E2A",
        "soft-glow": "0 18px 60px -20px rgba(255, 140, 66, 0.35)",
        "press": "0 2px 0 0 rgba(74, 53, 37, 0.18)",
      },
      animation: {
        "bob": "bob 3.6s ease-in-out infinite",
        "float-slow": "bob 5s ease-in-out infinite",
        "sway": "sway 4.2s ease-in-out infinite",
        "spin-slow": "spin 14s linear infinite",
        "twinkle": "twinkle 2.4s ease-in-out infinite",
        "wiggle": "wiggle 0.6s ease-in-out",
        "pop-in": "popIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "draw": "draw 1.2s ease-out forwards",
      },
      keyframes: {
        bob: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.4", transform: "scale(0.9)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-6deg)" },
          "75%": { transform: "rotate(6deg)" },
        },
        popIn: {
          "0%": { transform: "scale(0.4) rotate(-12deg)", opacity: "0" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        draw: {
          "0%": { strokeDashoffset: "400" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      backgroundImage: {
        "paper-grain":
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.29 0 0 0 0 0.21 0 0 0 0 0.14 0 0 0 0.18 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
        "sun-rays":
          "radial-gradient(circle at 50% 50%, rgba(255, 217, 61, 0.45) 0%, rgba(255, 217, 61, 0) 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
