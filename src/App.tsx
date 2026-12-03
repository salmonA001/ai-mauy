import { Navigate, Outlet, RouterProvider, createHashRouter } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { preferencesStore } from './data/preferences';
import { useStore } from './lib/store';
import { NotFoundPage, RouteErrorPage } from './pages/ErrorPages';

function OnboardingGate() {
  const { onboarded } = useStore(preferencesStore);
  return onboarded ? <Outlet /> : <Navigate to="/welcome" replace />;
}

/** Shown while the first lazy route loads: the page background, nothing more. */
function Boot() {
  return null;
}

/** Hash routes work on any static host, at any base path, without server rewrites. */
const router = createHashRouter([
  {
    HydrateFallback: Boot,
    children: [
      {
        path: '/welcome',
        lazy: () =>
          import('./pages/welcome/WelcomePage').then((m) => ({
            Component: m.WelcomePage,
          })),
      },
      {
        element: <OnboardingGate />,
        children: [
          {
            element: <AppShell />,
            children: [
              {
                errorElement: <RouteErrorPage />,
                children: [
                  {
                    index: true,
                    lazy: () =>
                      import('./pages/dashboard/DashboardPage').then((m) => ({
                        Component: m.DashboardPage,
                      })),
                  },
                  {
                    path: 'tutor/:conversationId?',
                    lazy: () =>
                      import('./pages/tutor/TutorPage').then((m) => ({
                        Component: m.TutorPage,
                      })),
                  },
                  {
                    path: 'lessons',
                    lazy: () =>
                      import('./pages/lessons/LessonsPage').then((m) => ({
                        Component: m.LessonsPage,
                      })),
                  },
                  {
                    path: 'lessons/:lessonId',
                    lazy: () =>
                      import('./pages/lessons/LessonPage').then((m) => ({
                        Component: m.LessonPage,
                      })),
                  },
                  {
                    path: 'schedule',
                    lazy: () =>
                      import('./pages/schedule/SchedulePage').then((m) => ({
                        Component: m.SchedulePage,
                      })),
                  },
                  { path: '*', element: <NotFoundPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
