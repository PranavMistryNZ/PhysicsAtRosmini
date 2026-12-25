import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { theme } from '../theme/theme';
import { CalculatorButton } from './CalculatorButton';

const renderButton = () =>
  render(
    <ThemeProvider theme={theme}>
      <CalculatorButton />
    </ThemeProvider>,
  );

describe('CalculatorButton', () => {
  it('opens the calculator dialog when clicked and closes it via the close button or toggle', async () => {
    renderButton();

    expect(screen.queryByRole('dialog', { name: 'Calculator' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Open calculator' }));
    expect(await screen.findByRole('dialog', { name: 'Calculator' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'equals' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Close calculator' }));
    expect(screen.queryByRole('dialog', { name: 'Calculator' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Open calculator' }));
    expect(await screen.findByRole('dialog', { name: 'Calculator' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Open calculator' }));
    expect(screen.queryByRole('dialog', { name: 'Calculator' })).toBeNull();
  });
});
