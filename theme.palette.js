// Colors that differ between light and dark mode, as [light, dark].
// tailwind.config.js turns them into CSS variables, so components keep using
// the normal classes (bg-surface, text-ink-500, ...) without "dark:" variants.
// Everything not listed here looks the same in both modes.

export const surfaces = {
  surface: ["#ffffff", "#1f1f1d"],
  ink: {
    50: ["#f8f8f7", "#161615"],
    100: ["#f1f1ef", "#2a2a27"],
    200: ["#e5e5e1", "#363633"],
    300: ["#d2d2cc", "#4a4a46"],
    400: ["#9c9c94", "#8e8e86"],
    500: ["#74746c", "#a3a39b"],
    600: ["#565651", "#bcbcb5"],
    700: ["#43433f", "#d3d3cd"],
    800: ["#2f2f2c", "#e4e4df"],
    900: ["#1c1c1a", "#f4f4f1"],
  },
};

// Accent shades depend on their job: a tint behind text turns dark while the
// text on it turns light. Solid button colors stay as they are.
export const accentBackgrounds = {
  brand: { 50: ["#f1f5fc", "#222c42"], 100: ["#e2eaf8", "#2b3958"] },
  emerald: { 50: ["#ecfdf5", "#143228"], 100: ["#d1fae5", "#1a4234"] },
  amber: { 50: ["#fffbeb", "#3a2c12"] },
  rose: { 50: ["#fff1f2", "#3e1c24"] },
};

export const accentTexts = {
  brand: { 600: ["#375ba8", "#8fb0ea"], 700: ["#2e4a88", "#adc6f2"] },
  emerald: { 600: ["#059669", "#34d399"], 700: ["#047857", "#6ee7b7"] },
  amber: { 600: ["#d97706", "#fbbf24"], 700: ["#b45309", "#fcd34d"] },
  rose: { 600: ["#e11d48", "#fb7185"], 700: ["#be123c", "#fda4af"] },
};

export const accentBorders = {
  brand: { 300: ["#9db8e6", "#3e568a"] },
  amber: { 200: ["#fde68a", "#5e461a"] },
  rose: { 200: ["#fecdd3", "#602a36"], 300: ["#fda4af", "#823848"] },
};
