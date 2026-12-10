/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Route table and access control. Every view is lazy-loaded (React.lazy + Suspense),
 * so the browser only downloads the code for a view when it is first visited.
 */
import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { EmptyState, ErrorBoundary, Spinner } from './components/Common';
import { Layout } from './components/Layout';
import { matchPath, Navigate, useRouter } from './router';
import { useAuth } from './state/auth';

interface RouteDef {
  path: string;
  title: string;
  view: ComponentType<any>;
  public?: boolean;
  admin?: boolean;
}

const ROUTES: RouteDef[] = [
  { path: '/login', title: 'Log in', view: lazy(() => import('./views/LoginView')), public: true },
  { path: '/locations', title: 'Venues', view: lazy(() => import('./views/LocationsView')) },
  { path: '/locations/:id', title: 'Venue', view: lazy(() => import('./views/LocationDetailView')) },
  { path: '/map', title: 'Map', view: lazy(() => import('./views/MapView')) },
  { path: '/events', title: 'Events', view: lazy(() => import('./views/EventsView')) },
  { path: '/favourites', title: 'Favourites', view: lazy(() => import('./views/FavouritesView')) },
  { path: '/bookings', title: 'My bookings', view: lazy(() => import('./views/BookingsView')) },
  { path: '/admin', title: 'Admin overview', view: lazy(() => import('./views/AdminOverviewView')), admin: true },
  { path: '/admin/events', title: 'Manage events', view: lazy(() => import('./views/AdminEventsView')), admin: true },
  { path: '/admin/users', title: 'Manage users', view: lazy(() => import('./views/AdminUsersView')), admin: true },
  { path: '/admin/locations', title: 'Manage venues', view: lazy(() => import('./views/AdminLocationsView')), admin: true },
  { path: '/admin/feedback', title: 'Feedback inbox', view: lazy(() => import('./views/AdminFeedbackView')), admin: true },
];

function NotFound() {
  return (
    <div className="page">
      <EmptyState icon="map" title="Page not found">
        <p>There is nothing at this address.</p>
        <a className="btn btn-primary" href="/locations">
          Go to venues
        </a>
      </EmptyState>
    </div>
  );
}

function Forbidden() {
  return (
    <div className="page">
      <EmptyState icon="shield" title="Admins only">
        <p>This page is only available to admin accounts.</p>
        <a className="btn" href="/locations">
          Back to venues
        </a>
      </EmptyState>
    </div>
  );
}

export function App() {
  const { user, ready } = useAuth();
  const { path, search } = useRouter();

  let match: { route: RouteDef; params: Record<string, string> } | null = null;
  for (const route of ROUTES) {
    const params = matchPath(route.path, path);
    if (params) {
      match = { route, params };
      break;
    }
  }

  useEffect(() => {
    if (match && match.route.path !== '/locations/:id') document.title = `${match.route.title} · CourtSide HK`;
  }, [match?.route.path]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <Spinner label="Starting CourtSide HK…" />;

  if (path === '/' || path === '') return <Navigate to={user ? (user.role === 'admin' ? '/admin' : '/locations') : '/login'} />;

  // only authenticated users can see the app's contents
  if (!user && !match?.route.public) {
    const next = path + search;
    return <Navigate to={`/login${next && next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} />;
  }
  if (user && match?.route.path === '/login') return <Navigate to={user.role === 'admin' ? '/admin' : '/locations'} />;

  const View = match?.route.view;
  const content = (
    <ErrorBoundary key={path}>
      <Suspense fallback={<Spinner />}>
        {!match || !View ? <NotFound /> : match.route.admin && user?.role !== 'admin' ? <Forbidden /> : <View {...match.params} />}
      </Suspense>
    </ErrorBoundary>
  );

  return match?.route.public ? content : <Layout>{content}</Layout>;
}
