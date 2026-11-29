import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useState, type ReactNode, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { report } from '../../progress/report';
import type { LabSummary } from '../../progress/summary';
import type { LabId } from '../../labs/catalog';
import { copyText, followLink } from '../browserActions';
import { Panel } from '../Panel';
import { StatusMessage, type Message } from '../StatusMessage';
import { SavedTextField } from './SavedTextField';

const GMAIL_COMPOSE = 'https://mail.google.com/mail/?view=cm&fs=1';
const REPORT_PLACEHOLDER = '(made when you send)';

export type SendPanelProps = {
  /** Trimmed. Empty until the student has typed it. */
  readonly name: string;
  readonly teacher: string;
  readonly onTeacherChange: (teacher: string) => void;
  readonly summaries: Readonly<Partial<Record<LabId, LabSummary>>>;
  readonly nameInput: RefObject<HTMLInputElement | null>;
  readonly makeCode: () => Promise<string>;
  /** The code made last, shown in the report preview. */
  readonly lastCode: string;
};

const missingName: Message = {
  severity: 'error',
  body: (
    <>
      <strong>Add your name first</strong> (at the top of the page), so your teacher knows whose results these are.
    </>
  ),
};

/** Sends the report and progress code to the teacher by email. Nothing leaves the browser except through the email the student sends. */
export const SendPanel = ({ name, teacher, onTeacherChange, summaries, nameInput, makeCode, lastCode }: SendPanelProps) => {
  const [message, setMessage] = useState<Message>();
  const [isReportOpen, setReportOpen] = useState(false);

  const subject = `Physics revision progress: ${name || 'student'}`;

  /** The report with a fresh code, or undefined after asking for the name. */
  const prepare = async () => {
    if (!name) {
      setMessage(missingName);
      nameInput.current?.focus();

      return undefined;
    }

    return report(name, summaries, await makeCode());
  };

  const sendWith = (open: (text: string) => void, done: ReactNode) => async () => {
    const text = await prepare();
    if (text === undefined) return;

    open(text);
    setMessage({ severity: 'info', body: done });
  };

  const openGmail = (text: string) => {
    const query = `&to=${encodeURIComponent(teacher)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    window.open(GMAIL_COMPOSE + query, '_blank', 'noopener');
  };

  const openMailApp = (text: string) => followLink(`mailto:${encodeURIComponent(teacher)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`);

  const copyReport = async () => {
    const text = await prepare();
    if (text === undefined) return;

    const isCopied = await copyText(text);
    setMessage(
      isCopied
        ? {
            severity: 'info',
            body: (
              <>
                <strong>Report copied.</strong> Paste it into an email or a message to your teacher. Keep the code at the bottom: it is what puts you in the class table.
              </>
            ),
          }
        : { severity: 'error', body: 'Copying was blocked. Open Show the report below, select the text and copy it yourself.' },
    );
  };

  const print = () => {
    // The report must be open before the print dialog takes its picture of the page.
    flushSync(() => setReportOpen(true));
    window.print();
  };

  return (
    <Panel accent="info" title="Send my progress to my teacher" noPrint>
      <p>Your report and a progress code go in one email. Your teacher pastes the email into their class table. Nothing is sent until you press send in your email.</p>
      <SavedTextField label="Your teacher's email address" type="email" autoComplete="off" placeholder="teacher@school.nz" saved={teacher} onSave={onTeacherChange} />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          onClick={sendWith(
            openGmail,
            <>
              <strong>Gmail opened in a new tab.</strong> Check the email, then press send. If nothing opened, use <b>Copy the report</b> and paste it into an email.
            </>,
          )}
        >
          Open in Gmail
        </Button>
        <Button
          variant="outlined"
          onClick={sendWith(
            openMailApp,
            <>
              <strong>Your email app should open.</strong> If it does not, use <b>Copy the report</b> and paste it into an email.
            </>,
          )}
        >
          Open in my email app
        </Button>
        <Button variant="outlined" onClick={copyReport}>
          Copy the report
        </Button>
        <Button variant="outlined" onClick={print}>
          Print
        </Button>
      </Box>
      <StatusMessage message={message} />
      <details open={isReportOpen} onToggle={(event) => setReportOpen(event.currentTarget.open)}>
        <summary>Show the report</summary>
        <Box component="pre" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', m: 0, mt: 1, bgcolor: 'surface.inset', border: 1, borderColor: 'divider', borderRadius: 1.25, p: 1.5, fontSize: 12.5, maxHeight: 340, overflow: 'auto' }}>
          {report(name, summaries, lastCode || REPORT_PLACEHOLDER)}
        </Box>
      </details>
    </Panel>
  );
};
