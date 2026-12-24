import React, { useEffect, useMemo, useState } from 'react';
import {
  FaArrowLeft,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaFileDownload,
  FaRedoAlt,
} from 'react-icons/fa';
import { Button } from '../components/common/Button';
import { RESUME_URL } from '../constants';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { DEFAULT_RESUME_FILENAME, resolveResumeSources } from '../utils/resumeDrive';
import './ResumePage.css';

const PREVIEW_TIMEOUT_MS = 10000;

export function ResumePage({ resumeSourceUrl }) {
  const { resume, isLoading } = usePortfolioContent();
  const pending = resumeSourceUrl === undefined && isLoading;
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

  useEffect(() => {
    if (pending || !isResumeVisible) return undefined;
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
  }, [pending, isResumeVisible, sources.isValid, sources.previewUrl, reloadNonce]);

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

      // Release each URL even if the visitor navigates away after clicking.
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1500);

      setDownloadStatus('idle');
    } catch {
      setDownloadStatus('fallback');
      setDownloadMessage(
        'Direct download was restricted or unavailable. Open the document below to download it.'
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

  if (pending || !isResumeVisible) {
    return (
      <div className="standalone-page">
        <section className="resume-section" aria-labelledby="resume-heading">
          <div className="container resume-container">
            <div className="resume-top-nav">
              <Button variant="nav" animation="document-progress" to="/" className="resume-back-link">
                <FaArrowLeft aria-hidden="true" />
                <span>Back to Portfolio</span>
              </Button>
              <span className="resume-dossier-tag">PDF // CURRICULUM VITAE</span>
            </div>

            <div className="resume-stage monolith-surface">
              <div className="resume-error-card" role="status">
                <h1 id="resume-heading" className="resume-title">
                  My Resume
                </h1>
                <p>{pending ? 'Loading resume…' : 'The resume preview is currently hidden by the portfolio administrator.'}</p>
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
            <Button variant="nav" animation="document-progress" to="/" className="resume-back-link">
              <FaArrowLeft aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Button>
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
              <Button
                type="button"
                variant="download"
                animation="document-progress"
                status={downloadStatus === 'downloading' ? 'loading' : 'idle'}
                className="resume-download-btn"
                onClick={handleDownloadResume}
                disabled={!sources.isValid || downloadStatus === 'downloading'}
              >
                <FaFileDownload aria-hidden="true" />
                <span>
                  {downloadStatus === 'downloading' ? 'Preparing PDF...' : 'Download Resume'}
                </span>
              </Button>

              {sources.isValid && (
                <Button
                  variant="secondary"
                  animation="document-progress"
                  href={sources.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resume-external-btn"
                >
                  <FaExternalLinkAlt aria-hidden="true" />
                  <span>Open in New Tab</span>
                </Button>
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
                    {sources.isGoogleDrive ? 'Download via Google Drive' : 'Open PDF'}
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
                      'The configured resume link is invalid or unavailable.'}
                    {viewerStatus === 'offline' &&
                      'Network connection is offline. Reconnect to view the embedded PDF preview.'}
                    {(viewerStatus === 'timeout' || viewerStatus === 'error') &&
                      'The preview took too long to load or was blocked by the document host.'}
                  </p>

                  <div className="resume-error-actions">
                    {sources.isValid && (
                      <>
                        <Button
                          variant="primary"
                          animation="document-progress"
                          href={sources.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FaExternalLinkAlt aria-hidden="true" />
                          <span>{sources.isGoogleDrive ? 'Open in Google Drive' : 'Open PDF'}</span>
                        </Button>
                        <Button
                          variant="secondary"
                          animation="document-progress"
                          href={sources.downloadUrl}
                          download={effectiveFilename}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FaFileDownload aria-hidden="true" />
                          <span>Download PDF</span>
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      animation="document-progress"
                      onClick={handleRetryPreview}
                    >
                      <FaRedoAlt aria-hidden="true" />
                      <span>Retry Preview</span>
                    </Button>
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
          <div className="resume-meta-grid" aria-label="Resume overview and document details">
            <div className="resume-info-card monolith-surface">
              <span className="editorial-kicker">Resume Highlights</span>
              <h3>Key Focus Summary</h3>
              <ul className="resume-highlights-list">
                {(Array.isArray(resume?.highlights) && resume.highlights.length > 0
                  ? resume.highlights
                  : [
                      'MCA Candidate at MANIT Bhopal (2023–2026)',
                      'Full-Stack React, Node.js, Express, MongoDB & MySQL',
                      'REST API Validation, Session Security & Responsive Design',
                    ]
                ).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="resume-info-card monolith-surface">
              <span className="editorial-kicker">Document Information</span>
              <h3>File Metadata</h3>
              <dl className="resume-doc-specs">
                <div>
                  <dt>Filename</dt>
                  <dd>{effectiveFilename}</dd>
                </div>
                <div>
                  <dt>Format &amp; Source</dt>
                  <dd>{resume?.documentFormat || 'PDF (Google Drive)'}</dd>
                </div>
                {resume?.lastUpdatedLabel && (
                  <div>
                    <dt>Revision</dt>
                    <dd>{resume.lastUpdatedLabel}</dd>
                  </div>
                )}
              </dl>
              {resume?.summaryNote && <p className="resume-doc-note">{resume.summaryNote}</p>}
            </div>
          </div>

          <div className="resume-final-cta monolith-surface">
            <div>
              <span className="editorial-kicker">Next Step</span>
              <h3>Interested in Working Together?</h3>
              <p>Review shipped projects or get in touch directly regarding engineering roles and internships.</p>
            </div>
            <div className="resume-actions">
              <Button variant="primary" animation="document-progress" to="/contact" withArrow>
                Contact Me
              </Button>
              <Button variant="outline" animation="document-progress" to="/projects">
                View Projects
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ResumePage;
