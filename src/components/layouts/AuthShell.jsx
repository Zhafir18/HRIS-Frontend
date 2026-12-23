import { useLayoutEffect } from "react";
import useThemeStore from "../../store/ThemeStore";
import ThemeToggle from "../ui/ThemeToggle";
import DayScene from "./DayScene";

/**
 * AuthShell — layout shared by the login, register and reset screens.
 * The scene follows the time of day: beside the form on desktop, above it on phones.
 * From sunset to dawn it moves to the right and the page is dark.
 */
export default function AuthShell({ title, subtitle, children, footer }) {
  const showSignInTheme = useThemeStore((state) => state.showSignInTheme);
  const showAppTheme = useThemeStore((state) => state.showAppTheme);

  // Before paint, so neither this page nor the next one flashes the wrong theme.
  useLayoutEffect(() => {
    showSignInTheme();
    const timer = setInterval(showSignInTheme, 1000);
    return () => {
      clearInterval(timer);
      showAppTheme();
    };
  }, [showSignInTheme, showAppTheme]);

  return (
    <div className="min-h-screen bg-ink-50 lg:grid lg:grid-cols-2">
      <DayScene />

      <main className="relative flex justify-center px-4 py-10 sm:px-8 lg:min-h-screen lg:items-center">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-sm">
          <h1 className="animate-rise text-2xl font-semibold tracking-tight text-ink-900">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 animate-rise text-sm text-ink-500 [animation-delay:60ms]">{subtitle}</p>
          )}

          <div className="mt-8 animate-rise [animation-delay:120ms]">{children}</div>

          {footer && (
            <div className="mt-6 animate-rise text-sm text-ink-500 [animation-delay:180ms]">{footer}</div>
          )}
        </div>
      </main>
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="flex animate-shake items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
    >
      <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
