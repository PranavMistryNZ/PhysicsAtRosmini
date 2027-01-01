import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router';
import type { LabDefinition } from '../../labs/LabDefinition';
import { viewNumber } from '../../labs/viewNumber';
import { shortScreen } from './railStyles';

export type LabSearchProps = {
  readonly labPath: string;
  readonly definition: LabDefinition;
};

type SearchSources = Readonly<Record<string, string>>;

type SearchResult = { readonly path: string; readonly label: string };

const titleOf = (definition: LabDefinition, path: string) => {
  const [topicId, viewId] = path.split('/');
  const topic = definition.topics.find((candidate) => candidate.id === topicId);
  const view = topic?.views.find((candidate) => candidate.id === viewId);

  return topic && view ? `${topic.title}: ${viewNumber(definition.topics, topic, view)} ${view.title}` : undefined;
};

const search = (definition: LabDefinition, sources: SearchSources, query: string): SearchResult[] => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  return Object.entries(sources).flatMap(([path, source]) => {
    const text = source.toLowerCase();
    const label = titleOf(definition, path);

    return label && terms.every((term) => text.includes(term)) ? [{ path, label }] : [];
  });
};

/** Searches the lesson text of the open lab. The text downloads on the first search. */
export const LabSearch = ({ labPath, definition }: LabSearchProps) => {
  const [query, setQuery] = useState('');
  const [sources, setSources] = useState<SearchSources>();
  const [loadError, setLoadError] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const download = useRef<Promise<void>>(undefined);

  // The field is hidden until it opens, and a hidden field cannot take focus.
  useEffect(() => {
    if (isOpen) input.current?.focus();
  }, [isOpen]);

  const onChange = (value: string) => {
    setQuery(value);
    if (sources || value === '' || download.current) return;

    download.current = definition.loadSearchSources().then(
      (loaded) => {
        setSources(loaded);
        setLoadError(false);
      },
      () => setLoadError(true),
    );
    // A failed download is dropped, so the next keystroke tries again.
    void download.current.finally(() => (download.current = undefined));
  };

  const results = sources ? search(definition, sources, query) : [];
  const hasQuery = query.trim() !== '';

  const close = () => {
    setQuery('');
    setIsOpen(false);
  };

  return (
    <Box
      sx={(theme) => ({
        mb: 1.5,
        // A short screen shows an icon in the tab row, and the field opens over the page below it.
        [shortScreen(theme)]: {
          position: 'absolute',
          top: 0,
          right: 0,
          zIndex: 2,
          mb: 0,
          ...(isOpen && { width: 'min(420px, 100%)', p: 1, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1, boxShadow: 3 }),
        },
        [theme.breakpoints.down('md')]: { gridColumn: '1 / -1' },
      })}
    >
      <IconButton
        aria-label="Open search"
        onClick={() => setIsOpen(true)}
        sx={(theme) => ({ display: 'none', color: 'text.primary', [shortScreen(theme)]: { display: isOpen ? 'none' : 'inline-flex' } })}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 21 21" />
        </svg>
      </IconButton>
      <Box sx={(theme) => ({ [shortScreen(theme)]: { display: isOpen ? 'block' : 'none' } })}>
        <TextField
          type="search"
          size="small"
          fullWidth
          label="Search this lab"
          value={query}
          inputRef={input}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => query === '' && setIsOpen(false)}
          onKeyDown={(event) => event.key === 'Escape' && close()}
        />
        {loadError && <Box role="alert">Search could not load. Check your connection and try again.</Box>}
        {hasQuery && sources && (
          <Box component="ul" aria-live="polite" sx={{ listStyle: 'none', m: 0, mt: 0.75, p: 0 }}>
            {results.length === 0 && <li>No matches.</li>}
            {results.map((result) => (
              <li key={result.path}>
                <Box component={RouterLink} to={`${labPath}/${result.path}`} onClick={close} sx={{ color: 'info.main' }}>
                  {result.label}
                </Box>
              </li>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};
