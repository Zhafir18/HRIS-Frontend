/** @type {import('tailwindcss').Config} */
export default {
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
        // Warm neutral surface palette replacing slate/gray mixes.
        ink: {
          50: "#f8f8f7",
          100: "#f1f1ef",
          200: "#e5e5e1",
          300: "#d2d2cc",
          400: "#9c9c94",
          500: "#74746c",
          600: "#565651",
          700: "#43433f",
          800: "#2f2f2c",
          900: "#1c1c1a",
        },
      },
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
      },
    },
  },
  plugins: [],
};
