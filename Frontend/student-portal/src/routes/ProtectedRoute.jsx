import React, { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FullscreenSpinner } from '../components/ui/StatePanel';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  // Return people to the page they asked for, but start fresh after someone logs out.
  const [arrivedSignedOut] = useState(!isAuthenticated);

  if (loading) {
    return <FullscreenSpinner />;
  }

  if (!isAuthenticated) {
    // Whoever wants to share a file without being logged in most likely has no account yet.
    const next = arrivedSignedOut && location.pathname === '/upload' ? '/register' : '/login';
    return <Navigate to={next} replace state={arrivedSignedOut ? { from: location } : null} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
