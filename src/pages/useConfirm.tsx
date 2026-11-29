import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useState, type ReactNode } from 'react';

type Question = {
  readonly message: string;
  readonly confirmLabel: string;
  readonly answer: (isConfirmed: boolean) => void;
};

/**
 * Asks the student to confirm before something is replaced or removed.
 * Render dialog once, then `await confirm(...)`: it is true only for the confirm button, so closing or cancelling changes nothing.
 */
export const useConfirm = (): { confirm: (message: string, confirmLabel: string) => Promise<boolean>; dialog: ReactNode } => {
  const [question, setQuestion] = useState<Question>();

  const confirm = (message: string, confirmLabel: string) =>
    new Promise<boolean>((resolve) => {
      setQuestion({ message, confirmLabel, answer: resolve });
    });

  const close = (isConfirmed: boolean) => {
    question?.answer(isConfirmed);
    setQuestion(undefined);
  };

  const dialog = (
    <Dialog open={question !== undefined} onClose={() => close(false)} aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <DialogTitle id="confirm-title">Are you sure?</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirm-message">{question?.message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => close(false)}>Cancel</Button>
        <Button variant="contained" onClick={() => close(true)}>
          {question?.confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { confirm, dialog };
};
