import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Disclosure } from '../../components/content/Disclosure';
import { PARTS } from './rutherfordParts';

/** Each part: write its purpose, then open the model answer. Nothing is saved. */
export const ApparatusSelfCheck = () => (
  <div>
    {PARTS.map(({ id, name, purpose, without }) => (
      <div key={id} style={{ marginBottom: 16 }}>
        <Typography component="h3" sx={{ fontSize: 16, fontWeight: 700 }}>
          {name}
        </Typography>
        <TextField label={`Why is the ${name.toLowerCase()} needed?`} multiline minRows={2} fullWidth size="small" sx={{ my: 1 }} />
        <Disclosure title="Show the model answer">
          <Typography>
            {purpose} <strong>Without it: </strong>
            {without}
          </Typography>
        </Disclosure>
      </div>
    ))}
  </div>
);
