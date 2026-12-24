import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useInRouterContext } from 'react-router-dom';
import { FaExternalLinkAlt, FaFilm, FaGithub, FaImage, FaTimes } from 'react-icons/fa';
import { motion as Motion } from 'motion/react';
import { Button } from '../common/Button';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollLock } from '../../hooks/useScrollLock';
import {
  getNextImageFailureState,
  getResolvedGallerySrc,
  normalizeProjectGallery,
  resolveVideoSource,
} from '../../utils/mediaHelpers';
import './ProjectPreviewModal.css';

/**
 * Accessible enlarged preview & details modal for portfolio projects.
 * Supports primary thumbnail, multi-image Drive/WebP gallery switching with captions,
 * overview, video preview, and deep linking to full project case-study route.
 */
export function ProjectPreviewModal({ project, onClose }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const inRouter = useInRouterContext();
  const reducedMotion = useReducedMotion();
  const [selectedUrl, setSelectedUrl] = useState('');
  const [mediaMode, setMediaMode] = useState('image'); // 'image' | 'video'
  const [brokenImages, setBrokenImages] = useState({});
  useScrollLock(Boolean(project));

  useEffect(() => {
    if (!project) return undefined;

    const opener = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const controls = dialogRef.current.querySelectorAll(
          'button:not(:disabled), a[href], iframe, video[controls]'
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      opener?.focus({ preventScroll: true });
    };
  }, [project, onClose]);

  const galleryItems = useMemo(() => normalizeProjectGallery(project), [project]);

  const videoInfo = useMemo(() => {
    if (!project?.videoUrl) return null;
    const resolved = resolveVideoSource(project.videoUrl);
    return resolved.kind === 'invalid' ? null : resolved;
  }, [project]);

  if (!project) return null;

  const activeItem =
    galleryItems.find((item) => item.resolvedUrl === selectedUrl) || galleryItems[0] || null;
  const activeStageUrl = getResolvedGallerySrc(brokenImages, activeItem);
  const isStageBroken = Boolean(activeItem && !activeStageUrl);
  const showVideo = Boolean(videoInfo && (!galleryItems.length || mediaMode === 'video'));

  const handleImageError = (targetItem) => {
    if (!targetItem) return;
    setBrokenImages((prev) => getNextImageFailureState(prev, targetItem));
  };

  const dialogContent = (
    <div
      ref={dialogRef}
      className="project-preview-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-preview-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="project-preview-close"
        onClick={onClose}
        aria-label="Close project preview"
      >
        <FaTimes aria-hidden="true" />
      </button>

      {videoInfo && galleryItems.length > 0 && (
        <div className="project-preview-mode-bar" role="group" aria-label="Media preview mode">
          <button
            type="button"
            className={`project-preview-mode-btn ${!showVideo ? 'is-active' : ''}`}
            onClick={() => setMediaMode('image')}
          >
            <FaImage aria-hidden="true" />
            <span>Gallery</span>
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

      <div className="project-preview-media">
        {showVideo ? (
          videoInfo.kind === 'video' ? (
            <video
              src={videoInfo.src}
              controls
              playsInline
              className="project-preview-video"
            />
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
              <a
                href={videoInfo.src}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link-btn"
              >
                <FaExternalLinkAlt aria-hidden="true" /> Watch Video Preview
              </a>
            </div>
          )
        ) : activeStageUrl && !isStageBroken ? (
          <img
            src={activeStageUrl}
            alt={`${project.title} preview`}
            className="project-preview-img"
            onError={() => handleImageError(activeItem)}
          />
        ) : (
          <div className="project-preview-fallback">
            <span>{project.title}</span>
          </div>
        )}
      </div>

      {!showVideo && activeItem?.caption && (
        <p className="project-preview-caption">{activeItem.caption}</p>
      )}

      {!showVideo && galleryItems.length > 1 && (
        <div className="project-preview-thumbs" role="group" aria-label="Project gallery screenshots">
          {galleryItems.map((item, idx) => {
            const thumbSrc = getResolvedGallerySrc(brokenImages, item);
            return (
              <button
                key={`${item.resolvedUrl}-${idx}`}
                type="button"
                className={`project-preview-thumb-btn ${
                  activeItem?.resolvedUrl === item.resolvedUrl ? 'is-active' : ''
                }`}
                onClick={() => setSelectedUrl(item.resolvedUrl)}
                aria-label={`View screenshot ${idx + 1}`}
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={item.caption || ''}
                    onError={() => handleImageError(item)}
                  />
                ) : (
                  <span className="project-preview-thumb-fallback" aria-hidden="true">
                    <FaImage />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="project-preview-body">
        <div className="project-preview-header">
          <h3 id="project-preview-title" className="project-preview-title">
            {project.title}
          </h3>
          {project.featured && <span className="project-featured-badge">Featured</span>}
        </div>

        <p className="project-preview-description">{project.description}</p>

        {project.overview && (
          <div className="project-preview-overview">
            <span className="project-overview-label">Project Overview</span>
            <p>{project.overview}</p>
          </div>
        )}

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <div className="project-tags">
            {project.tags.map((tag, idx) => (
              <span key={`${tag}-${idx}`} className="project-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="project-links">
          {inRouter && project.id && (
            <Button
              variant="project"
              animation="directional-reveal"
              to={`/projects/${project.id}`}
              withArrow
              onClick={onClose}
            >
              Full Case Study
            </Button>
          )}
          {project.liveLink && project.liveLink !== '#' && (
            <Button
              variant="project"
              animation="directional-reveal"
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live demo for ${project.title}`}
            >
              <FaExternalLinkAlt aria-hidden="true" /> Live Demo
            </Button>
          )}
          {project.codeLink && project.codeLink !== '#' && (
            <Button
              variant="project"
              animation="directional-reveal"
              href={project.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-code"
              aria-label={`View source code for ${project.title}`}
            >
              <FaGithub aria-hidden="true" /> Source Code
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div className="project-preview-backdrop" onClick={onClose}>
      {reducedMotion ? (
        dialogContent
      ) : (
        <Motion.div
          className="project-preview-motion-wrap"
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {dialogContent}
        </Motion.div>
      )}
    </div>,
    document.body
  );
}

export default ProjectPreviewModal;
