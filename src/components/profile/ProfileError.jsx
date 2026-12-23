export default function ProfileError({ error, onRetry }) {
  return (
    <p role="alert" className="text-sm text-ink-600">
      Could not load the profile: {error}{" "}
      <button type="button" onClick={onRetry} className="font-medium text-brand-600 hover:underline">
        Try again
      </button>
    </p>
  );
}
