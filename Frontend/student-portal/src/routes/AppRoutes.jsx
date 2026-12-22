import React, { Suspense, lazy, useSyncExternalStore } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import { useAuth } from '../context/AuthContext';
import { FullscreenSpinner } from '../components/ui/StatePanel';
import { TopLoader } from '@/components/lightswind/top-loader';

// While a page's code is on its way, React keeps the old page up. This counts what is loading, so
// the bar along the top can show that the click worked.
let loading = 0;
const listeners = new Set();
const count = (step) => {
  loading += step;
  listeners.forEach((notify) => notify());
};
const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
const page = (load) => lazy(() => {
  count(1);
  return load().finally(() => count(-1));
});

const MainLayout = page(() => import('../layouts/MainLayout'));
const AuthLayout = page(() => import('../layouts/AuthLayout'));
const LandingPage = page(() => import('../pages/LandingPage'));
const LoginPage = page(() => import('../pages/LoginPage'));
const RegisterPage = page(() => import('../pages/RegisterPage'));
const DashboardPage = page(() => import('../pages/DashboardPage'));
const SearchPage = page(() => import('../pages/SearchPage'));
const MaterialDetailPage = page(() => import('../pages/MaterialDetailPage'));
const UploadPage = page(() => import('../pages/UploadPage'));
const ProfilePage = page(() => import('../pages/ProfilePage'));
const NotificationsPage = page(() => import('../pages/NotificationsPage'));
const AdminDashboard = page(() => import('../pages/AdminDashboard'));
const ForbiddenPage = page(() => import('../pages/ForbiddenPage'));

const NotFoundRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
};

const PageLoader = () => <TopLoader loading={useSyncExternalStore(subscribe, () => loading > 0)} />;

const AppRoutes = () => (
  <>
    <PageLoader />
    <Suspense fallback={<FullscreenSpinner />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/materials/:id" element={<MaterialDetailPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<AdminDashboard />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundRedirect />} />
      </Routes>
    </Suspense>
  </>
);

export default AppRoutes;
