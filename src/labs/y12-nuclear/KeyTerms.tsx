import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { SectionLink } from '../../components/content/SectionLink';
import { KEY_TERM_COUNT, filterKeyTerms } from './keyTermData';

/** The key terms with a filter box. The count line says how many terms match. */
export const KeyTerms = () => {
  const [filter, setFilter] = useState('');
  const groups = filterKeyTerms(filter);
  const matching = groups.reduce((count, group) => count + group.terms.length, 0);

  return (
    <Box>
      <TextField
        type="search"
        size="small"
        fullWidth
        placeholder="Filter the terms... (e.g. half-life)"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        slotProps={{ htmlInput: { 'aria-label': 'Filter the key terms', autoComplete: 'off' } }}
      />
      <Typography aria-live="polite" sx={{ fontSize: 13, color: 'text.secondary', my: 1 }}>
        {matching === KEY_TERM_COUNT ? `${KEY_TERM_COUNT} terms` : `${matching} of ${KEY_TERM_COUNT} terms match`}
      </Typography>
      {groups.map(({ title, terms, link }) => (
        <Box key={title} component="section" sx={{ mb: 2 }}>
          <Typography component="h3" sx={{ m: '0 0 8px', fontSize: 17, fontWeight: 700, color: 'var(--topic)' }}>
            {title}
          </Typography>
          <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {terms.map(({ term, definition }) => (
              <Paper key={term} variant="outlined" sx={{ p: '10px 12px', bgcolor: 'surface.raised' }}>
                <Typography component="h4" sx={{ fontSize: 15, fontWeight: 700 }}>
                  {term}
                </Typography>
                <Typography sx={{ fontSize: 14 }}>{definition}</Typography>
              </Paper>
            ))}
          </Box>
          <Typography sx={{ mt: 1 }}>
            <SectionLink to={link.to}>{link.label}</SectionLink>
          </Typography>
        </Box>
      ))}
    </Box>
  );
};
