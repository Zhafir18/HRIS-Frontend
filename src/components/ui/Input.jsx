import DateInput from "./DateInput";
import { fieldClass } from "./fieldClass";
import TimeInput from "./TimeInput";

const PICKERS = { date: DateInput, time: TimeInput };

// Scrolling over a focused number field would change its value.
const dropFocus = (e) => e.currentTarget.blur();

/** Dates are YYYY-MM-DD and times HH:MM, as with the native inputs. */
export default function Input({ type = "text", className = "", ...props }) {
  const Picker = PICKERS[type];
  if (Picker) return <Picker className={className} {...props} />;

  return (
    <input
      type={type}
      onWheel={type === "number" ? dropFocus : undefined}
      className={`${fieldClass} ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select className={`${fieldClass} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className = "", ...props }) {
  return <textarea className={`${fieldClass} ${className}`} {...props} />;
}
