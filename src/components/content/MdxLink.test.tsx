import { useMDXComponents } from '@mdx-js/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { MdxProvider } from './MdxProvider';

const BASENAME = '/PhysicsAtRosmini';

const Lesson = ({ href }: { readonly href: string }) => {
  const { a: Anchor } = useMDXComponents() as { a: (props: { href: string; children: string }) => React.ReactNode };

  return <Anchor href={href}>link</Anchor>;
};

const renderLink = (href: string) => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <MdxProvider><Lesson href={href} /></MdxProvider> },
      { path: '/progress', element: <h1>My progress page</h1> },
    ],
    { basename: BASENAME, initialEntries: [`${BASENAME}/`] },
  );
  render(<RouterProvider router={router} />);

  return router;
};

describe('links in lessons', () => {
  it('open another page of the app through the router, under the base path', async () => {
    const router = renderLink('/progress');

    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', `${BASENAME}/progress`);
    await userEvent.click(screen.getByRole('link', { name: 'link' }));

    expect(await screen.findByRole('heading', { name: 'My progress page' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`${BASENAME}/progress`);
  });

  it.each([
    ['an external address', 'https://www.nzqa.govt.nz/'],
    ['an email address', 'mailto:teacher@example.com'],
    ['a scheme-less address', '//example.com/page'],
    ['a section on the same page', '#worked-example'],
  ])('leave %s as a normal link', (_name, href) => {
    renderLink(href);

    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', href);
  });
});
