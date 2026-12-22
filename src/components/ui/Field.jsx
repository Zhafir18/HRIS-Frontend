import { useState } from "react";
import Input, { Select, Textarea } from "./Input";

export function Field({ label, hint, htmlFor, children, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-ink-700">
          {label}
        </label>
      )}
      {children}
      {hint && <p className="text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function TextField({ label, hint, id, ...props }) {
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Input id={id} {...props} />
    </Field>
  );
}

export function SelectField({ label, hint, id, children, ...props }) {
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Select id={id} {...props}>
        {children}
      </Select>
    </Field>
  );
}

export function TextareaField({ label, hint, id, ...props }) {
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Textarea id={id} {...props} />
    </Field>
  );
}

/**
 * PasswordField — password input with a show/hide toggle, so admins can verify
 * what they typed (same affordance as the login and register screens).
 */
export function PasswordField({ label, hint, id, value, onChange, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="relative">
        <Input
          id={id}
          name={props.name ?? id}
          type={visible ? "text" : "password"}
          className="pr-11"
          value={value}
          onChange={onChange}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-2 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
        >
          {visible ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88L3 3m18 18l-6.12-6.12" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
        </button>
      </div>
    </Field>
  );
}

export default Field;
