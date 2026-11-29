import { createBrowserRouter, type RouteObject } from 'react-router';
import { LabRoute } from './LabRoute';
import { NotFound } from './NotFound';
import { RootLayout } from './RootLayout';
import { RouteErrorPage } from './RouteErrorPage';
import { labLoader } from './labLoader';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { index: true, lazy: () => import('../pages/HomePage') },
      { path: 'progress', lazy: () => import('../pages/ProgressPage') },
      { path: 'teacher', lazy: () => import('../pages/TeacherPage') },
      { path: ':year/:lab/:topic?/:view?', loader: labLoader, Component: LabRoute },
      { path: '*', Component: NotFound },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });
