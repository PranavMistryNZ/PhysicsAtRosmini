import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { theme } from '../../theme/theme';

const modules = import.meta.glob<Record<string, unknown>>(['./figures/*.tsx', '!./figures/*.test.tsx', '!./figures/graph.tsx', './papers/diagrams/q*.tsx'], { eager: true });

const COMPONENT_NAME = /^[A-Z][a-z0-9]\w*$/;

const figureCases = Object.entries(modules).flatMap(([path, exports]) =>
  Object.entries(exports)
    .filter(([name, value]) => COMPONENT_NAME.test(name) && typeof value === 'function')
    .map(([name, value]) => ({ name: `${path} ${name}`, Figure: value as ComponentType })),
);

describe('schol figure captions', () => {
  it('finds the figures', () => {
    expect(figureCases.length).toBeGreaterThan(100);
  });

  // MathText throws on a formula KaTeX cannot read, so rendering is the check.
  it.each(figureCases)('typesets the caption of $name through KaTeX', ({ Figure }) => {
    const { container } = render(
      <ThemeProvider theme={theme} defaultMode="light">
        <Figure />
      </ThemeProvider>,
    );

    const caption = container.querySelector('figcaption');

    expect(caption?.textContent).toBeTruthy();
    expect(caption?.textContent).not.toContain('$');
  });
});
