import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import './AdminGuard.css';

export function AdminGuard({ children }) {
  const { status, isAuthenticated } = useAdminAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="admin-guard-loading" role="status" aria-live="polite">
        <div className="admin-spinner" aria-hidden="true" />
        <p>Verifying private session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}

export default AdminGuard;
