import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from '../../context/AuthContext';
import { AdminGuard } from './AdminGuard';

const AdminLoginPage = lazy(() => import('../../pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../../pages/AdminDashboardPage'));

function AdminRouteFallback() {
  return (
    <div className="admin-guard-loading" role="status" aria-live="polite">
      <div className="admin-spinner" aria-hidden="true" />
      <p>Loading console...</p>
    </div>
  );
}

export function AdminRouterRoot() {
  return (
    <AdminAuthProvider>
      <Suspense fallback={<AdminRouteFallback />}>
        <Routes>
          <Route path="login" element={<AdminLoginPage />} />
          <Route
            path="/"
            element={
              <AdminGuard>
                <AdminDashboardPage />
              </AdminGuard>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  );
}

export default AdminRouterRoot;
