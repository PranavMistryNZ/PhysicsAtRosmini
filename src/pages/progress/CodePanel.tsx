import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState, type ChangeEvent } from 'react';
import { labs } from '../../labs/catalog';
import { decode, findCodes, load, type ProgressData } from '../../progress/codes';
import { StorageError } from '../../progress/storage';
import { copyText, downloadText } from '../browserActions';
import { Panel } from '../Panel';
import { StatusMessage, type Message } from '../StatusMessage';

const CODE_FILENAME = 'physics-progress.txt';

export type CodePanelProps = {
  readonly makeCode: () => Promise<string>;
  readonly confirm: (message: string, confirmLabel: string) => Promise<boolean>;
};

const notACode: Message = {
  severity: 'error',
  body: (
    <>
      <strong>That is not a progress code.</strong> Copy the whole code, starting with PR1. (or the letters from an older lab code).
    </>
  ),
};

const unreadable: Message = {
  severity: 'error',
  body: (
    <>
      <strong>That code could not be read.</strong> It may be cut short: copy all of it.
    </>
  ),
};

const notSaved: Message = {
  severity: 'error',
  body: (
    <>
      <strong>That code could not be loaded.</strong> This browser would not save it, so your progress on this device has not changed.
    </>
  ),
};

const loaded = (data: ProgressData): Message => ({
  severity: 'info',
  body: (
    <>
      <strong>Progress loaded{data.d && ` (saved ${data.d})`}.</strong>
      {data.old && ' This was an older single-lab code: open that lab once to refresh its summary here.'}
    </>
  ),
});

/** Moves progress between devices as one code, in a file or in the text box. */
export const CodePanel = ({ makeCode, confirm }: CodePanelProps) => {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<Message>();

  const makeAndShow = async () => {
    const made = await makeCode();
    setCode(made);

    const isCopied = await copyText(made);
    setMessage({
      severity: 'info',
      body: isCopied ? (
        <>
          <strong>Code ready and copied.</strong> Paste it somewhere you can reach from your other device (an email to yourself, or a Google Doc), or download it as a file.
        </>
      ) : (
        <>
          <strong>Code ready.</strong> Copying was blocked: select the code in the box and copy it yourself, or download it as a file.
        </>
      ),
    });
  };

  const download = async () => {
    downloadText(await makeCode(), CODE_FILENAME, 'text/plain');
    setMessage({ severity: 'info', body: `Saved as ${CODE_FILENAME} in your downloads.` });
  };

  const loadText = async (text: string) => {
    const [found] = findCodes(text);
    if (!found) return setMessage(notACode);

    let data: ProgressData;
    try {
      data = await decode(found);
    } catch {
      return setMessage(unreadable);
    }

    const oldTitle = labs.find((lab) => lab.id === data.old)?.title;
    const what = oldTitle ? `your progress for ${oldTitle}` : 'your progress on this device for every topic';
    if (!(await confirm(`Loading this code replaces ${what}. Continue?`, 'Load'))) return;

    try {
      load(data);
    } catch (error) {
      if (!(error instanceof StorageError)) throw error;

      return setMessage(notSaved);
    }

    setMessage(loaded(data));
  };

  const loadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) await loadText(await file.text());
  };

  return (
    <Panel accent="secondary" title="Move my progress to another device" noPrint>
      <p>One code holds your progress for the whole website. Save it here, then load it on your other device (on this page). There are no accounts and nothing is stored on a server.</p>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={makeAndShow}>
          Save: make my code
        </Button>
        <Button variant="outlined" onClick={download}>
          Download as a file
        </Button>
      </Box>
      <TextField
        label="Progress code"
        multiline
        minRows={4}
        fullWidth
        value={code}
        onChange={(event) => setCode(event.target.value)}
        placeholder="Your progress code appears here. To load, paste a code here (older codes from a single lab work too)."
        sx={{ '& textarea': { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 12.5, wordBreak: 'break-all' } }}
      />
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={() => loadText(code)}>
          Load the code
        </Button>
        <Button variant="outlined" component="label">
          Load a file
          <input type="file" accept=".txt,text/plain" hidden onChange={loadFile} />
        </Button>
      </Box>
      <StatusMessage message={message} />
    </Panel>
  );
};
