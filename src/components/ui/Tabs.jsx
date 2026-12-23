/** Tabs — switches between views of one page. tabs: [{ id, label }] */
export default function Tabs({ tabs, active, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 border-b border-ink-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            active === tab.id
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-ink-500 hover:text-ink-800"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
