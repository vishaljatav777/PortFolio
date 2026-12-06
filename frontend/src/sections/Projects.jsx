import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { FaExpand, FaExternalLinkAlt, FaGithub } from 'react-icons/fa';
import { projectsData } from '../data/projectsData';
import { fetchProjects } from '../services/projectService';
import { useInView } from '../hooks/useInView';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  GlareHover,
  Magnet,
  SpotlightCard,
  TiltedCard,
} from '../components/animations';
import { ProjectPreviewModal } from '../components/cards/ProjectPreviewModal';
import './Projects.css';

function getCardLayoutVariant(index, totalCount) {
  if (totalCount === 1 || index === 0) {
    return { slotClass: 'project-slot-span-12', cardClass: 'project-card--flagship' };
  }
  if (totalCount <= 3 || index === 1 || index === 2) {
    return { slotClass: 'project-slot-span-6', cardClass: 'project-card--duo' };
  }
  return { slotClass: 'project-slot-span-4', cardClass: 'project-card--trio' };
}

export function Projects({
  featuredOnly = false,
  limit = null,
  title = 'Featured Projects',
  showViewAll = false,
  showFilters = false,
  animateOnScroll = false,
  headingTag = 'h2',
}) {
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.1 });
  const [projects, setProjects] = useState(projectsData);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'featured'
  const [searchQuery, setSearchQuery] = useState('');
  const [previewProject, setPreviewProject] = useState(null);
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
    const byCategory = filterFeatured
      ? projects.filter((project) => project.featured)
      : projects;

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filtered = normalizedQuery
      ? byCategory.filter(
          (project) =>
            project.title.toLowerCase().includes(normalizedQuery) ||
            project.description.toLowerCase().includes(normalizedQuery) ||
            (Array.isArray(project.tags) &&
              project.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery)))
        )
      : byCategory;

    return typeof limit === 'number' && limit > 0 ? filtered.slice(0, limit) : filtered;
  }, [projects, featuredOnly, activeFilter, searchQuery, limit]);

  const visibilityClass = !animateOnScroll || isInView ? 'section-visible' : 'section-hidden';

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`projects-section ${visibilityClass}`}
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <EditorialHeader
          id="projects-heading"
          indexLabel={featuredOnly ? '02' : '04'}
          eyebrow={featuredOnly ? 'Selected Flagships' : 'Software Exhibition'}
          title={title}
          subtitle={
            showFilters
              ? 'Full-stack systems, real-time collaborative platforms, and responsive frontend builds with interactive previews.'
              : 'Highlights combining clean backend engineering with polished interactive interfaces.'
          }
          headingTag={headingTag}
          action={
            showViewAll ? (
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" to="/projects" withArrow>
                  All Builds
                </Button>
              </Magnet>
            ) : null
          }
        />

        {showFilters && (
          <div className="projects-controls monolith-surface">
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

            <div className="projects-search-wrap">
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by project or tech..."
                aria-label="Search projects"
                className="projects-search-input"
              />
            </div>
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
          <div className="projects-empty-state monolith-surface">
            <p>No projects match this view right now.</p>
            {(activeFilter === 'featured' || searchQuery.trim()) && (
              <Button
                variant="secondary"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
              >
                Show All Projects
              </Button>
            )}
          </div>
        ) : (
          <div className="projects-grid">
            {visibleProjects.map((project, index) => {
              const { slotClass, cardClass } = getCardLayoutVariant(index, visibleProjects.length);
              const editionLabel = `BUILD ${String(index + 1).padStart(2, '0')}`;

              return (
                <AnimatedContent
                  key={project.id || index}
                  className={`project-slot ${slotClass}`}
                  distance={22}
                  delay={Math.min(index * 0.06, 0.3)}
                >
                  <TiltedCard rotateAmplitude={4} scaleOnHover={1.012} className="project-tilt-fill">
                    <GlareHover className="project-card-glare">
                      <SpotlightCard
                        className={`project-card ${cardClass}`}
                        spotlightColor="rgba(225, 221, 213, 0.14)"
                      >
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
                              <span className="project-fallback-kicker">{editionLabel}</span>
                              <span>{project.title}</span>
                            </div>
                          )}
                          <button
                            type="button"
                            className="project-preview-trigger"
                            onClick={() => setPreviewProject(project)}
                            aria-label={`Open preview for ${project.title}`}
                          >
                            <FaExpand aria-hidden="true" />
                            <span>Preview</span>
                          </button>
                        </div>

                        <div className="project-info">
                          <div className="project-meta-strip">
                            <span className="project-edition-code">{editionLabel}</span>
                            {project.featured && (
                              <span className="project-featured-tag">Flagship</span>
                            )}
                          </div>

                          <h3 className="project-title">{project.title}</h3>
                          <p className="project-description">{project.description}</p>

                          <div className="project-tags">
                            {project.tags &&
                              project.tags.map((tag, i) => (
                                <span key={i} className="project-tag">
                                  {tag}
                                </span>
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
                      </SpotlightCard>
                    </GlareHover>
                  </TiltedCard>
                </AnimatedContent>
              );
            })}
          </div>
        )}

        {showViewAll && (
          <div className="projects-view-all">
            <Magnet padding={48} magnetStrength={4}>
              <Button variant="secondary" to="/projects" withArrow>
                Explore All Projects
              </Button>
            </Magnet>
          </div>
        )}
      </div>

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </section>
  );
}

export default Projects;
