import Alert from '@mui/material/Alert';
import type { ReactNode } from 'react';

export type Message = { readonly severity: 'info' | 'error'; readonly body: ReactNode };

/** The result of the last action, read out politely by screen readers. Shows nothing until there is one. */
export const StatusMessage = ({ message }: { readonly message: Message | undefined }) =>
  message && (
    <Alert severity={message.severity} role="status" variant="outlined" sx={{ fontSize: 14 }}>
      {message.body}
    </Alert>
  );
