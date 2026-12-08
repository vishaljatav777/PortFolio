import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthContext } from './adminAuthContext';
import {
  fetchCurrentAdminRequest,
  loginAdminRequest,
  logoutAdminRequest,
  setAdminCsrfToken,
} from '../services/adminService';

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'authenticated' | 'unauthenticated'

  useEffect(() => {
    let active = true;

    fetchCurrentAdminRequest()
      .then((data) => {
        if (!active) return;
        if (data?.admin) {
          setAdmin(data.admin);
          setExpiresAt(data.expiresAt || null);
          setStatus('authenticated');
        } else {
          setAdmin(null);
          setExpiresAt(null);
          setAdminCsrfToken('');
          setStatus('unauthenticated');
        }
      })
      .catch(() => {
        if (!active) return;
        setAdmin(null);
        setExpiresAt(null);
        setAdminCsrfToken('');
        setStatus('unauthenticated');
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshSession = useCallback(async () => {
    setStatus('checking');
    try {
      const data = await fetchCurrentAdminRequest();
      if (data?.admin) {
        setAdmin(data.admin);
        setExpiresAt(data.expiresAt || null);
        setStatus('authenticated');
        return data.admin;
      }
      setAdmin(null);
      setExpiresAt(null);
      setAdminCsrfToken('');
      setStatus('unauthenticated');
      return null;
    } catch {
      setAdmin(null);
      setExpiresAt(null);
      setAdminCsrfToken('');
      setStatus('unauthenticated');
      return null;
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginAdminRequest({ email, password });
    setAdmin(data?.admin || null);
    setExpiresAt(data?.expiresAt || null);
    setStatus(data?.admin ? 'authenticated' : 'unauthenticated');
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdminRequest();
    } finally {
      setAdmin(null);
      setExpiresAt(null);
      setAdminCsrfToken('');
      setStatus('unauthenticated');
    }
  }, []);

  const value = {
    admin,
    expiresAt,
    status,
    isAuthenticated: status === 'authenticated' && Boolean(admin),
    login,
    logout,
    refreshSession,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
