import { useEffect, useEffectEvent, useState } from "react";
import SearchInput from "../ui/SearchInput";

const PAUSE_MS = 300;

/** Search box that passes its text on after a short pause in typing. */
export default function FilterSearch({ value, onChange, ...props }) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [seen, setSeen] = useState(value);

  // The value was changed by something else, such as the back button.
  if (value !== seen) {
    setSeen(value);
    if (value !== sent) {
      setSent(value);
      setText(value);
    }
  }

  const send = (next) => {
    setSent(next);
    onChange(next);
  };
  const sendTyped = useEffectEvent(() => send(text.trim()));

  useEffect(() => {
    if (text.trim() === sent) return;
    const timer = setTimeout(sendTyped, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text, sent]);

  return (
    <SearchInput
      value={text}
      onChange={(e) => setText(e.target.value)}
      onClear={() => {
        setText("");
        send("");
      }}
      {...props}
    />
  );
}
