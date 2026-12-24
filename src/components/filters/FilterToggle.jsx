import { filterClass } from "./filterClass";
import { ON } from "./filterFields";

/** Filter that is on or off. */
export default function FilterToggle({ value, onChange, children }) {
  const isOn = value === ON;
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => onChange(isOn ? "" : ON)}
      className={`w-full text-left sm:w-auto ${filterClass(isOn)}`}
    >
      {children}
    </button>
  );
}
