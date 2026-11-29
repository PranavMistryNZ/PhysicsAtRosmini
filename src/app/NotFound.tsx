import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

export const NotFound = () => (
  <Container component="main" sx={{ py: 6 }}>
    <title>Page not found - Physics@Rosmini</title>
    <Typography component="h1" variant="h4" gutterBottom>
      Page not found
    </Typography>
    <Typography gutterBottom>That address does not match a page on this site.</Typography>
    <Button component={RouterLink} to="/" variant="contained">
      Home
    </Button>
  </Container>
);
