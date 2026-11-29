import Link from '@mui/material/Link';
import type { ComponentProps } from 'react';
import { Link as RouterLink } from 'react-router';

/** An address inside the app: starts with one slash. "//host" is another site. */
const isAppAddress = (href: string | undefined): href is string => href !== undefined && href.startsWith('/') && !href.startsWith('//');

/** The link for markdown links in lessons. App addresses go through the router so the base path applies and the page does not reload. */
export const MdxLink = ({ href, ...props }: ComponentProps<'a'>) =>
  isAppAddress(href) ? <Link component={RouterLink} to={href} {...props} /> : <Link href={href} {...props} />;
