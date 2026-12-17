import { MDXProvider } from '@mdx-js/react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { ComponentProps, ReactNode } from 'react';
import { CardGrid } from './CardGrid';
import { Chain } from './Chain';
import { ContentCard } from './ContentCard';
import { Disclosure } from './Disclosure';
import { Equations } from './Equations';
import { Fact, FactGrid } from './FactGrid';
import { Figure } from './Figure';
import { Formula } from './Formula';
import { Handwritten } from './Handwritten';
import { MdxLink } from './MdxLink';
import { Note } from './Note';
import { PlainWords } from './PlainWords';
import { SectionIdentity } from './SectionIdentity';
import { SectionLink } from './SectionLink';

const components = {
  h2: (props: ComponentProps<'h2'>) => <Typography variant="h5" component="h2" sx={{ m: '0 0 8px' }} {...props} />,
  h3: (props: ComponentProps<'h3'>) => <Typography component="h3" sx={{ m: '0 0 12px', color: 'var(--topic)', fontSize: 17, fontWeight: 700 }} {...props} />,
  p: (props: ComponentProps<'p'>) => <Typography sx={{ my: 1 }} {...props} />,
  ul: (props: ComponentProps<'ul'>) => <Typography component="ul" sx={{ pl: 2.5, my: 1 }} {...props} />,
  ol: (props: ComponentProps<'ol'>) => <Typography component="ol" sx={{ pl: 2.75, my: 1 }} {...props} />,
  li: (props: ComponentProps<'li'>) => <Typography component="li" sx={{ my: 0.6 }} {...props} />,
  a: MdxLink,
  table: (props: ComponentProps<'table'>) => (
    <TableContainer sx={{ overflowX: 'auto', my: 1 }}>
      <Table size="small" {...props} />
    </TableContainer>
  ),
  thead: TableHead,
  tbody: TableBody,
  tr: TableRow,
  th: TableCell,
  td: TableCell,
  SectionIdentity,
  IntroStep: Disclosure,
  Figure,
  Formula,
  Equations,
  Chain,
  Note,
  Handwritten,
  CardGrid,
  ContentCard,
  FactGrid,
  Fact,
  WorkedExample: Disclosure,
  ModelAnswer: Disclosure,
  Hint: Disclosure,
  PlainWords,
  SectionLink,
};

/** Makes the content components available in MDX lessons without imports. */
export const MdxProvider = ({ children }: { readonly children: ReactNode }) => <MDXProvider components={components}>{children}</MDXProvider>;
