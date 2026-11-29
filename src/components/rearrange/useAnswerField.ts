import { useLayoutEffect, useRef, useState } from 'react';

/** The typed text, and where the cursor goes after a keypad press (undefined while the student types). */
type Field = { readonly text: string; readonly cursor?: number };

/** The typed answer as React state, with keypad edits that act at the cursor and keep the focus in the input. */
export const useAnswerField = () => {
  const [field, setField] = useState<Field>({ text: '' });
  const inputRef = useRef<HTMLInputElement>(null);

  // The new value reaches the input after render and moves its cursor to the end, so the cursor is set once that has happened.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || field.cursor === undefined) return;

    input.focus({ preventScroll: true });
    input.setSelectionRange(field.cursor, field.cursor);
  }, [field]);

  const replaceSelection = (insertion: string, deleteBefore = 0) => {
    const input = inputRef.current;
    const selectionEnd = input?.selectionEnd ?? field.text.length;
    const selectionStart = input?.selectionStart ?? selectionEnd;
    const isCaret = selectionStart === selectionEnd;
    const keepUntil = isCaret ? Math.max(0, selectionStart - deleteBefore) : selectionStart;

    setField({ text: field.text.slice(0, keepUntil) + insertion + field.text.slice(selectionEnd), cursor: keepUntil + insertion.length });
  };

  return {
    text: field.text,
    inputRef,
    type: (text: string) => setField({ text }),
    insert: (insertion: string) => replaceSelection(insertion),
    backspace: () => replaceSelection('', 1),
    clear: () => setField({ text: '', cursor: 0 }),
  };
};
