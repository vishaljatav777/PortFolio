import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FaArrowLeft, FaExternalLinkAlt, FaFilm, FaGithub, FaImage } from 'react-icons/fa';
import { Button } from '../components/common/Button';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { fetchProjectById } from '../services/projectService';
import { normalizeProjectGallery, resolveVideoSource } from '../utils/mediaHelpers';
import { NotFoundPage } from './NotFoundPage';
import './ProjectDetailPage.css';

export function ProjectDetailPage() {
  const { id } = useParams();
  const { projects } = usePortfolioContent();

  const localMatch = useMemo(
    () => projects.find((p) => p.id === id || p._id === id) || null,
    [projects, id]
  );

  const [fetchedProject, setFetchedProject] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState('');
  const [mediaMode, setMediaMode] = useState('image');
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    let active = true;
    setNotFound(false);
    setFetchedProject(null);
    if (!id) return undefined;

    fetchProjectById(id)
      .then((item) => {
        if (active && item) setFetchedProject(item);
      })
      .catch((err) => {
        if (active && err?.status === 404 && !localMatch) {
          setNotFound(true);
        }
      });

    return () => {
      active = false;
    };
  }, [id, localMatch]);

  const project = fetchedProject || localMatch;
  const galleryItems = useMemo(() => normalizeProjectGallery(project), [project]);
  const videoInfo = useMemo(() => {
    if (!project?.videoUrl) return null;
    const resolved = resolveVideoSource(project.videoUrl);
    return resolved.kind === 'invalid' ? null : resolved;
  }, [project]);

  if (notFound || !project) {
    return <NotFoundPage />;
  }

  const activeItem =
    galleryItems.find((item) => item.resolvedUrl === selectedUrl) || galleryItems[0] || null;
  const activeStageUrl = activeItem
    ? brokenImages[activeItem.resolvedUrl] === 'fallback' && activeItem.fallbackUrl
      ? activeItem.fallbackUrl
      : activeItem.resolvedUrl
    : '';
  const isStageBroken = activeItem && brokenImages[activeItem.resolvedUrl] === 'failed';
  const showVideo = Boolean(videoInfo && mediaMode === 'video');

  return (
    <div className="standalone-page">
      <section className="project-detail-section" aria-labelledby="project-detail-title">
        <div className="container project-detail-container">
          <div className="project-detail-topbar">
            <Button variant="nav" animation="directional-reveal" to="/projects">
              <FaArrowLeft aria-hidden="true" />
              <span>Back to Projects</span>
            </Button>
            <span className="editorial-kicker">
              {project.featured ? 'Signature Build' : 'Case Study'}
            </span>
          </div>

          <header className="project-detail-hero monolith-surface">
            <h1 id="project-detail-title" className="project-detail-title">
              {project.title}
            </h1>
            <p className="project-detail-lead">{project.description}</p>

            {Array.isArray(project.tags) && project.tags.length > 0 && (
              <div className="project-tags">
                {project.tags.map((tag, idx) => (
                  <span key={`${tag}-${idx}`} className="project-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="project-detail-actions">
              {project.liveLink && project.liveLink !== '#' && (
                <Button
                  variant="primary"
                  animation="directional-reveal"
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaExternalLinkAlt aria-hidden="true" />
                  <span>Live Demo</span>
                </Button>
              )}
              {project.codeLink && project.codeLink !== '#' && (
                <Button
                  variant="secondary"
                  animation="directional-reveal"
                  href={project.codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaGithub aria-hidden="true" />
                  <span>Source Code</span>
                </Button>
              )}
            </div>
          </header>

          {(galleryItems.length > 0 || videoInfo) && (
            <div className="project-detail-stage monolith-surface">
              {videoInfo && (
                <div className="project-preview-mode-bar" role="group" aria-label="Media preview mode">
                  <button
                    type="button"
                    className={`project-preview-mode-btn ${!showVideo ? 'is-active' : ''}`}
                    onClick={() => setMediaMode('image')}
                  >
                    <FaImage aria-hidden="true" />
                    <span>Gallery ({galleryItems.length})</span>
                  </button>
                  <button
                    type="button"
                    className={`project-preview-mode-btn ${showVideo ? 'is-active' : ''}`}
                    onClick={() => setMediaMode('video')}
                  >
                    <FaFilm aria-hidden="true" />
                    <span>Video Preview</span>
                  </button>
                </div>
              )}

              <div className="project-detail-media">
                {showVideo ? (
                  videoInfo.kind === 'video' ? (
                    <video src={videoInfo.src} controls playsInline className="project-preview-video" />
                  ) : videoInfo.kind === 'iframe' ? (
                    <iframe
                      src={videoInfo.src}
                      title={`${project.title} video preview`}
                      className="project-preview-video"
                      allow="autoplay; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <div className="project-preview-fallback">
                      <Button
                        variant="project"
                        animation="directional-reveal"
                        href={videoInfo.src}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FaExternalLinkAlt aria-hidden="true" />
                        <span>Watch Video Preview</span>
                      </Button>
                    </div>
                  )
                ) : activeStageUrl && !isStageBroken ? (
                  <img
                    src={activeStageUrl}
                    alt={activeItem?.caption || `${project.title} screenshot`}
                    className="project-preview-img"
                    onError={() => {
                      if (!activeItem) return;
                      setBrokenImages((prev) => {
                        const curr = prev[activeItem.resolvedUrl];
                        if (!curr && activeItem.fallbackUrl) {
                          return { ...prev, [activeItem.resolvedUrl]: 'fallback' };
                        }
                        return { ...prev, [activeItem.resolvedUrl]: 'failed' };
                      });
                    }}
                  />
                ) : (
                  <div className="project-preview-fallback">
                    <span>{project.title}</span>
                  </div>
                )}
              </div>

              {!showVideo && activeItem?.caption && (
                <p className="project-detail-caption">{activeItem.caption}</p>
              )}

              {!showVideo && galleryItems.length > 1 && (
                <div className="project-detail-thumbs" role="group" aria-label="Project screenshots">
                  {galleryItems.map((item, idx) => (
                    <button
                      key={`${item.resolvedUrl}-${idx}`}
                      type="button"
                      className={`project-preview-thumb-btn ${
                        activeItem?.resolvedUrl === item.resolvedUrl ? 'is-active' : ''
                      }`}
                      onClick={() => setSelectedUrl(item.resolvedUrl)}
                      aria-label={`View screenshot ${idx + 1}`}
                    >
                      <img src={item.resolvedUrl} alt={item.caption || ''} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="project-detail-grid">
            {project.overview && (
              <article className="project-detail-card monolith-surface">
                <span className="editorial-kicker">01 // Project Overview</span>
                <h2>System Scope &amp; Purpose</h2>
                <p>{project.overview}</p>
              </article>
            )}

            <article className="project-detail-card monolith-surface">
              <span className="editorial-kicker">02 // Under the Hood</span>
              <h2>Technical Architecture</h2>
              <p>
                {project.architecture ||
                  `Engineered using ${(project.tags || []).join(', ') || 'modern web technologies'} with modular components, clear state boundaries, and responsive UI layout rules.`}
              </p>
            </article>

            <article className="project-detail-card monolith-surface">
              <span className="editorial-kicker">03 // The Making Of</span>
              <h2>Engineering Decisions</h2>
              <p>
                {project.engineeringDecisions ||
                  'Structured for maintainability, accessible semantics, and clean separation between data fetching/validation and presentation components.'}
              </p>
            </article>

            {(project.challenges || project.solutions) && (
              <article className="project-detail-card monolith-surface project-detail-full">
                <span className="editorial-kicker">04 // Execution</span>
                <h2>Challenges &amp; Solutions</h2>
                {project.challenges && (
                  <p>
                    <strong>Challenges:</strong> {project.challenges}
                  </p>
                )}
                {project.solutions && (
                  <p>
                    <strong>Solutions:</strong> {project.solutions}
                  </p>
                )}
              </article>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProjectDetailPage;
