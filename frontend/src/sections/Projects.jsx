import React, { useEffect, useState } from 'react';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import { projectsData } from '../data/projectsData';
import { fetchProjects } from '../services/projectService';
import { useInView } from '../hooks/useInView';
import './Projects.css';

export function Projects() {
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.1 });
  const [projects, setProjects] = useState(projectsData);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      const data = await fetchProjects();
      if (isMounted && Array.isArray(data) && data.length > 0) {
        setProjects(data);
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`projects-section ${isInView ? 'section-visible' : 'section-hidden'}`}
    >
      <div className="container">
        <h2 className="section-title">Featured Projects</h2>

        <div className="projects-grid">
          {projects.map((project, index) => (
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
      </div>
    </section>
  );
}

export default Projects;
