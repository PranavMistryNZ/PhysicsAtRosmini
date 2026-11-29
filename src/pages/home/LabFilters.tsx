import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

export type LabFilter = 'all' | 'ext' | 'int' | 'live';

const FILTERS: readonly { readonly id: LabFilter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ext', label: 'External' },
  { id: 'int', label: 'Internal' },
  { id: 'live', label: 'Labs ready' },
];

export type LabFiltersProps = {
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly filter: LabFilter;
  readonly onFilterChange: (filter: LabFilter) => void;
};

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

/** The search box and the assessment type chips above the cards. */
export const LabFilters = ({ query, onQueryChange, filter, onFilterChange }: LabFiltersProps) => (
  <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap' }}>
    <TextField
      type="search"
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      placeholder="Search topics or standard numbers…"
      autoComplete="off"
      sx={{ flex: 1, minWidth: 200 }}
      slotProps={{
        htmlInput: { 'aria-label': 'Search topics' },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        },
      }}
    />
    <Box role="group" aria-label="Assessment type" sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
      {FILTERS.map(({ id, label }) => (
        <Chip
          key={id}
          label={label}
          clickable
          onClick={() => onFilterChange(id)}
          aria-pressed={filter === id}
          color={filter === id ? 'primary' : 'default'}
          variant={filter === id ? 'filled' : 'outlined'}
        />
      ))}
    </Box>
  </Box>
);
