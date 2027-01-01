import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Disclosure } from './Disclosure';

describe('Disclosure', () => {
  it('renders $...$ maths in a string title instead of showing the TeX', () => {
    render(<Disclosure title="Power: $P = \frac{E}{t}$">Body</Disclosure>);

    const summary = screen.getByRole('button', { name: /Power/ });

    expect(summary.querySelector('.katex')).not.toBeNull();
    expect(summary.textContent).not.toContain('$');
  });
});
