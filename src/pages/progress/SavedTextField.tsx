import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { useState, type Ref } from 'react';

export type SavedTextFieldProps = Pick<TextFieldProps, 'label' | 'type' | 'placeholder' | 'autoComplete'> & {
  /** What is saved now. Shown unless the student is typing. */
  readonly saved: string;
  /** Called with the trimmed text on every keystroke. */
  readonly onSave: (text: string) => void;
  readonly inputRef?: Ref<HTMLInputElement>;
};

/** A field that saves as the student types and follows the saved value when it changes elsewhere, for example when a code is loaded. */
export const SavedTextField = ({ saved, onSave, inputRef, ...field }: SavedTextFieldProps) => {
  // What the student has typed, kept as typed so a space between two names is not trimmed away mid-word.
  const [draft, setDraft] = useState<string>();

  return (
    <TextField
      {...field}
      fullWidth
      inputRef={inputRef}
      value={draft ?? saved}
      onChange={(event) => {
        setDraft(event.target.value);
        onSave(event.target.value.trim());
      }}
      onBlur={() => setDraft(undefined)}
    />
  );
};
