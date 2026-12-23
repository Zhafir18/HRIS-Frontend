/** Skeleton — a placeholder in the shape of content that is still loading. */
export default function Skeleton({ className = "" }) {
  return <span aria-hidden="true" className={`skeleton block rounded-md ${className}`} />;
}
