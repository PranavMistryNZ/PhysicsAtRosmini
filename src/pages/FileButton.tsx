import Button from '@mui/material/Button';
import { useRef, type ChangeEvent } from 'react';

export type FileButtonProps = {
  readonly label: string;
  readonly accept: string;
  readonly multiple?: boolean;
  readonly onFiles: (files: File[]) => void;
};

/** A real button that opens the file picker, so Tab, Enter and Space work. The input behind it is not a tab stop. */
export const FileButton = ({ label, accept, multiple, onFiles }: FileButtonProps) => {
  const input = useRef<HTMLInputElement>(null);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Cleared so picking the same file again still fires a change.
    event.target.value = '';
    if (files.length) onFiles(files);
  };

  return (
    <>
      <Button variant="outlined" onClick={() => input.current?.click()}>
        {label}
      </Button>
      <input ref={input} type="file" accept={accept} multiple={multiple} hidden aria-label={label} tabIndex={-1} onChange={pick} />
    </>
  );
};
