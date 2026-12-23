/** "Try again" behind an error message. */
export default function RetryButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="font-medium text-brand-600 hover:underline">
      Try again
    </button>
  );
}
