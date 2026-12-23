import RetryButton from "../ui/RetryButton";

export default function ProfileError({ error, onRetry }) {
  return (
    <p role="alert" className="text-sm text-ink-600">
      Could not load the profile: {error} <RetryButton onClick={onRetry} />
    </p>
  );
}
