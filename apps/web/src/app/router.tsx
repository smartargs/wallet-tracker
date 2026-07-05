import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/app/AppLayout';

const HomePage = lazy(() =>
  import('@/features/home/HomePage').then((m) => ({ default: m.HomePage })),
);
const InspectorPage = lazy(() =>
  import('@/features/inspector/InspectorPage').then((m) => ({ default: m.InspectorPage })),
);
const TracePage = lazy(() =>
  import('@/features/trace/TracePage').then((m) => ({ default: m.TracePage })),
);
const InvestigationsPage = lazy(() =>
  import('@/features/trace/InvestigationsPage').then((m) => ({ default: m.InvestigationsPage })),
);
const LabelsPage = lazy(() =>
  import('@/features/labels/LabelsPage').then((m) => ({ default: m.LabelsPage })),
);
const WatchlistPage = lazy(() =>
  import('@/features/watchlist/WatchlistPage').then((m) => ({ default: m.WatchlistPage })),
);
const ActivityFeedPage = lazy(() =>
  import('@/features/activity/ActivityFeedPage').then((m) => ({ default: m.ActivityFeedPage })),
);
const SignInPage = lazy(() =>
  import('@/features/auth/SignInPage').then((m) => ({ default: m.SignInPage })),
);
const NotFoundPage = lazy(() =>
  import('@/app/StubPage').then((m) => ({ default: m.NotFoundPage })),
);

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/sign-in', element: <SignInPage /> },

      { path: '/address/:address', element: <InspectorPage /> },
      { path: '/trace', element: <TracePage /> },
      { path: '/trace/:address', element: <TracePage /> },
      { path: '/investigations', element: <InvestigationsPage /> },
      { path: '/labels', element: <LabelsPage /> },
      { path: '/watchlists', element: <WatchlistPage /> },
      { path: '/activity', element: <ActivityFeedPage /> },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
