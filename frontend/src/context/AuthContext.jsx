import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AdminAuthContext } from './adminAuthContext';
import {
  changeAdminPasswordRequest,
  fetchCurrentAdminRequest,
  loginAdminRequest,
  logoutAdminRequest,
  registerAdminUnauthorizedHandler,
  revokeAllAdminSessionsRequest,
  setAdminCsrfToken,
} from '../services/adminService';
import { ApiError } from '../utils/httpErrors';

function isUnauthenticatedSessionError(error) {
  if (!error) return false;
  if (Number(error.status) === 401) return true;
  // Backwards-compatible handling for test stubs throwing Error('Authentication required.') without status
  if (
    error.status === undefined &&
    typeof error.message === 'string' &&
    /authentication required|session expired|unauthorized/i.test(error.message)
  ) {
    return true;
  }
  return false;
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'authenticated' | 'unauthenticated' | 'error'
  const [authError, setAuthError] = useState('');

  const mountedRef = useRef(true);
  const inFlightVerifyRef = useRef(null);

  const clearAuthState = useCallback((nextStatus = 'unauthenticated', message = '') => {
    setAdmin(null);
    setExpiresAt(null);
    setAdminCsrfToken('');
    setAuthError(message);
    setStatus(nextStatus);
  }, []);

  const verifySession = useCallback(
    async ({ forceFresh = false } = {}) => {
      if (forceFresh || !inFlightVerifyRef.current) {
        const checkPromise = fetchCurrentAdminRequest().finally(() => {
          if (inFlightVerifyRef.current === checkPromise) {
            inFlightVerifyRef.current = null;
          }
        });
        inFlightVerifyRef.current = checkPromise;
      }

      const data = await inFlightVerifyRef.current;
      if (!mountedRef.current) return null;

      if (data?.admin) {
        setAdmin(data.admin);
        setExpiresAt(data.expiresAt || null);
        setAuthError('');
        setStatus('authenticated');
        return data;
      }

      clearAuthState('unauthenticated', '');
      return null;
    },
    [clearAuthState]
  );

  useEffect(() => {
    mountedRef.current = true;

    verifySession()
      .catch((error) => {
        if (!mountedRef.current) return;
        if (isUnauthenticatedSessionError(error)) {
          clearAuthState('unauthenticated', '');
        } else {
          clearAuthState(
            'error',
            error?.message ||
              'Unable to verify admin session right now. Please check your connection and try again.'
          );
        }
      });

    return () => {
      mountedRef.current = false;
    };
  }, [verifySession, clearAuthState]);

  const refreshSession = useCallback(async () => {
    setStatus('checking');
    setAuthError('');
    try {
      const data = await verifySession();
      return data?.admin || null;
    } catch (error) {
      if (!mountedRef.current) return null;
      if (isUnauthenticatedSessionError(error)) {
        clearAuthState('unauthenticated', '');
      } else {
        clearAuthState(
          'error',
          error?.message ||
            'Unable to verify admin session right now. Please check your connection and try again.'
        );
      }
      return null;
    }
  }, [verifySession, clearAuthState]);

  const login = useCallback(
    async ({ email, password }) => {
      setAuthError('');
      await loginAdminRequest({ email, password });

      try {
        const verified = await verifySession({ forceFresh: true });
        if (!verified?.admin) {
          clearAuthState('unauthenticated', '');
          throw new ApiError(
            'Sign-in succeeded, but your session cookie could not be verified. Please allow site cookies and try again.',
            { status: 401 }
          );
        }
        return verified;
      } catch (verifyErr) {
        if (isUnauthenticatedSessionError(verifyErr)) {
          clearAuthState('unauthenticated', '');
          throw new ApiError(
            'Sign-in succeeded, but your browser did not retain the session cookie. Please allow site cookies and try again.',
            { status: 401 }
          );
        }

        const netMessage =
          verifyErr?.message ||
          'Unable to verify your session after sign-in due to a network or server error. Please try again.';
        clearAuthState('error', netMessage);
        throw verifyErr;
      }
    },
    [verifySession, clearAuthState]
  );

  const logout = useCallback(async () => {
    try {
      await logoutAdminRequest();
    } finally {
      if (mountedRef.current) {
        clearAuthState('unauthenticated', '');
      }
    }
  }, [clearAuthState]);

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    const data = await changeAdminPasswordRequest({ currentPassword, newPassword });
    if (mountedRef.current && data?.admin) {
      setAdmin(data.admin);
      setExpiresAt(data.expiresAt || null);
      setAuthError('');
      setStatus('authenticated');
    }
    return data;
  }, []);

  const revokeAllSessions = useCallback(async () => {
    try {
      await revokeAllAdminSessionsRequest();
    } finally {
      if (mountedRef.current) {
        clearAuthState('unauthenticated', '');
      }
    }
  }, [clearAuthState]);

  const markUnauthenticated = useCallback(() => {
    clearAuthState('unauthenticated', '');
  }, [clearAuthState]);

  useEffect(() => {
    return registerAdminUnauthorizedHandler(() => {
      if (mountedRef.current) {
        clearAuthState('unauthenticated', 'Your session has expired. Please sign in again.');
      }
    });
  }, [clearAuthState]);

  const value = {
    admin,
    expiresAt,
    status,
    authError,
    isAuthenticated: status === 'authenticated' && Boolean(admin),
    login,
    logout,
    changePassword,
    revokeAllSessions,
    refreshSession,
    markUnauthenticated,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
