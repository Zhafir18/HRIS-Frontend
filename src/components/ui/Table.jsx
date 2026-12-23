import Skeleton from "./Skeleton";

/**
 * Table — thin wrappers that keep every list page visually identical.
 */
export function TableWrapper({ children, className = "" }) {
  return (
    <div className={`surface overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">{children}</table>
      </div>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead className="border-b border-ink-200 bg-ink-50/60">
      <tr>{children}</tr>
    </thead>
  );
}

export function TH({ children, className = "" }) {
  return <th className={`th ${className}`}>{children}</th>;
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-ink-100">{children}</tbody>;
}

export function TR({ children, className = "" }) {
  return <tr className={`transition-colors hover:bg-ink-50/70 ${className}`}>{children}</tr>;
}

export function TD({ children, className = "" }) {
  return <td className={`td ${className}`}>{children}</td>;
}

const SKELETON_WIDTHS = ["w-3/4", "w-1/2", "w-2/3"];

function LoadingRows({ colSpan }) {
  return Array.from({ length: 5 }, (_, row) => (
    <tr key={row}>
      {Array.from({ length: colSpan }, (_, column) => (
        <td key={column} className="td">
          {row === 0 && column === 0 && <span role="status" className="sr-only">Loading</span>}
          <Skeleton className={`my-1.5 h-3.5 min-w-[2.5rem] ${SKELETON_WIDTHS[(row + column) % 3]}`} />
        </td>
      ))}
    </tr>
  ));
}

/** Shown when a table has no rows: placeholders while loading, a message after. */
export function EmptyRow({ colSpan, loading = false, children }) {
  if (loading) return <LoadingRows colSpan={colSpan} />;
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-12 text-center text-sm text-ink-400">
        {children}
      </td>
    </tr>
  );
}
