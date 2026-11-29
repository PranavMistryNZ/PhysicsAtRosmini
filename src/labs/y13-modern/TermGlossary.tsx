import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { CardGrid } from '../../components/content/CardGrid';
import { MathText } from '../../components/content/MathText';
import { SectionLink } from '../../components/content/SectionLink';
import { plainText } from '../../progress/plainText';
import { termGroups, type Term } from './terms';

const TERM_COUNT = termGroups.reduce((count, group) => count + group.terms.length, 0);

/** What the filter searches: the name and meaning as readable text. */
const searchableText = ({ name, meaning }: Term) => plainText(`${name} ${meaning}`).toLowerCase();

export const termMatches = (term: Term, query: string) => !query || searchableText(term).includes(query.trim().toLowerCase());

export const TermGlossary = () => {
  const [query, setQuery] = useState('');
  const groups = termGroups.map((group) => ({ ...group, terms: group.terms.filter((term) => termMatches(term, query)) })).filter((group) => group.terms.length > 0);
  const shown = groups.reduce((count, group) => count + group.terms.length, 0);
  const status = query.trim() ? (shown ? `${shown} of ${TERM_COUNT} terms match.` : 'No terms match. Try a shorter word.') : '';

  return (
    <>
      <TextField
        type="search"
        size="small"
        fullWidth
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter terms, e.g. photon, ground state, mass defect…"
        slotProps={{ htmlInput: { 'aria-label': 'Filter key terms', autoComplete: 'off' } }}
        sx={{ my: 1.5 }}
      />
      <Typography aria-live="polite" sx={{ fontSize: 13, color: 'text.secondary', minHeight: '1.5em' }}>
        {status}
      </Typography>

      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <Typography component="h3" sx={{ m: '16px 0 12px', color: 'var(--topic)', fontSize: 17, fontWeight: 700 }}>
            {group.title}
          </Typography>
          <CardGrid columns={2}>
            {group.terms.map((term) => (
              <Paper key={term.name} variant="outlined" sx={{ p: '13px 14px', bgcolor: 'surface.raised', borderRadius: 2.5 }}>
                <Typography component="h4" sx={{ m: '0 0 8px', fontSize: 16, fontWeight: 700 }}>
                  <MathText>{term.name}</MathText>
                </Typography>
                <Typography sx={{ fontSize: 14 }}>
                  <MathText>{term.meaning}</MathText>
                </Typography>
              </Paper>
            ))}
          </CardGrid>
          <Typography sx={{ mt: 1 }}>
            <SectionLink to={group.to}>{group.linkText}</SectionLink>
          </Typography>
        </section>
      ))}
    </>
  );
};
