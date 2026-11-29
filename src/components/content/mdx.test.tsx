import { compile } from '@mdx-js/mdx';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mdxOptions } from '../../../mdxOptions';
import Sample from '../../test/sample.mdx';
import rawSample from '../../test/sample.mdx?raw';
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
  });

  it('gives the untouched source for search when imported with ?raw', () => {
    expect(rawSample).toContain('$E = mc^2$');
    expect(rawSample).toContain('<Note>');
  });

  it('collects lesson sources with import.meta.glob and ?raw', async () => {
    const sources = import.meta.glob<string>('../../test/*.mdx', { query: '?raw', import: 'default' });
    const loaders = Object.values(sources);

    expect(loaders).toHaveLength(1);
    expect(await loaders[0]?.()).toBe(rawSample);
  });

  it('fails the build for a formula KaTeX cannot read', async () => {
    await expect(compile('Broken $\\frac{1$ formula', mdxOptions)).rejects.toThrow(/KaTeX/);
  });

  it('accepts a valid formula', async () => {
    await expect(compile('Fine $x^2$ formula', mdxOptions)).resolves.toBeDefined();
  });
});
