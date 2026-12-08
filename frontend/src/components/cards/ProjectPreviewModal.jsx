import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaExternalLinkAlt, FaFilm, FaGithub, FaImage, FaTimes } from 'react-icons/fa';
import { motion as Motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { isSafeMediaUrl, resolveVideoSource } from '../../utils/mediaHelpers';
import './ProjectPreviewModal.css';

/**
 * Accessible enlarged preview & details modal for portfolio projects.
 * Supports primary thumbnail, multi-image gallery switching, overview, and video preview.
 */
export function ProjectPreviewModal({ project, onClose }) {
  const closeButtonRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [selectedImage, setSelectedImage] = useState('');
  const [mediaMode, setMediaMode] = useState('image'); // 'image' | 'video'

  useEffect(() => {
    if (!project) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const galleryImages = useMemo(() => {
    if (!project) return [];
    const list = [];
    if (isSafeMediaUrl(project.image)) list.push(project.image.trim());
    if (Array.isArray(project.images)) {
      for (const extra of project.images) {
        if (isSafeMediaUrl(extra) && !list.includes(extra.trim())) {
          list.push(extra.trim());
        }
      }
    }
    return list;
  }, [project]);

  const videoInfo = useMemo(() => {
    if (!project?.videoUrl) return null;
    const resolved = resolveVideoSource(project.videoUrl);
    return resolved.kind === 'invalid' ? null : resolved;
  }, [project]);

  if (!project) return null;

  const activeImage = galleryImages.includes(selectedImage)
    ? selectedImage
    : galleryImages[0] || '';
  const showVideo = Boolean(videoInfo && mediaMode === 'video');

  const dialogContent = (
    <div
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

      {videoInfo && (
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
        ) : activeImage ? (
          <img
            src={activeImage}
            alt={`${project.title} preview`}
            className="project-preview-img"
          />
        ) : (
          <div className="project-preview-fallback">
            <span>{project.title}</span>
          </div>
        )}
      </div>

      {!showVideo && galleryImages.length > 1 && (
        <div className="project-preview-thumbs" role="group" aria-label="Project gallery screenshots">
          {galleryImages.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              className={`project-preview-thumb-btn ${activeImage === imgUrl ? 'is-active' : ''}`}
              onClick={() => setSelectedImage(imgUrl)}
              aria-label={`View screenshot ${idx + 1}`}
            >
              <img src={imgUrl} alt="" />
            </button>
          ))}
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
          {project.liveLink && project.liveLink !== '#' && (
            <a
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-btn"
              aria-label={`Open live demo for ${project.title}`}
            >
              <FaExternalLinkAlt aria-hidden="true" /> Live Demo
            </a>
          )}
          {project.codeLink && project.codeLink !== '#' && (
            <a
              href={project.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-btn project-link-code"
              aria-label={`View source code for ${project.title}`}
            >
              <FaGithub aria-hidden="true" /> Source Code
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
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
    </div>
  );
}

export default ProjectPreviewModal;
