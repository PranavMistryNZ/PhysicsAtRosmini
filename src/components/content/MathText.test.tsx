import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from './MathText';

describe('MathText', () => {
  it('renders $...$ as maths and the rest as text', () => {
    const { container } = render(<p><MathText>{'Speed $v = f\\lambda$ here'}</MathText></p>);

    expect(container.querySelector('.katex')).not.toBeNull();
    expect(container).toHaveTextContent('Speed');
    expect(container).toHaveTextContent('here');
  });

  it('renders $$...$$ as display maths with no stray dollar signs', () => {
    const { container } = render(<p><MathText>{'$$x = 1$$'}</MathText></p>);

    expect(container.querySelector('.katex-display')).not.toBeNull();
    expect(container.textContent).not.toContain('$');
  });

  it('makes **bold** text strong, with maths inside it', () => {
    const { container } = render(<p><MathText>{'a **bold $x$ word** b'}</MathText></p>);

    expect(container.querySelector('strong')).toHaveTextContent(/bold.*word/);
    expect(container.querySelector('strong .katex')).not.toBeNull();
  });

  it('never turns text into HTML', () => {
    const { container } = render(<p><MathText>{'<img src=x onerror=alert(1)> and <b>bold</b>'}</MathText></p>);

    expect(container.querySelector('img, b')).toBeNull();
    expect(container).toHaveTextContent('<b>bold</b>');
  });

  it('throws for a formula KaTeX cannot read, so a typo is found by a test', () => {
    const renderBroken = () => render(<MathText>{'Bad $\\frac{1$ formula'}</MathText>);

    expect(renderBroken).toThrow(/KaTeX/);
  });
});
