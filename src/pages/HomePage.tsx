import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { labs } from '../labs/catalog';

/** Placeholder until the home page moves onto the app. Lists the labs that are on it. */
export const Component = () => (
  <Container component="main" sx={{ py: 4 }}>
    <title>Physics@Rosmini</title>
    <Typography component="h1" variant="h4" gutterBottom>
      Physics@Rosmini
    </Typography>
    <ul>
      {labs
        .filter((lab) => lab.load)
        .map((lab) => (
          <li key={lab.id}>
            <Link component={RouterLink} to={`/y${lab.year}/${lab.slug}`}>
              {lab.title}
            </Link>
          </li>
        ))}
    </ul>
  </Container>
);
