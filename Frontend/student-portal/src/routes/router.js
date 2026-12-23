import { createElement } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AdminRoute from './AdminRoute';
import NotFoundRedirect from './NotFoundRedirect';
import ProtectedRoute from './ProtectedRoute';
import Root from './Root';
import { pages } from './pages';
import { FullscreenSpinner } from '../components/ui/StatePanel';
import CrashPage from '../pages/CrashPage';
import { handOnClicks, settlePanels } from '../utils/transitions';

const lazy = (name) => async () => ({ Component: (await pages[name]()).default });

export const router = createBrowserRouter([
  {
    element: createElement(Root),
    errorElement: createElement(CrashPage),
    HydrateFallback: FullscreenSpinner,
    children: [
      { path: '/', lazy: lazy('landing') },
      { path: '/forbidden', lazy: lazy('forbidden') },
      {
        lazy: lazy('auth'),
        children: [
          { path: '/login', lazy: lazy('login') },
          { path: '/register', lazy: lazy('register') },
        ],
      },
      {
        lazy: lazy('main'),
        children: [
          // Finding, viewing and downloading files needs no account.
          { path: '/search', lazy: lazy('search') },
          { path: '/materials/:id', lazy: lazy('material') },
          {
            element: createElement(ProtectedRoute),
            children: [
              { path: '/dashboard', lazy: lazy('dashboard') },
              { path: '/upload', lazy: lazy('upload') },
              { path: '/profile', lazy: lazy('profile') },
              { path: '/notifications', lazy: lazy('notifications') },
              { path: '/admin', element: createElement(AdminRoute), children: [{ index: true, lazy: lazy('admin') }] },
            ],
          },
        ],
      },
      { path: '*', element: createElement(NotFoundRedirect) },
    ],
  },
]);

const stillPreferred = window.matchMedia('(prefers-reduced-motion: reduce)');
const { navigate } = router;

/**
 * Every change of page is a view transition, whichever link or code asks for it. A page that only
 * changes its own address, like Search, has nothing to move. The movement itself is in index.css.
 */
router.navigate = (to, options) => {
  if (typeof to === 'number') return navigate(to, options);
  const path = typeof to === 'string' ? to.split(/[?#]/)[0] : to?.pathname;
  const leaves = Boolean(path) && path !== router.state.location.pathname;
  settlePanels();
  return navigate(to, {
    ...options,
    viewTransition: leaves && !stillPreferred.matches && typeof document.startViewTransition === 'function',
  });
};

// Back and Forward: the router plays the same transition the other way round.
window.addEventListener('popstate', (event) => settlePanels(event.hasUAVisualTransition), { capture: true });
handOnClicks();
