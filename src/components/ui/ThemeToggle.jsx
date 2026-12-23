import useThemeStore from "../../store/ThemeStore";

const SUN =
  "M12 3v1.5m0 15V21m9-9h-1.5m-15 0H3m15.36-6.36l-1.06 1.06M6.7 17.3l-1.06 1.06m12.72 0l-1.06-1.06M6.7 6.7L5.64 5.64M16 12a4 4 0 11-8 0 4 4 0 018 0z";
const MOON = "M20.35 15.35A9 9 0 018.65 3.65 9 9 0 1020.35 15.35z";

export default function ThemeToggle({ className = "" }) {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 ${className}`}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d={isDark ? SUN : MOON} />
      </svg>
    </button>
  );
}
