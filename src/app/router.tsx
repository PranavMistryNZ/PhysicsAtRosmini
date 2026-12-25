import { createBrowserRouter, type RouteObject } from 'react-router';
import { Loading } from './Loading';
import { NotFound } from './NotFound';
import { RootLayout } from './RootLayout';
import { RouteErrorPage } from './RouteErrorPage';
import { labLoader } from './labLoader';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    HydrateFallback: Loading,
    children: [
      {
        // Errors show here, inside RootLayout, so the error page keeps the theme and page view tracking.
        ErrorBoundary: RouteErrorPage,
        children: [
          { index: true, lazy: () => import('../pages/HomePage') },
          { path: 'progress', lazy: () => import('../pages/ProgressPage') },
          { path: 'teacher', lazy: () => import('../pages/TeacherPage') },
          { path: 'calculator', lazy: () => import('../pages/CalculatorPage') },
          { path: ':year/:lab/:topic?/:view?', loader: labLoader, lazy: () => import('./LabRoute') },
          { path: '*', Component: NotFound },
        ],
      },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });
