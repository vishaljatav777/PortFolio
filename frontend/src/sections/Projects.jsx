import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import { projectsData } from '../data/projectsData';
import { fetchProjects } from '../services/projectService';
import { useInView } from '../hooks/useInView';
import { Button } from '../components/common/Button';
import './Projects.css';

export function Projects({
  featuredOnly = false,
  limit = null,
  title = 'Featured Projects',
  showViewAll = false,
  showFilters = false,
  animateOnScroll = false,
  headingTag = 'h2',
}) {
  const Heading = headingTag;
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.1 });
  const [projects, setProjects] = useState(projectsData);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'featured'
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadProjects = useCallback(async (isActiveCheck = () => true) => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchProjects();
      if (!isActiveCheck()) return;

      if (Array.isArray(data)) {
        setProjects(data);
      } else {
        setProjects([]);
      }
    } catch {
      if (!isActiveCheck()) return;
      setLoadError('Unable to refresh live projects. Showing saved showcase projects.');
    } finally {
      if (isActiveCheck()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    loadProjects(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [loadProjects]);

  const visibleProjects = useMemo(() => {
    const filterFeatured = featuredOnly || activeFilter === 'featured';
    const filtered = filterFeatured ? projects.filter((project) => project.featured) : projects;
    return typeof limit === 'number' && limit > 0 ? filtered.slice(0, limit) : filtered;
  }, [projects, featuredOnly, activeFilter, limit]);

  const visibilityClass = !animateOnScroll || isInView ? 'section-visible' : 'section-hidden';

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`projects-section ${visibilityClass}`}
    >
      <div className="container">
        <Heading className="section-title">{title}</Heading>

        {showFilters && (
          <div className="projects-toolbar" role="group" aria-label="Filter projects">
            <button
              type="button"
              className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              aria-pressed={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
            >
              All ({projects.length})
            </button>
            <button
              type="button"
              className={`filter-btn ${activeFilter === 'featured' ? 'active' : ''}`}
              aria-pressed={activeFilter === 'featured'}
              onClick={() => setActiveFilter('featured')}
            >
              Featured ({projects.filter((project) => project.featured).length})
            </button>
          </div>
        )}

        {isLoading && (
          <p className="projects-sync-status" role="status" aria-live="polite">
            Syncing latest projects...
          </p>
        )}

        {loadError && (
          <div className="projects-error-banner" role="alert">
            <span>{loadError}</span>
            <button
              type="button"
              className="projects-retry-btn"
              onClick={() => loadProjects()}
            >
              Retry
            </button>
          </div>
        )}

        {visibleProjects.length === 0 ? (
          <div className="projects-empty-state">
            <p>No projects match this view right now.</p>
            {activeFilter === 'featured' && (
              <Button variant="secondary" onClick={() => setActiveFilter('all')}>
                Show All Projects
              </Button>
            )}
          </div>
        ) : (
          <div className="projects-grid">
            {visibleProjects.map((project, index) => (
            <div key={project.id || index} className="project-card">
                <div className="project-image-container">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      width={960}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="project-img"
                    />
                  ) : (
                    <div className="project-image-fallback">
                      <span>{project.title}</span>
                    </div>
                  )}
                </div>

                <div className="project-info">
                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-description">{project.description}</p>

                  <div className="project-tags">
                    {project.tags && project.tags.map((tag, i) => (
                      <span key={i} className="project-tag">{tag}</span>
                    ))}
                  </div>

                  <div className="project-links">
                    {project.liveLink && project.liveLink !== '#' && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-link-btn"
                        aria-label={`Live demo for ${project.title}`}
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
                        aria-label={`Source code for ${project.title}`}
                      >
                        <FaGithub aria-hidden="true" /> Source Code
                      </a>
                    )}
                    {(!project.liveLink || project.liveLink === '#') &&
                      (!project.codeLink || project.codeLink === '#') && (
                        <span className="project-status-note">Private / Local Showcase</span>
                      )}
                  </div>
                </div>
            </div>
          ))}
          </div>
        )}

        {showViewAll && (
          <div className="projects-view-all">
            <Button variant="secondary" to="/projects">
              Explore All Projects
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;
