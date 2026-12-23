import Skeleton from "../ui/Skeleton";

const CARDS_PER_COLUMN = [3, 2, 1, 2];

export default function BoardSkeleton() {
  return (
    <div role="status" className="flex items-start gap-4 overflow-hidden pb-4">
      <span className="sr-only">Loading</span>
      {CARDS_PER_COLUMN.map((count, column) => (
        <div key={column} className="min-w-[240px] flex-1 rounded-xl border border-ink-200 bg-ink-100 p-3">
          <Skeleton className="mb-4 ml-1 mt-1 h-3.5 w-20 !bg-ink-200" />
          <div className="min-h-[120px] space-y-2">
            {Array.from({ length: count }, (_, i) => (
              <div key={i} className="space-y-3 rounded-lg border border-ink-200 bg-surface p-3">
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
