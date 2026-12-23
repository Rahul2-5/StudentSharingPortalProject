/** Where each page's code is. The router loads it before it leaves the page the person is on. */
export const pages = {
  main: () => import('../layouts/MainLayout'),
  auth: () => import('../layouts/AuthLayout'),
  landing: () => import('../pages/LandingPage'),
  login: () => import('../pages/LoginPage'),
  register: () => import('../pages/RegisterPage'),
  dashboard: () => import('../pages/DashboardPage'),
  search: () => import('../pages/SearchPage'),
  material: () => import('../pages/MaterialDetailPage'),
  upload: () => import('../pages/UploadPage'),
  profile: () => import('../pages/ProfilePage'),
  notifications: () => import('../pages/NotificationsPage'),
  admin: () => import('../pages/AdminDashboard'),
  forbidden: () => import('../pages/ForbiddenPage'),
};

export const FOR_VISITORS = ['main', 'search', 'material', 'auth', 'register', 'login'];
export const AFTER_LOGIN = ['dashboard', 'search', 'material', 'upload', 'notifications', 'profile'];

/** Fetches pages while the browser has nothing else to do, so each one opens at once. */
export const loadPagesAhead = (names) => {
  const whenIdle = window.requestIdleCallback || ((run) => window.setTimeout(run, 1200));
  // A page that fails to load here is asked for again when somebody opens it.
  whenIdle(() => names.forEach((name) => pages[name]().catch(() => undefined)));
};
