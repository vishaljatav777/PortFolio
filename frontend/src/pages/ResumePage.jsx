import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowLeft,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaFileDownload,
  FaRedoAlt,
} from 'react-icons/fa';
import { RESUME_URL } from '../constants';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { DEFAULT_RESUME_FILENAME, resolveResumeSources } from '../utils/resumeDrive';
import './ResumePage.css';

const PREVIEW_TIMEOUT_MS = 10000;

export function ResumePage({ resumeSourceUrl }) {
  const { resume } = usePortfolioContent();
  const effectiveSourceUrl = resumeSourceUrl ?? resume?.sourceUrl ?? RESUME_URL;
  const effectiveFilename = resume?.filename || DEFAULT_RESUME_FILENAME;
  const isResumeVisible = resumeSourceUrl !== undefined ? true : resume?.isVisible !== false;
  const resolvedSources = useMemo(() => {
    const base = resolveResumeSources(effectiveSourceUrl);
    if (!base.isValid || resumeSourceUrl !== undefined) return base;
    return {
      ...base,
      downloadUrl: resume?.downloadUrl || base.downloadUrl,
      externalUrl: resume?.externalUrl || base.externalUrl,
    };
  }, [effectiveSourceUrl, resumeSourceUrl, resume?.downloadUrl, resume?.externalUrl]);
  const sources = resolvedSources;

  const [viewerStatus, setViewerStatus] = useState(() => {
    if (!sources.isValid) return 'invalid';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    return 'loading';
  });
  const [reloadNonce, setReloadNonce] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState('idle');
  const [downloadMessage, setDownloadMessage] = useState('');

  const blobResetTimerRef = useRef(null);

  useEffect(() => {
    if (!sources.isValid) {
      setViewerStatus('invalid');
      return undefined;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setViewerStatus('offline');
      return undefined;
    }

    setViewerStatus('loading');

    const timeoutId = window.setTimeout(() => {
      setViewerStatus((prev) => (prev === 'loading' ? 'timeout' : prev));
    }, PREVIEW_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [sources.isValid, sources.previewUrl, reloadNonce]);

  useEffect(() => {
    const handleOnline = () => {
      if (sources.isValid) {
        setReloadNonce((n) => n + 1);
      }
    };
    const handleOffline = () => {
      setViewerStatus((prev) => (prev === 'ready' ? prev : 'offline'));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [sources.isValid]);

  useEffect(() => {
    return () => {
      if (blobResetTimerRef.current) {
        window.clearTimeout(blobResetTimerRef.current);
      }
    };
  }, []);

  const handleIframeLoad = () => {
    setViewerStatus('ready');
  };

  const handleIframeError = () => {
    setViewerStatus('error');
  };

  const handleRetryPreview = () => {
    setDownloadMessage('');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setViewerStatus('offline');
      return;
    }
    setReloadNonce((n) => n + 1);
  };

  const handleDownloadResume = async () => {
    if (!sources.isValid || downloadStatus === 'downloading') return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setDownloadStatus('fallback');
      setDownloadMessage(
        'You appear to be offline. Reconnect to download the resume PDF or try again shortly.'
      );
      return;
    }

    setDownloadStatus('downloading');
    setDownloadMessage('');

    try {
      const response = await fetch(sources.downloadUrl, { mode: 'cors' });
      const contentType = (response.headers?.get('content-type') || '').toLowerCase();

      if (!response.ok || contentType.includes('text/html')) {
        throw new Error('Direct download unavailable');
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0 || blob.type.includes('text/html')) {
        throw new Error('Empty or HTML payload received');
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = effectiveFilename;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      blobResetTimerRef.current = window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1500);

      setDownloadStatus('idle');
    } catch {
      setDownloadStatus('fallback');
      setDownloadMessage(
        'Direct download was restricted by the browser or Google Drive. Opening in Google Drive is available below.'
      );
    }
  };

  const showErrorCard =
    viewerStatus === 'invalid' ||
    viewerStatus === 'offline' ||
    viewerStatus === 'timeout' ||
    viewerStatus === 'error';

  const statusBadgeLabel =
    viewerStatus === 'ready'
      ? 'Document Ready'
      : viewerStatus === 'loading'
        ? 'Syncing PDF'
        : 'Preview Fallback';

  if (!isResumeVisible) {
    return (
      <div className="standalone-page">
        <section className="resume-section" aria-labelledby="resume-heading">
          <div className="container resume-container">
            <div className="resume-top-nav">
              <Link to="/" className="resume-back-link">
                <FaArrowLeft aria-hidden="true" />
                <span>Back to Portfolio</span>
              </Link>
              <span className="resume-dossier-tag">PDF // CURRICULUM VITAE</span>
            </div>

            <div className="resume-stage monolith-surface">
              <div className="resume-error-card" role="status">
                <h1 id="resume-heading" className="resume-title">
                  My Resume
                </h1>
                <p>The resume preview is currently hidden by the portfolio administrator.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="standalone-page">
      <section className="resume-section" aria-labelledby="resume-heading">
        <div className="container resume-container">
          <div className="resume-top-nav">
            <Link to="/" className="resume-back-link">
              <FaArrowLeft aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>
            <span className="resume-dossier-tag">PDF // CURRICULUM VITAE</span>
          </div>

          <header className="resume-header monolith-surface">
            <div className="resume-header-copy">
              <span className="editorial-kicker">Executive Dossier</span>
              <h1 id="resume-heading" className="resume-title">
                My Resume
              </h1>
              <p className="resume-subtitle">
                Explore my professional experience, skills and projects.
              </p>
            </div>

            <div className="resume-actions">
              <button
                type="button"
                className="btn btn-primary resume-download-btn"
                onClick={handleDownloadResume}
                disabled={!sources.isValid || downloadStatus === 'downloading'}
              >
                <FaFileDownload aria-hidden="true" />
                <span>
                  {downloadStatus === 'downloading' ? 'Preparing PDF...' : 'Download Resume'}
                </span>
              </button>

              {sources.isValid && (
                <a
                  href={sources.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary resume-external-btn"
                >
                  <FaExternalLinkAlt aria-hidden="true" />
                  <span>Open in New Tab</span>
                </a>
              )}
            </div>

            {downloadMessage && (
              <div className="resume-feedback-banner" role="alert">
                <span>{downloadMessage}</span>
                {sources.isValid && (
                  <a
                    href={sources.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resume-feedback-link"
                  >
                    Download via Google Drive
                  </a>
                )}
              </div>
            )}
          </header>

          <div className="resume-stage monolith-surface">
            <div className="resume-stage-chrome" aria-hidden="true">
              <span className="resume-stage-filename">{effectiveFilename}</span>
              <span className={`resume-stage-status is-${viewerStatus}`}>
                <span className="resume-stage-dot" />
                {statusBadgeLabel}
              </span>
            </div>

            <div className="resume-stage-viewport">
              {viewerStatus === 'loading' && (
                <div className="resume-loading-overlay" role="status" aria-live="polite">
                  <div className="resume-spinner" aria-hidden="true" />
                  <p>Loading resume preview...</p>
                </div>
              )}

              {showErrorCard ? (
                <div className="resume-error-card" role="alert">
                  <FaExclamationTriangle className="resume-error-icon" aria-hidden="true" />
                  <h2>Unable to Load Embedded Preview</h2>
                  <p>
                    {viewerStatus === 'invalid' &&
                      'The configured Google Drive resume link is invalid or unavailable.'}
                    {viewerStatus === 'offline' &&
                      'Network connection is offline. Reconnect to view the embedded PDF preview.'}
                    {(viewerStatus === 'timeout' || viewerStatus === 'error') &&
                      'Google Drive took too long to respond or blocked embedded viewing in this browser.'}
                  </p>

                  <div className="resume-error-actions">
                    {sources.isValid && (
                      <>
                        <a
                          href={sources.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          <FaExternalLinkAlt aria-hidden="true" />
                          <span>Open in Google Drive</span>
                        </a>
                        <a
                          href={sources.downloadUrl}
                          download={effectiveFilename}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                        >
                          <FaFileDownload aria-hidden="true" />
                          <span>Download PDF</span>
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleRetryPreview}
                    >
                      <FaRedoAlt aria-hidden="true" />
                      <span>Retry Preview</span>
                    </button>
                  </div>
                </div>
              ) : (
                sources.isValid && (
                  <iframe
                    key={`${sources.previewUrl}-${reloadNonce}`}
                    src={sources.previewUrl}
                    title="Vishal Jatav Resume PDF Preview"
                    className={`resume-iframe ${viewerStatus === 'ready' ? 'is-ready' : ''}`}
                    allow="autoplay"
                    onLoad={handleIframeLoad}
                    onError={handleIframeError}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ResumePage;
