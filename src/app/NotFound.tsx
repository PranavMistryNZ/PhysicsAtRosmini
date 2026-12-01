import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { SchoolCrest } from '../components/layout/SchoolCrest';

export const NotFound = () => (
  <Container component="main" sx={{ py: 6 }}>
    <title>Page not found - Physics@Rosmini</title>
    <SchoolCrest />
    <Typography component="h1" variant="h4" gutterBottom sx={{ mt: 2 }}>
      Page not found
    </Typography>
    <Typography gutterBottom>That address does not match a page on this site.</Typography>
    <Button component={RouterLink} to="/" variant="contained">
      Home
    </Button>
  </Container>
);
