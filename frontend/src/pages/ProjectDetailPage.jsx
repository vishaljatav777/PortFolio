import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import {
  LuArrowLeft,
  LuCheck,
  LuCircleCheckBig,
  LuCompass,
  LuCpu,
  LuExternalLink,
  LuFileText,
  LuFilm,
  LuFolderKanban,
  LuGitBranch,
  LuGithub,
  LuImage,
  LuLayers,
  LuSparkles,
  LuTriangleAlert,
} from 'react-icons/lu';
import { Button } from '../components/common/Button';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { fetchProjectById } from '../services/projectService';
import {
  getNextImageFailureState,
  getResolvedGallerySrc,
  normalizeProjectGallery,
  resolveVideoSource,
} from '../utils/mediaHelpers';
import { NotFoundPage } from './NotFoundPage';
import './ProjectDetailPage.css';

const BULLET_LINE_RE = /^(?:[-*•]|\d+[.)])\s+(.*)$/;

/**
 * Splits structured CMS text into readable paragraphs and scannable bullet points
 * so long case-study blocks render cleanly without dense walls of text.
 */
function parseStructuredText(rawText) {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return { paragraphs: [], bullets: [] };

  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const paragraphs = [];
  const bullets = [];

  for (const line of lines) {
    const bulletMatch = line.match(BULLET_LINE_RE);
    if (bulletMatch && bulletMatch[1]) {
      bullets.push(bulletMatch[1].trim());
    } else {
      paragraphs.push(line);
    }
  }

  // Convert dense multi-sentence single paragraphs into lead + scannable points
  if (bullets.length === 0 && paragraphs.length === 1) {
    const sentences = paragraphs[0]
      .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length >= 3) {
      return {
        paragraphs: [sentences[0]],
        bullets: sentences.slice(1),
      };
    }
  }

  return { paragraphs, bullets };
}

function CaseStudyText({ text, bulletIcon = <LuCheck />, emptyFallback = '' }) {
  const contentText = text || emptyFallback;
  const { paragraphs, bullets } = useMemo(
    () => parseStructuredText(contentText),
    [contentText]
  );

  if (!paragraphs.length && !bullets.length) return null;

  return (
    <div className="case-study-prose">
      {paragraphs.map((para, idx) => (
        <p key={`p-${idx}`} className="case-study-paragraph">
          {para}
        </p>
      ))}

      {bullets.length > 0 && (
        <ul className="case-study-list">
          {bullets.map((item, idx) => (
            <li key={`b-${idx}`} className="case-study-list-item">
              <span className="case-study-list-icon" aria-hidden="true">
                {bulletIcon}
              </span>
              <span className="case-study-list-text">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProjectDetailPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const { projects } = usePortfolioContent();

  const localMatch = useMemo(
    () => projects.find((p) => p.id === id || p._id === id) || null,
    [projects, id]
  );

  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedUrl, setSelectedUrl] = useState('');
  const [mediaMode, setMediaMode] = useState('image');
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    let active = true;
    fetchProjectById(id)
      .then((item) => {
        if (active) setResult({ project: item });
      })
      .catch((err) => {
        if (active) setResult({ notFound: err?.status === 404 });
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  const project = result?.project || localMatch;
  usePageMeta(result?.notFound ? '' : pathname);
  const galleryItems = useMemo(() => normalizeProjectGallery(project), [project]);
  const videoInfo = useMemo(() => {
    if (!project?.videoUrl) return null;
    const resolved = resolveVideoSource(project.videoUrl);
    return resolved.kind === 'invalid' ? null : resolved;
  }, [project]);

  const customSections = useMemo(
    () =>
      Array.isArray(project?.customSections)
        ? [...project.customSections]
            .filter((sec) => sec && (sec.title || sec.body))
            .sort((a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0))
        : [],
    [project?.customSections]
  );

  if (result?.notFound) return <NotFoundPage />;
  if (!project) {
    return (
      <div className="standalone-page">
        <section className="project-detail-section container">
          {result === null ? (
            <p role="status">Loading project…</p>
          ) : (
            <>
              <p role="alert">Unable to load this project. Please try again.</p>
              <Button onClick={() => {
                setResult(null);
                setAttempt((value) => value + 1);
              }}>
                Retry
              </Button>
            </>
          )}
          <Button variant="nav" to="/projects">Back to Projects</Button>
        </section>
      </div>
    );
  }

  const tags = Array.isArray(project.tags) ? project.tags : [];
  const hasLiveLink = Boolean(project.liveLink && project.liveLink !== '#');
  const hasCodeLink = Boolean(project.codeLink && project.codeLink !== '#');
  const activeItem =
    galleryItems.find((item) => item.resolvedUrl === selectedUrl) || galleryItems[0] || null;
  const activeStageUrl = getResolvedGallerySrc(brokenImages, activeItem);
  const isStageBroken = Boolean(activeItem && !activeStageUrl);
  const showVideo = Boolean(videoInfo && (!galleryItems.length || mediaMode === 'video'));

  const handleImageError = (targetItem) => {
    if (!targetItem) return;
    setBrokenImages((prev) => getNextImageFailureState(prev, targetItem));
  };

  const architectureFallback = `Engineered using ${
    tags.join(', ') || 'modern web technologies'
  } with modular components, clear state boundaries, and responsive layout primitives.`;
  const decisionsFallback =
    'Structured for long-term maintainability, semantic accessibility, and strict separation between validation/data services and presentation UI.';

  return (
    <div className="standalone-page">
      <section className="project-detail-section" aria-labelledby="project-detail-title">
        <div className="container project-detail-container">
          <div className="project-detail-topbar">
            <Button variant="nav" animation="directional-reveal" to="/projects">
              <LuArrowLeft aria-hidden="true" />
              <span>Back to Projects</span>
            </Button>
            <span className="editorial-kicker">
              {project.featured ? 'Signature Build // Case Study' : 'Engineering Case Study'}
            </span>
          </div>

          <header className="project-detail-hero monolith-surface">
            <div className="project-detail-hero-head">
              <div className="project-detail-meta-row">
                <span className="project-detail-badge">
                  <LuCompass aria-hidden="true" />
                  <span>{project.sectionGroup === 'experiment' ? 'Experiment' : 'Production Build'}</span>
                </span>
                {tags.length > 0 && (
                  <span className="project-detail-meta-note">
                    {tags.length} Core Technologies
                  </span>
                )}
              </div>

              <h1 id="project-detail-title" className="project-detail-title">
                {project.title}
              </h1>
              <p className="project-detail-lead">{project.description}</p>
            </div>

            {tags.length > 0 && (
              <div className="project-tags" aria-label="Technologies used">
                {tags.map((tag, idx) => (
                  <span key={`${tag}-${idx}`} className="project-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {(hasLiveLink || hasCodeLink) && (
              <div className="project-detail-actions">
                {hasLiveLink && (
                  <Button
                    variant="primary"
                    animation="directional-reveal"
                    href={project.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LuExternalLink aria-hidden="true" />
                    <span>Live Demo</span>
                  </Button>
                )}
                {hasCodeLink && (
                  <Button
                    variant="secondary"
                    animation="directional-reveal"
                    href={project.codeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LuGithub aria-hidden="true" />
                    <span>Source Code</span>
                  </Button>
                )}
              </div>
            )}
          </header>

          {/* At-a-glance structured overview strip */}
          <div className="project-glance-grid" aria-label="Project specifications at a glance">
            <div className="project-glance-card monolith-surface">
              <span className="project-glance-icon" aria-hidden="true">
                <LuFolderKanban />
              </span>
              <div>
                <span className="project-glance-label">Classification</span>
                <p className="project-glance-value">
                  {project.featured ? 'Featured Showcase' : 'Portfolio Build'}
                </p>
              </div>
            </div>

            <div className="project-glance-card monolith-surface">
              <span className="project-glance-icon" aria-hidden="true">
                <LuCpu />
              </span>
              <div>
                <span className="project-glance-label">Primary Stack</span>
                <p className="project-glance-value">
                  {tags.slice(0, 3).join(' · ') || 'Full-Stack Web'}
                </p>
              </div>
            </div>

            <div className="project-glance-card monolith-surface">
              <span className="project-glance-icon" aria-hidden="true">
                <LuImage />
              </span>
              <div>
                <span className="project-glance-label">Visual Media</span>
                <p className="project-glance-value">
                  {galleryItems.length > 0
                    ? `${galleryItems.length} Screenshot${galleryItems.length > 1 ? 's' : ''}${
                        videoInfo ? ' + Video' : ''
                      }`
                    : videoInfo
                      ? 'Video Demo'
                      : 'Architecture Summary'}
                </p>
              </div>
            </div>
          </div>

          {(galleryItems.length > 0 || videoInfo) && (
            <div className="project-detail-stage monolith-surface">
              {videoInfo && galleryItems.length > 0 && (
                <div className="project-preview-mode-bar" role="group" aria-label="Media preview mode">
                  <button
                    type="button"
                    className={`project-preview-mode-btn ${!showVideo ? 'is-active' : ''}`}
                    onClick={() => setMediaMode('image')}
                  >
                    <LuImage aria-hidden="true" />
                    <span>Gallery ({galleryItems.length})</span>
                  </button>
                  <button
                    type="button"
                    className={`project-preview-mode-btn ${showVideo ? 'is-active' : ''}`}
                    onClick={() => setMediaMode('video')}
                  >
                    <LuFilm aria-hidden="true" />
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
                        <LuExternalLink aria-hidden="true" />
                        <span>Watch Video Preview</span>
                      </Button>
                    </div>
                  )
                ) : activeStageUrl && !isStageBroken ? (
                  <img
                    src={activeStageUrl}
                    alt={activeItem?.caption || `${project.title} screenshot`}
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
                <p className="project-detail-caption">{activeItem.caption}</p>
              )}

              {!showVideo && galleryItems.length > 1 && (
                <div className="project-detail-thumbs" role="group" aria-label="Project screenshots">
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
                            <LuImage />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="project-detail-grid">
            {project.overview && (
              <article className="project-detail-card monolith-surface project-detail-full">
                <div className="project-card-header">
                  <span className="project-card-icon" aria-hidden="true">
                    <LuFileText />
                  </span>
                  <div>
                    <span className="editorial-kicker">01 // Project Overview</span>
                    <h2>System Scope &amp; Purpose</h2>
                  </div>
                </div>
                <CaseStudyText text={project.overview} bulletIcon={<LuCheck />} />
              </article>
            )}

            <article className="project-detail-card monolith-surface">
              <div className="project-card-header">
                <span className="project-card-icon" aria-hidden="true">
                  <LuLayers />
                </span>
                <div>
                  <span className="editorial-kicker">02 // Under the Hood</span>
                  <h2>Technical Architecture</h2>
                </div>
              </div>
              <CaseStudyText
                text={project.architecture}
                emptyFallback={architectureFallback}
                bulletIcon={<LuCheck />}
              />
            </article>

            <article className="project-detail-card monolith-surface">
              <div className="project-card-header">
                <span className="project-card-icon" aria-hidden="true">
                  <LuGitBranch />
                </span>
                <div>
                  <span className="editorial-kicker">03 // The Making Of</span>
                  <h2>Engineering Decisions</h2>
                </div>
              </div>
              <CaseStudyText
                text={project.engineeringDecisions}
                emptyFallback={decisionsFallback}
                bulletIcon={<LuCheck />}
              />
            </article>

            {(project.challenges || project.solutions) && (
              <div className="project-execution-pair project-detail-full">
                {project.challenges && (
                  <article className="project-detail-card project-detail-card-challenge monolith-surface">
                    <div className="project-card-header">
                      <span className="project-card-icon is-challenge" aria-hidden="true">
                        <LuTriangleAlert />
                      </span>
                      <div>
                        <span className="editorial-kicker">04 // Constraints</span>
                        <h2>Key Challenges</h2>
                      </div>
                    </div>
                    <CaseStudyText text={project.challenges} bulletIcon={<LuTriangleAlert />} />
                  </article>
                )}

                {project.solutions && (
                  <article className="project-detail-card project-detail-card-solution monolith-surface">
                    <div className="project-card-header">
                      <span className="project-card-icon is-solution" aria-hidden="true">
                        <LuCircleCheckBig />
                      </span>
                      <div>
                        <span className="editorial-kicker">05 // Resolution</span>
                        <h2>Engineered Solutions</h2>
                      </div>
                    </div>
                    <CaseStudyText text={project.solutions} bulletIcon={<LuCircleCheckBig />} />
                  </article>
                )}
              </div>
            )}

            {customSections.map((sec, idx) => {
              const baseNumber = project.challenges || project.solutions ? 6 : 4;
              const codeStr = String(baseNumber + idx).padStart(2, '0');
              const isLastOddCard =
                customSections.length >= 3 &&
                customSections.length % 2 === 1 &&
                idx === customSections.length - 1;
              const shouldSpanFull = customSections.length === 1 || isLastOddCard;
              return (
                <article
                  key={`${sec.title}-${idx}`}
                  className={`project-detail-card monolith-surface ${
                    shouldSpanFull ? 'project-detail-full' : ''
                  }`}
                >
                  <div className="project-card-header">
                    <span className="project-card-icon" aria-hidden="true">
                      <LuSparkles />
                    </span>
                    <div>
                      <span className="editorial-kicker">{codeStr} // Project Note</span>
                      <h2>{sec.title}</h2>
                    </div>
                  </div>
                  <CaseStudyText text={sec.body} bulletIcon={<LuCheck />} />
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProjectDetailPage;
