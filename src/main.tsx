import 'katex/dist/katex.min.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { initAnalytics } from './app/analytics';
import { createAppRouter } from './app/router';
import { applyStartingScheme } from './theme/applyStartingScheme';

initAnalytics();
applyStartingScheme();

const root = document.getElementById('root');
if (!root) throw new Error('start app: index.html has no #root element');

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={createAppRouter()} />
  </StrictMode>,
);
