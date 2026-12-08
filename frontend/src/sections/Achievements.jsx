import React from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  ChromaGrid,
  CountUp,
  GlareHover,
  SpotlightCard,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import './Achievements.css';

export function Achievements({ headingTag = 'h2' }) {
  const { achievements } = usePortfolioContent();
  const ordered = [...achievements].reverse();
  const [featured, ...secondary] = ordered;
  const FeaturedIcon = featured?.icon;

  return (
    <section
      id="achievements"
      className="achievements-section"
      aria-labelledby="achievements-heading"
    >
      <div className="container">
        <EditorialHeader
          id="achievements-heading"
          indexLabel="05"
          eyebrow="Recognitions & Certifications"
          title="My Achievements"
          subtitle="Verified technical credentials, engineering competitions, and practical cloud milestones."
          headingTag={headingTag}
          action={
            <div className="achievements-count-pill monolith-surface">
              <span className="achievements-count-num">
                <CountUp to={achievements.length} duration={0.9} />
              </span>
              <span className="achievements-count-label">Verified Credentials</span>
            </div>
          }
        />

        {featured && (
          <AnimatedContent distance={22} className="achievement-featured-wrap">
            <a
              href={featured.link}
              target="_blank"
              rel="noopener noreferrer"
              className="achievement-card-link"
              aria-label={`View certificate for ${featured.title}`}
            >
              <GlareHover className="achievement-glare-wrap">
                <SpotlightCard className="achievement-featured-plaque monolith-surface">
                  <div className="achievement-featured-left">
                    <div className="achievement-featured-badges">
                      <span className="achievement-stage-tag">Featured Milestone</span>
                      <span className="achievement-year-chip">{featured.year}</span>
                    </div>
                    <h3 className="achievement-featured-title">{featured.title}</h3>
                    <p className="achievement-featured-issuer">
                      Issued by <strong>{featured.issuer}</strong>
                    </p>
                  </div>

                  <div className="achievement-featured-right">
                    <span className="achievement-featured-icon" aria-hidden="true">
                      {FeaturedIcon && <FeaturedIcon />}
                    </span>
                    <p className="achievement-description">{featured.description}</p>
                    <span className="achievement-verify-cue">
                      <span>Verify Credential</span>
                      <FaExternalLinkAlt aria-hidden="true" />
                    </span>
                  </div>
                </SpotlightCard>
              </GlareHover>
            </a>
          </AnimatedContent>
        )}

        <ChromaGrid className="achievements-grid">
          {secondary.map((item, index) => {
            const Icon = item.icon;
            const recordCode = `RECORD ${String(index + 1).padStart(2, '0')}`;
            return (
              <AnimatedContent
                key={item.title}
                distance={22}
                delay={Math.min((index + 1) * 0.08, 0.3)}
              >
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="achievement-card-link"
                  aria-label={`View certificate for ${item.title}`}
                >
                  <GlareHover className="achievement-glare-wrap">
                    <SpotlightCard className="achievement-content-card">
                      <div className="achievement-plaque-top">
                        <span className="achievement-record-code">{recordCode}</span>
                        <span className="achievement-year-chip">{item.year}</span>
                      </div>

                      <div className="achievement-header">
                        <span className="achievement-icon" aria-hidden="true">
                          <Icon />
                        </span>
                        <h3 className="achievement-title">{item.title}</h3>
                      </div>

                      <p className="achievement-issuer">{item.issuer}</p>
                      <div className="achievement-divider" aria-hidden="true" />
                      <p className="achievement-description">{item.description}</p>

                      <span className="achievement-verify-cue">
                        <span>View Credential</span>
                        <FaExternalLinkAlt aria-hidden="true" />
                      </span>
                    </SpotlightCard>
                  </GlareHover>
                </a>
              </AnimatedContent>
            );
          })}
        </ChromaGrid>
      </div>
    </section>
  );
}

export default Achievements;
