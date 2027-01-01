import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WorksheetTemplate } from './worksheet';
import { WorksheetBuilder } from './WorksheetBuilder';

let made = 0;

const counter: WorksheetTemplate = () => {
  made += 1;

  return {
    subject: 'Counting',
    context: `Sheet number ${made}.`,
    figure: <svg role="img" aria-label="a test diagram" />,
    parts: [{ question: 'Give $x$.', model: 'It is $2$.', lines: 2 }],
    points: [{ level: 'A', text: 'States $x = 2$.' }],
  };
};

const renderBuilder = () => render(<WorksheetBuilder heading="Test paper" topics={[[counter], [counter]]} />);

describe('WorksheetBuilder', () => {
  it('numbers one question per topic in words, as the NCEA papers do', () => {
    renderBuilder();

    expect(screen.getByRole('heading', { name: 'QUESTION ONE: COUNTING' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'QUESTION TWO: COUNTING' })).toBeTruthy();
    expect(screen.getAllByRole('img', { name: 'a test diagram' })).toHaveLength(2);
  });

  it('shows the model answers and marking points only when asked', () => {
    renderBuilder();
    expect(screen.queryByText('ANSWERS AND MARKING POINTS')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show answers' }));

    expect(screen.getByText('ANSWERS AND MARKING POINTS')).toBeTruthy();
    expect(screen.getAllByText('Marking points')).toHaveLength(2);
  });

  it('makes fresh questions and hides the old answers on a new worksheet', () => {
    renderBuilder();
    const first = screen.getAllByText(/Sheet number/)[0]?.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Show answers' }));

    fireEvent.click(screen.getByRole('button', { name: 'New worksheet' }));

    expect(screen.getAllByText(/Sheet number/)[0]?.textContent).not.toBe(first);
    expect(screen.queryByText('ANSWERS AND MARKING POINTS')).toBeNull();
  });

  it('opens the print window', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderBuilder();

    fireEvent.click(screen.getByRole('button', { name: 'Print' }));

    expect(print).toHaveBeenCalledOnce();
  });
});
