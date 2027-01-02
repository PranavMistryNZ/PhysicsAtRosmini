import 'katex/dist/katex.min.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { initAnalytics } from './app/analytics';
import { createAppRouter } from './app/router';

initAnalytics();

const root = document.getElementById('root');
if (!root) throw new Error('start app: index.html has no #root element');

// A page made by scripts/prerender.ts has its own title and meta tags, which would outlive the first route change.
document.querySelectorAll('[data-prerendered]').forEach((tag) => tag.remove());

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={createAppRouter()} />
  </StrictMode>,
);
