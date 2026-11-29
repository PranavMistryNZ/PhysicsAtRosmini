import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { plainText } from '../../progress/plainText';
import { CardGrid } from './CardGrid';
import { MathText } from './MathText';
import { SectionLink } from './SectionLink';

/** The name and meaning may hold $...$ maths. */
export type Term = { readonly name: string; readonly meaning: string };

/** A group of terms with a link to the lab view that practises them. `to` is 'topic/view'. */
export type TermGroup = { readonly title: string; readonly to: string; readonly linkText: string; readonly terms: readonly Term[] };

type KeyTermsProps = { readonly groups: readonly TermGroup[] };

const countTerms = (groups: readonly TermGroup[]) => groups.reduce((count, group) => count + group.terms.length, 0);

/** What the filter searches: the name and meaning as readable text. */
const searchableText = ({ name, meaning }: Term) => plainText(`${name} ${meaning}`).toLowerCase();

export const termMatches = (term: Term, query: string) => !query || searchableText(term).includes(query.trim().toLowerCase());

const statusText = (query: string, shown: number, total: number) => {
  if (!query.trim()) return '';
  if (shown === 0) return 'No terms match. Try a shorter word.';

  return `${shown} of ${total} terms match.`;
};

/** The key terms of a lab with a filter box. */
export const KeyTerms = ({ groups }: KeyTermsProps) => {
  const [query, setQuery] = useState('');
  const shownGroups = groups.map((group) => ({ ...group, terms: group.terms.filter((term) => termMatches(term, query)) })).filter((group) => group.terms.length > 0);

  return (
    <>
      <TextField
        type="search"
        size="small"
        fullWidth
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter the terms…"
        slotProps={{ htmlInput: { 'aria-label': 'Filter key terms', autoComplete: 'off' } }}
        sx={{ my: 1.5 }}
      />
      <Typography aria-live="polite" sx={{ fontSize: 13, color: 'text.secondary', minHeight: '1.5em' }}>
        {statusText(query, countTerms(shownGroups), countTerms(groups))}
      </Typography>

      {shownGroups.map((group) => (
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
