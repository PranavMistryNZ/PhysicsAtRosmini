import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router';
import type { LabDefinition } from '../../labs/LabDefinition';
import { viewNumber } from '../../labs/viewNumber';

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

  const download = useRef<Promise<void>>(undefined);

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

  return (
    <Box sx={(theme) => ({ mb: 1.5, [theme.breakpoints.down('md')]: { gridColumn: '1 / -1' } })}>
      <TextField
        type="search"
        size="small"
        fullWidth
        label="Search this lab"
        value={query}
        onChange={(event) => onChange(event.target.value)}
      />
      {loadError && <Box role="alert">Search could not load. Check your connection and try again.</Box>}
      {hasQuery && sources && (
        <Box component="ul" aria-live="polite" sx={{ listStyle: 'none', m: 0, mt: 0.75, p: 0 }}>
          {results.length === 0 && <li>No matches.</li>}
          {results.map((result) => (
            <li key={result.path}>
              <Box component={RouterLink} to={`${labPath}/${result.path}`} onClick={() => setQuery('')} sx={{ color: 'info.main' }}>
                {result.label}
              </Box>
            </li>
          ))}
        </Box>
      )}
    </Box>
  );
};
