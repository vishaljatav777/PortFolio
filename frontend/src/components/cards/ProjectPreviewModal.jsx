import React, { useEffect, useRef } from 'react';
import { FaExternalLinkAlt, FaGithub, FaTimes } from 'react-icons/fa';
import { motion as Motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './ProjectPreviewModal.css';

/**
 * Accessible enlarged preview & details modal for portfolio projects.
 * Complements card thumbnails without replacing card links or filtering.
 */
export function ProjectPreviewModal({ project, onClose }) {
  const closeButtonRef = useRef(null);
  const reducedMotion = useReducedMotion();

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

  if (!project) return null;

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

      <div className="project-preview-media">
        {project.image ? (
          <img
            src={project.image}
            alt={`${project.title} preview`}
            className="project-preview-img"
          />
        ) : (
          <div className="project-preview-fallback">
            <span>{project.title}</span>
          </div>
        )}
      </div>

      <div className="project-preview-body">
        <div className="project-preview-header">
          <h3 id="project-preview-title" className="project-preview-title">
            {project.title}
          </h3>
          {project.featured && <span className="project-featured-badge">Featured</span>}
        </div>

        <p className="project-preview-description">{project.description}</p>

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
