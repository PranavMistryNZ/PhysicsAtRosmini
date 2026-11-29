import Alert from '@mui/material/Alert';
import type { ReactNode } from 'react';

export type Message = { readonly severity: 'info' | 'error'; readonly body: ReactNode };

/** The result of the last action, read out politely by screen readers. The region stays mounted so a screen reader sees the message arrive. */
export const StatusMessage = ({ message }: { readonly message: Message | undefined }) => (
  <div role="status">
    {message && (
      // The region above announces it, so the Alert must not be a live region too.
      <Alert severity={message.severity} role="none" variant="outlined" sx={{ fontSize: 14 }}>
        {message.body}
      </Alert>
    )}
  </div>
);
