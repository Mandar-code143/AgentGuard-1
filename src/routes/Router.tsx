import { lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import Loadable from '../layouts/full/shared/loadable/Loadable';

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

/* ***AGENTGUARD Pages**** */
const OverviewPage = Loadable(lazy(() => import('../views/agentguard/overview')));
const AgentsPage = Loadable(lazy(() => import('../views/agentguard/agents')));
const PoliciesPage = Loadable(lazy(() => import('../views/agentguard/policies')));
const ApprovalsPage = Loadable(lazy(() => import('../views/agentguard/approvals')));
const ActivityPage = Loadable(lazy(() => import('../views/agentguard/activity')));
const ThreatsPage = Loadable(lazy(() => import('../views/agentguard/threats')));
const UsersRolesPage = Loadable(lazy(() => import('../views/agentguard/users-roles')));
const SettingsPage = Loadable(lazy(() => import('../views/agentguard/settings')));

const Error = Loadable(lazy(() => import('../views/auth/error')));

const Router = [
  {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/', element: <OverviewPage /> },
      { path: '/agents', element: <AgentsPage /> },
      { path: '/policies', element: <PoliciesPage /> },
      { path: '/approvals', element: <ApprovalsPage /> },
      { path: '/activity', element: <ActivityPage /> },
      { path: '/threats', element: <ThreatsPage /> },
      { path: '/users-roles', element: <UsersRolesPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      { path: '404', element: <Error /> },
      { path: '/auth/404', element: <Error /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

const router = createBrowserRouter(Router);

export default router;
