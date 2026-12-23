import { Link } from "react-router-dom";
import ThemeToggle from "../ui/ThemeToggle";

/**
 * AuthShell — two-column layout shared by login/register/reset screens.
 * Left column: brand panel (desktop only). Right column: the form card.
 */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-ink-50 lg:grid lg:grid-cols-2">
      <aside className="light relative hidden overflow-hidden bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-surface text-sm font-semibold text-ink-900">
            H
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            HRIS Portal
          </span>
        </div>

        <div className="relative max-w-sm">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Everything your team needs, in one place.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-300">
            Attendance, leave requests, and payroll — handled in a few clicks,
            with records you can actually trust.
          </p>
        </div>

        <p className="relative text-xs text-ink-400">
          © {new Date().getFullYear()} HRIS Portal
        </p>
      </aside>

      <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-sm font-semibold text-white">
              H
            </span>
            <span className="text-sm font-semibold tracking-tight text-ink-900">
              HRIS Portal
            </span>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}

          <div className="mt-8">{children}</div>

          {footer && <div className="mt-6 text-sm text-ink-500">{footer}</div>}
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
      className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
    >
      <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
