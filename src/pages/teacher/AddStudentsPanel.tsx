import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState, type ChangeEvent } from 'react';
import { mergeRecords, readCodes, type CodesRead, type Merged, type StudentRecord } from '../../progress/classList';
import { Panel } from '../Panel';
import { StatusMessage, type Message } from '../StatusMessage';

export type AddStudentsPanelProps = {
  /** Runs the update at once against the list as it is saved now. */
  readonly onStudentsChange: (update: (current: StudentRecord[]) => StudentRecord[]) => void;
};

const noCodes: Message = {
  severity: 'error',
  body: (
    <>
      <strong>No progress codes found.</strong> Paste the whole email, or the code that starts with PR1.
    </>
  ),
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

const summaryOf = ({ added, updated, skippedOld, unreadable }: CodesRead & Pick<Merged, 'added' | 'updated'>): Message => {
  const parts = [
    added && `${added} added`,
    updated && `${updated} updated`,
    skippedOld && `${plural(skippedOld, 'older single-lab code')} skipped (ask the student to send again from My progress)`,
    unreadable && `${unreadable} could not be read (cut short?)`,
  ].filter(Boolean);

  return { severity: added || updated ? 'info' : 'error', body: <strong>{parts.join(' · ') || 'Nothing new'}.</strong> };
};

/** Reads the emails or codes the teacher pastes or uploads into the class table. Files are read only when chosen, and never leave the browser. */
export const AddStudentsPanel = ({ onStudentsChange }: AddStudentsPanelProps) => {
  const [text, setText] = useState('');
  const [message, setMessage] = useState<Message>();

  const add = async (pasted: string) => {
    const read = await readCodes(pasted);
    if (read.found === 0) return setMessage(noCodes);

    // The list can change while the codes decode, so merge into the list as it is saved now and count from that merge.
    let counts = { added: 0, updated: 0 };
    onStudentsChange((current) => {
      const merged = mergeRecords(current, read.records);
      counts = merged;

      return merged.students;
    });
    setMessage(summaryOf({ ...read, ...counts }));
    setText('');
  };

  const addFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';

    const contents = await Promise.all(files.map((file) => file.text()));
    await add(contents.join('\n'));
  };

  return (
    <Panel accent="info" title="Add students" noPrint>
      <TextField
        label="Paste emails or codes"
        multiline
        minRows={5}
        fullWidth
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste one or many student emails or progress codes here. Anything else in the text is ignored."
        sx={{ '& textarea': { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 12.5, wordBreak: 'break-all' } }}
      />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={() => add(text)}>
          Add to the class table
        </Button>
        <Button variant="outlined" component="label">
          Add from files
          <input type="file" accept=".txt,.eml,text/plain" multiple hidden onChange={addFiles} />
        </Button>
      </Box>
      <StatusMessage message={message} />
    </Panel>
  );
};
