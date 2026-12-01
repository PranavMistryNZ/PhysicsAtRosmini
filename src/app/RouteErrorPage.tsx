import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { SchoolCrest } from '../components/layout/SchoolCrest';
import { NotFound } from './NotFound';

/** Route error element. A page that fails to download needs a reload, so saved work stays and the user can retry. */
export const RouteErrorPage = () => {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  return (
    <Container component="main" sx={{ py: 6 }}>
      <title>Page failed to load - Physics@Rosmini</title>
      <SchoolCrest />
      <Typography component="h1" variant="h4" gutterBottom sx={{ mt: 2 }}>
        This page could not load
      </Typography>
      <Typography gutterBottom>Check your connection, then reload. Your saved work is not affected.</Typography>
      <Button variant="contained" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </Container>
  );
};
