import plugin from "tailwindcss/plugin";
import { accentBackgrounds, accentBorders, accentTexts, surfaces } from "./theme.palette.js";

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

// { ink: { 50: [light, dark] } } -> { ink: { 50: "rgb(var(--color-ink-50) / <alpha-value>)" } }
const toVars = (prefix, tree) =>
  Object.fromEntries(
    Object.entries(tree).map(([key, value]) => [
      key,
      Array.isArray(value)
        ? `rgb(var(--${prefix}-${key}) / <alpha-value>)`
        : toVars(`${prefix}-${key}`, value),
    ]),
  );

const flatten = (prefix, tree, mode) =>
  Object.entries(tree).reduce(
    (vars, [key, value]) =>
      Array.isArray(value)
        ? { ...vars, [`--${prefix}-${key}`]: channels(value[mode]) }
        : { ...vars, ...flatten(`${prefix}-${key}`, value, mode) },
    {},
  );

const cssVars = (mode) => ({
  ...flatten("color", surfaces, mode),
  ...flatten("bg", accentBackgrounds, mode),
  ...flatten("text", accentTexts, mode),
  ...flatten("border", accentBorders, mode),
});

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Single accent hue for the whole app (avoids indigo/blue/gray mix).
        brand: {
          50: "#f1f5fc",
          100: "#e2eaf8",
          200: "#c6d5f1",
          300: "#9db8e6",
          400: "#6d93d7",
          500: "#4a74c6",
          600: "#375ba8",
          700: "#2e4a88",
          800: "#2a3f6f",
          900: "#26375d",
        },
        // Warm neutral surfaces and text; these flip in dark mode.
        ...toVars("color", surfaces),
        // Dims what is behind a dialog or on top of a photo, in both modes.
        scrim: "#1c1c1a",
      },
      backgroundColor: toVars("bg", accentBackgrounds),
      textColor: toVars("text", accentTexts),
      borderColor: toVars("border", accentBorders),
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28, 28, 26, 0.04), 0 1px 3px rgba(28, 28, 26, 0.06)",
        pop: "0 12px 32px -12px rgba(28, 28, 26, 0.18)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.98) translateY(4px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shake: {
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
        sunrise: {
          from: { transform: "translateY(45vh)" },
          to: { transform: "translateY(0)" },
        },
        "build-up": {
          from: { transform: "translateY(180px)" },
          to: { transform: "translateY(0)" },
        },
        "fade-low": {
          "0%, 100%": { opacity: "0.9" },
          "50%": { opacity: "0.25" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.92)" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 160ms ease-out",
        "scale-in": "scale-in 160ms ease-out",
        "slide-in-right": "slide-in-right 220ms cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-down": "slide-down 140ms ease-out",
        // "backwards" only: a lasting transform would trap fixed dialogs inside.
        rise: "rise 480ms cubic-bezier(0.16, 1, 0.3, 1) backwards",
        "page-in": "rise 280ms cubic-bezier(0.16, 1, 0.3, 1)",
        shake: "shake 360ms ease-in-out",
        sunrise: "sunrise 1800ms cubic-bezier(0.16, 1, 0.3, 1) backwards",
        "build-up": "build-up 900ms cubic-bezier(0.16, 1, 0.3, 1) backwards",
        "windows-on": "fade-in 700ms ease-out 1100ms backwards",
        window: "fade-low 7s ease-in-out infinite",
        twinkle: "fade-low 4s ease-in-out infinite",
        tick: "fade-low 2s ease-in-out infinite",
        breathe: "breathe 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        // ".light" keeps a panel that is always dark on the original colors.
        ":root, .light": cssVars(0),
        ".dark": { "color-scheme": "dark", ...cssVars(1) },
        // Paper is white: light text would be unreadable on it.
        "@media print": { ".dark": { "color-scheme": "light", ...cssVars(0) } },
      });
    }),
  ],
};
