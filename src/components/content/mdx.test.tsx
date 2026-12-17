import { compile } from '@mdx-js/mdx';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mdxOptions } from '../../../mdxOptions';
import Sample from '../../test/sample.mdx';
import sampleText from '../../test/sample.mdx?search';
import { MdxProvider } from './MdxProvider';

describe('MDX lessons', () => {
  it('renders maths and shared components through the provider', () => {
    render(
      <MdxProvider>
        <Sample />
      </MdxProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Energy' })).toBeInTheDocument();
    expect(document.querySelector('.katex')).not.toBeNull();
    expect(screen.getByText('Check the units.')).toBeInTheDocument();
    expect(screen.getByText('In plain words')).toBeInTheDocument();
  });

  it('renders maths in a heading', () => {
    render(
      <MdxProvider>
        <Sample />
      </MdxProvider>,
    );

    const headings = screen.getAllByRole('heading', { level: 2 });

    expect(headings).toHaveLength(2);
    expect(headings[1]?.querySelector('.katex')).not.toBeNull();
    expect(headings[1]).not.toHaveTextContent('$');
  });

  it('renders a table with maths in its cells as a table that scrolls sideways', () => {
    render(
      <MdxProvider>
        <Sample />
      </MdxProvider>,
    );

    const table = screen.getByRole('table');
    const energyCell = screen.getByRole('cell', { name: /E\s*=\s*m\s*c/ });

    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Quantity', 'Formula']);
    expect(energyCell.querySelector('.katex')).not.toBeNull();
    expect(table.closest('.MuiTableContainer-root')).not.toBeNull();
    expect(getComputedStyle(table.closest('.MuiTableContainer-root') as HTMLElement).overflowX).toBe('auto');
  });

  it('collects lesson text with import.meta.glob and ?search', async () => {
    const sources = import.meta.glob<string>('../../test/*.mdx', { query: '?search', import: 'default' });
    const loaders = Object.values(sources);

    expect(loaders).toHaveLength(1);
    expect(await loaders[0]?.()).toBe(sampleText);
  });

  it('fails the build for a formula KaTeX cannot read', async () => {
    await expect(compile('Broken $\\frac{1$ formula', mdxOptions)).rejects.toThrow(/KaTeX/);
  });

  it('accepts a valid formula', async () => {
    await expect(compile('Fine $x^2$ formula', mdxOptions)).resolves.toBeDefined();
  });
});
