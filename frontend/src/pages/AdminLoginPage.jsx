import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEye, FaEyeSlash, FaLock, FaMoon, FaSun } from 'react-icons/fa';
import { Button } from '../components/common/Button';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useTheme } from '../hooks/useTheme';
import './AdminLoginPage.css';

export function AdminLoginPage() {
  const { isAuthenticated, status, authError, login, refreshSession } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (status !== 'checking' && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setErrorMessage('Please enter a valid admin email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      await login({ email: cleanEmail, password });
      setPassword('');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-topbar">
        <Link to="/" className="admin-login-back">
          <FaArrowLeft aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <button
          type="button"
          className="admin-login-theme"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
        </button>
      </div>

      <main className="admin-login-main">
        <div className="admin-login-card monolith-surface">
          <div className="admin-login-header">
            <span className="admin-login-badge">
              <FaLock aria-hidden="true" />
              <span>Private Console</span>
            </span>
            <h1 className="admin-login-title">Portfolio Admin</h1>
            <p className="admin-login-subtitle">
              Sign in with provisioned administrator credentials to manage published portfolio content.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="admin-login-form" noValidate>
            {(errorMessage || authError) && (
              <div className="admin-login-alert" role="alert">
                <span>{errorMessage || authError}</span>
                {status === 'error' && !errorMessage && (
                  <button
                    type="button"
                    className="admin-login-retry"
                    onClick={() => refreshSession()}
                  >
                    Retry Session Check
                  </button>
                )}
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="admin-email" className="admin-field-label">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="admin@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="admin-field-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password" className="admin-field-label">
                Password
              </label>
              <div className="admin-password-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="admin-field-input admin-password-input"
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting || status === 'checking'}
              className="admin-login-submit"
              withArrow={!submitting}
            >
              {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AdminLoginPage;
