import { formatInstant } from "../attendance/workHours";
import Badge from "../ui/Badge";
import Skeleton from "../ui/Skeleton";

/**
 * Announcements below each other. The body is plain text with its line breaks.
 * isShort cuts long bodies, renderAction(announcement) adds a control.
 */
export default function AnnouncementList({ list, emptyText, isShort = false, renderAction }) {
  const { items, error, isLoading, reload } = list;

  if (isLoading) {
    return (
      <div role="status" className="space-y-3 p-5">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-ink-500">
        {error ? (
          <>
            Could not load the announcements: {error}{" "}
            <button type="button" onClick={reload} className="font-medium text-brand-600 hover:underline">
              Try again
            </button>
          </>
        ) : (
          emptyText
        )}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-ink-100">
      {items.map((item) => (
        <li key={item.id} className="px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-sm font-semibold text-ink-900 [overflow-wrap:anywhere]">{item.title}</h3>
            {renderAction?.(item)}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
            <Badge>{item.department?.name ?? "Everyone"}</Badge>
            <span className="[overflow-wrap:anywhere]">
              {formatInstant(item.created_at)}
              {item.author && `, by ${item.author.username}`}
            </span>
          </p>
          <p
            className={`mt-2 whitespace-pre-line text-sm text-ink-700 [overflow-wrap:anywhere] ${
              isShort ? "line-clamp-4" : ""
            }`}
          >
            {item.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
