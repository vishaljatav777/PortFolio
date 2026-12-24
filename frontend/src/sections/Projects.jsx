import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useInRouterContext } from 'react-router-dom';
import { FaExpand, FaExternalLinkAlt, FaGithub } from 'react-icons/fa';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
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
import {
  getGoogleDriveImageFallbackUrl,
  resolveMediaImageUrl,
} from '../utils/mediaHelpers';
import './Projects.css';

function ProjectCardImage({ project, editionLabel }) {
  const [imageStage, setImageStage] = useState('primary'); // 'primary' | 'fallback' | 'broken'
  const primarySrc = resolveMediaImageUrl(project.image);
  const fallbackSrc = getGoogleDriveImageFallbackUrl(project.image);
  const resolvedSrc = imageStage === 'fallback' && fallbackSrc ? fallbackSrc : primarySrc;

  if (!resolvedSrc || imageStage === 'broken') {
    return (
      <div className="project-image-fallback">
        <span className="project-fallback-kicker">{editionLabel}</span>
        <span>{project.title}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={project.title}
      width={960}
      height={600}
      loading="lazy"
      decoding="async"
      className="project-img"
      onError={() => {
        if (imageStage === 'primary' && fallbackSrc) {
          setImageStage('fallback');
        } else {
          setImageStage('broken');
        }
      }}
    />
  );
}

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
  const inRouter = useInRouterContext();
  const { projects: savedProjects } = usePortfolioContent();
  const [liveProjects, setLiveProjects] = useState(null);
  const projects = liveProjects ?? savedProjects;
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'featured'
  const [searchQuery, setSearchQuery] = useState('');
  const [previewId, setPreviewId] = useState(null);
  const previewProject = projects.find((project) => project.id === previewId);
  const closePreview = useCallback(() => setPreviewId(null), []);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadProjects = useCallback(async (isActiveCheck = () => true) => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchProjects();
      if (!isActiveCheck()) return;

      setLiveProjects(data);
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
          <>
            <div className="projects-manifesto monolith-surface">
              <div className="projects-manifesto-copy">
                <span className="editorial-kicker">Project Manifesto</span>
                <p>
                  Every application is engineered from schema to interface—prioritizing predictable
                  REST contracts, responsive layouts across viewports, and clean component ownership.
                </p>
              </div>
              <div className="projects-manifesto-stats">
                <div className="projects-stat-item">
                  <span className="projects-stat-val">{projects.length}</span>
                  <span className="projects-stat-label">Total Builds</span>
                </div>
                <div className="projects-stat-item">
                  <span className="projects-stat-val">
                    {projects.filter((p) => p.featured).length}
                  </span>
                  <span className="projects-stat-label">Signature</span>
                </div>
              </div>
            </div>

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
          </>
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
                          <ProjectCardImage key={project.image} project={project} editionLabel={editionLabel} />
                          <button
                            type="button"
                            className="project-preview-trigger"
                            onClick={() => setPreviewId(project.id)}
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
                              <span className="project-featured-tag">
                                {project.sectionGroup === 'experiment' ? 'Experiment' : 'Flagship'}
                              </span>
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
                            {inRouter && project.id && (
                              <Button
                                variant="project"
                                animation="directional-reveal"
                                to={`/projects/${project.id}`}
                                withArrow
                              >
                                Case Study
                              </Button>
                            )}
                            {project.liveLink && project.liveLink !== '#' && (
                              <Button
                                variant="project"
                                animation="directional-reveal"
                                href={project.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Live demo for ${project.title}`}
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
                                aria-label={`Source code for ${project.title}`}
                              >
                                <FaGithub aria-hidden="true" /> Source Code
                              </Button>
                            )}
                            {!inRouter &&
                              (!project.liveLink || project.liveLink === '#') &&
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
              <Button variant="secondary" animation="directional-reveal" to="/projects" withArrow>
                Explore All Projects
              </Button>
            </Magnet>
          </div>
        )}

        {showFilters && (
          <div className="projects-editorial-notes" aria-label="Under the hood and making of">
            <div className="projects-note-card monolith-surface">
              <span className="editorial-kicker">Under the Hood</span>
              <h3>Architecture &amp; Stack Discipline</h3>
              <p>
                Projects combine modular React component hierarchies with Express REST controllers,
                strict payload validation, indexed MongoDB/MySQL schemas, and real-time WebSockets.
              </p>
            </div>
            <div className="projects-note-card monolith-surface">
              <span className="editorial-kicker">The Making Of</span>
              <h3>Iterative Engineering Process</h3>
              <p>
                Built from vanilla JavaScript fundamentals up to full-stack CMS platforms—adding
                automated Vitest/Node regression coverage and responsive mobile support across builds.
              </p>
            </div>
          </div>
        )}
      </div>

      {previewProject && (
        <ProjectPreviewModal project={previewProject} onClose={closePreview} />
      )}
    </section>
  );
}

export default Projects;
