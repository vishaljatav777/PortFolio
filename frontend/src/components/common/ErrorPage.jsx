import React from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { getHttpErrorInfo } from '../../utils/httpErrors';
import './ErrorPage.css';

function BackActionButton({ onBack }) {
  const navigate = useNavigate();
  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }
    navigate(-1);
  };

  return (
    <Button variant="secondary" onClick={handleBack}>
      Go Back
    </Button>
  );
}

/**
 * Reusable futuristic error view supporting HTTP status codes (400-504),
 * unknown client routes (404), and React ErrorBoundary recovery fallbacks.
 */
export function ErrorPage({
  statusCode = 500,
  title,
  description,
  contextLabel,
  onRetry,
  onBack,
  secondaryTo,
  secondaryLabel,
  showHomeButton = true,
  showBackButton = true,
}) {
  const inRouter = useInRouterContext();
  const info = getHttpErrorInfo(statusCode);
  const resolvedTitle = title || info.title;
  const resolvedDescription = description || info.description;
  const badgeText = contextLabel || `Status ${info.statusCode}`;

  return (
    <section className="error-page-section" aria-labelledby="error-page-title">
      <div className="error-page-grid" aria-hidden="true" />
      <div className="error-page-glow error-page-glow-primary" aria-hidden="true" />
      <div className="error-page-glow error-page-glow-secondary" aria-hidden="true" />

      <div className="container error-page-card" role="alert">
        <div className="error-page-emblem">
          <svg
            className="error-page-ring"
            viewBox="0 0 120 120"
            width="120"
            height="120"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="error-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--error-accent)" />
                <stop offset="100%" stopColor="var(--error-accent-secondary)" />
              </linearGradient>
            </defs>
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="var(--error-track)"
              strokeWidth="1.5"
            />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="url(#error-ring-grad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="110 230"
            />
          </svg>
          <span className="error-page-code" aria-label={`Error code ${info.statusCode}`}>
            {info.statusCode}
          </span>
        </div>

        <span className="error-page-badge">{badgeText}</span>
        <h1 id="error-page-title" className="error-page-title">
          {resolvedTitle}
        </h1>
        <p className="error-page-description">{resolvedDescription}</p>

        <div className="error-page-actions">
          {typeof onRetry === 'function' && (
            <Button variant="primary" onClick={onRetry}>
              Retry
            </Button>
          )}

          {showHomeButton &&
            (inRouter ? (
              <Button variant={onRetry ? 'secondary' : 'primary'} to="/">
                Go Home
              </Button>
            ) : (
              <Button variant={onRetry ? 'secondary' : 'primary'} href="/">
                Go Home
              </Button>
            ))}

          {secondaryTo && secondaryLabel && inRouter && (
            <Button variant="secondary" to={secondaryTo}>
              {secondaryLabel}
            </Button>
          )}

          {showBackButton &&
            (inRouter ? (
              <BackActionButton onBack={onBack} />
            ) : (
              <Button
                variant="outline"
                onClick={onBack || (() => window.history.back())}
              >
                Go Back
              </Button>
            ))}
        </div>
      </div>
    </section>
  );
}

export default ErrorPage;
