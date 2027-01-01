import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { theme } from '../theme/theme';
import { SiteCalculator } from './SiteCalculator';

const renderCalculator = () =>
  render(
    <ThemeProvider theme={theme}>
      <SiteCalculator />
    </ThemeProvider>,
  );

const clickKey = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const resultDisplay = () => screen.getByRole('status', { name: 'Result' });

describe('SiteCalculator', () => {
  it('computes 2 × sin(30) = 1 in degree mode', async () => {
    renderCalculator();

    await clickKey('2');
    await clickKey('multiply');
    await clickKey('sine');
    await clickKey('3');
    await clickKey('0');
    await clickKey('close bracket');
    await clickKey('equals');

    expect(resultDisplay()).toHaveTextContent('1');
  });

  it('changes sin(30) result when switching to Rad', async () => {
    renderCalculator();

    await clickKey('sine');
    await clickKey('3');
    await clickKey('0');
    await clickKey('close bracket');
    await clickKey('equals');
    expect(resultDisplay()).toHaveTextContent('0.5');

    await clickKey('Rad');

    expect(resultDisplay()).toHaveTextContent('-0.9880316241');
  });

  it('removes the last token with DEL and clears input and result with AC', async () => {
    renderCalculator();

    await clickKey('1');
    await clickKey('2');
    await clickKey('delete');
    await clickKey('add');
    await clickKey('4');
    await clickKey('equals');
    expect(resultDisplay()).toHaveTextContent('5');

    await clickKey('all clear');
    expect(resultDisplay().textContent?.trim()).toBe('');
    expect(screen.queryByText('1+4')).toBeNull();
  });

  it('shows Math ERROR for 1÷0', async () => {
    renderCalculator();

    await clickKey('1');
    await clickKey('divide');
    await clickKey('0');
    await clickKey('equals');

    expect(resultDisplay()).toHaveTextContent('Math ERROR');
  });

  it('evaluates keyboard input on Enter and continues with Ans or fresh digits', async () => {
    renderCalculator();

    await clickKey('1');
    await userEvent.keyboard('+2{Enter}');
    expect(resultDisplay()).toHaveTextContent('3');

    await userEvent.keyboard('*4=');
    expect(resultDisplay()).toHaveTextContent('12');

    await userEvent.keyboard('9{Enter}');
    expect(resultDisplay()).toHaveTextContent('9');
  });
});
