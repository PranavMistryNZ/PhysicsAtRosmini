import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusMessage } from './StatusMessage';

describe('status message', () => {
  it('keeps its live region mounted while there is no message, so a later message is announced', () => {
    const { rerender } = render(<StatusMessage message={undefined} />);
    const region = screen.getByRole('status');

    rerender(<StatusMessage message={{ severity: 'info', body: 'Saved.' }} />);

    expect(screen.getByRole('status')).toBe(region);
    expect(region).toHaveTextContent('Saved.');
  });

  it.each(['info', 'error'] as const)('adds no second live region for a %s message', (severity) => {
    render(<StatusMessage message={{ severity, body: 'Something happened.' }} />);

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
