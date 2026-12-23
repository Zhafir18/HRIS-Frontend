/** PageLoader — fills the screen while a page checks who is signed in. */
export default function PageLoader({ label = "Loading" }) {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50">
      <span className="grid h-11 w-11 animate-breathe place-items-center rounded-xl bg-brand-600 text-base font-semibold text-white">
        H
      </span>
      <span className="loading-bar h-1 w-28 rounded-full bg-ink-200" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
