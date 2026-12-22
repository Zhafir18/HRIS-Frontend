export default function Card({ children, className = "", as: Tag = "div" }) {
  return <Tag className={`surface p-6 ${className}`}>{children}</Tag>;
}

export function CardHeader({ title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink-200 px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-ink-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
