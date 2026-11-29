import Link from '@mui/material/Link';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { useLabPath } from '../layout/LabPath';

export type SectionLinkProps = {
  /** 'topic/view' in the open lab. */
  readonly to: string;
  readonly children: ReactNode;
};

export const SectionLink = ({ to, children }: SectionLinkProps) => {
  const labPath = useLabPath();

  return (
    <Link component={RouterLink} to={`${labPath}/${to}`}>
      {children}
    </Link>
  );
};
