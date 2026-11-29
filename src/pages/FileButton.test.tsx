import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileButton } from './FileButton';

const setup = () => {
  const onFiles = vi.fn<(files: File[]) => void>();
  const openPicker = vi.spyOn(HTMLInputElement.prototype, 'click');
  render(
    <>
      <FileButton label="Load a file" accept=".txt" onFiles={onFiles} />
      <button>After</button>
    </>,
  );

  return { onFiles, openPicker };
};

describe('file button', () => {
  it('is one tab stop that opens the picker with Enter and with Space', async () => {
    const { openPicker } = setup();
    const user = userEvent.setup();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Load a file' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.tab();

    expect(openPicker).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('gives screen readers the label once, on the button', () => {
    setup();

    expect(screen.getAllByRole('button', { name: 'Load a file' })).toHaveLength(1);
    expect(screen.queryByRole('textbox', { name: 'Load a file' })).toBeNull();
  });

  it('passes the same file on when it is picked twice', async () => {
    const { onFiles } = setup();
    const file = new File(['x'], 'a.txt', { type: 'text/plain' });
    const user = userEvent.setup();

    await user.upload(screen.getByLabelText('Load a file', { selector: 'input' }), file);
    await user.upload(screen.getByLabelText('Load a file', { selector: 'input' }), file);

    expect(onFiles).toHaveBeenCalledTimes(2);
    expect(onFiles).toHaveBeenLastCalledWith([file]);
  });
});
