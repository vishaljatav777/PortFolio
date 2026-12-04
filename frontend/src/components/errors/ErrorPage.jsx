import React from 'react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { Magnet } from '../animations';
import { getHttpErrorInfo } from '../../utils/httpErrors';
import {
  BadRequest400,
  Unauthorized401,
  Forbidden403,
  NotFound404,
  RequestTimeout408,
  TooManyRequests429,
  ServerError500,
  BadGateway502,
  ServiceUnavailable503,
  GatewayTimeout504,
} from './animations';
import './ErrorPage.css';

function StatusAnimation({ statusCode }) {
  switch (Number(statusCode)) {
    case 400:
      return <BadRequest400 />;
    case 401:
      return <Unauthorized401 />;
    case 403:
      return <Forbidden403 />;
    case 404:
      return <NotFound404 />;
    case 408:
      return <RequestTimeout408 />;
    case 429:
      return <TooManyRequests429 />;
    case 502:
      return <BadGateway502 />;
    case 503:
      return <ServiceUnavailable503 />;
    case 504:
      return <GatewayTimeout504 />;
    case 500:
    default:
      return <ServerError500 />;
  }
}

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
 * Renders a status-specific SVG/CSS animation component alongside accessible actions.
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
    <section
      className={`error-page-section error-page-code-${info.statusCode}`}
      aria-labelledby="error-page-title"
    >
      <div className="error-page-grid" aria-hidden="true" />
      <div className="error-page-aura error-page-aura-primary" aria-hidden="true" />
      <div className="error-page-aura error-page-aura-secondary" aria-hidden="true" />

      <div className="container error-page-card" role="alert">
        <div className="error-page-visual">
          <StatusAnimation statusCode={info.statusCode} />
        </div>

        <div className="error-page-meta">
          <span className="error-page-code" aria-label={`Error code ${info.statusCode}`}>
            {info.statusCode}
          </span>
          <span className="error-page-badge">{badgeText}</span>
        </div>

        <h1 id="error-page-title" className="error-page-title">
          {resolvedTitle}
        </h1>
        <p className="error-page-description">{resolvedDescription}</p>

        <div className="error-page-actions">
          {typeof onRetry === 'function' && (
            <Magnet padding={36} magnetStrength={5}>
              <Button variant="primary" onClick={onRetry}>
                Retry
              </Button>
            </Magnet>
          )}

          {showHomeButton &&
            (inRouter ? (
              <Magnet padding={36} magnetStrength={5}>
                <Button variant={onRetry ? 'secondary' : 'primary'} to="/">
                  Go Home
                </Button>
              </Magnet>
            ) : (
              <Magnet padding={36} magnetStrength={5}>
                <Button variant={onRetry ? 'secondary' : 'primary'} href="/">
                  Go Home
                </Button>
              </Magnet>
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
