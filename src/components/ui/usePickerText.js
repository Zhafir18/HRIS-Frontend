import { useState } from "react";

/**
 * Text of a date or time field. While someone types, the text can be unfinished or
 * wrong; the value is then "", as with a native input. `problem` says what is wrong.
 */
export default function usePickerText({ kind, value, onChange, min, max }) {
  const [draft, setDraft] = useState(null); // typed text and the value it gave
  const [isTyping, setIsTyping] = useState(false);

  // The value was changed from outside, so what was typed no longer counts.
  if (draft && draft.value !== value) setDraft(null);

  const emit = (next) => {
    if (next !== value) onChange({ target: { value: next } });
  };

  const type = (text) => {
    const next = kind.parse(text);
    setIsTyping(true);
    setDraft({ text, value: next });
    emit(next);
  };

  const finish = () => {
    setIsTyping(false);
    if (!draft) return;
    const next = kind.parse(draft.text, true);
    if (!next && draft.text.trim()) return;
    setDraft(null);
    emit(next);
  };

  const choose = (next) => {
    setIsTyping(false);
    setDraft(null);
    emit(next);
  };

  let problem = "";
  if (draft?.text.trim() && !draft.value) problem = kind.explain(draft.text);
  else if (value && min && value < min) problem = `Must be ${kind.format(min)} or later.`;
  else if (value && max && value > max) problem = `Must be ${kind.format(max)} or earlier.`;

  return { text: draft ? draft.text : kind.format(value), problem, isTyping, type, finish, choose };
}
