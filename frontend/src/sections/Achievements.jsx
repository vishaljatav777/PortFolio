import React, { useMemo, useState } from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  ChromaGrid,
  CountUp,
  GlareHover,
  SpotlightCard,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { resolveMediaImageUrl } from '../utils/mediaHelpers';
import './Achievements.css';

const CATEGORY_LABELS = {
  all: 'All Milestones',
  competition: 'Competitions & Challenges',
  program: 'Programs & Learning',
  certification: 'Certifications',
  milestone: 'Recognition',
};

export function Achievements({ headingTag = 'h2' }) {
  const { achievements } = usePortfolioContent();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const availableCategories = useMemo(() => {
    const cats = new Set(achievements.map((a) => a.category || 'certification'));
    return ['all', ...Array.from(cats)];
  }, [achievements]);

  const ordered = useMemo(() => {
    const reversed = [...achievements].reverse();
    const filtered =
      selectedCategory === 'all'
        ? reversed
        : reversed.filter((a) => (a.category || 'certification') === selectedCategory);
    const spotlightIdx = filtered.findIndex((a) => Boolean(a.featured));
    if (spotlightIdx > 0) {
      const copy = [...filtered];
      const [spotlight] = copy.splice(spotlightIdx, 1);
      copy.unshift(spotlight);
      return copy;
    }
    return filtered;
  }, [achievements, selectedCategory]);

  const [featured, ...secondary] = ordered;
  const FeaturedIcon = featured?.icon;
  const featuredCertImg = featured?.certificateImage
    ? resolveMediaImageUrl(featured.certificateImage)
    : '';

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

        {availableCategories.length > 2 && (
          <div
            className="achievements-filter-bar"
            role="group"
            aria-label="Filter achievements by category"
          >
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`skills-filter-tab ${selectedCategory === cat ? 'is-active' : ''}`}
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {CATEGORY_LABELS[cat] || cat}
              </button>
            ))}
          </div>
        )}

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
                    {featuredCertImg && (
                      <div className="achievement-cert-thumb">
                        <img src={featuredCertImg} alt={`${featured.title} certificate`} loading="lazy" />
                      </div>
                    )}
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
            const certImg = item.certificateImage
              ? resolveMediaImageUrl(item.certificateImage)
              : '';
            return (
              <AnimatedContent
                key={item._id || item.title}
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
                      {certImg && (
                        <div className="achievement-cert-thumb is-compact">
                          <img src={certImg} alt={`${item.title} certificate`} loading="lazy" />
                        </div>
                      )}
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

        <div className="achievements-closing-band monolith-surface">
          <div>
            <span className="editorial-kicker">Learning Journey &amp; Next Step</span>
            <h3>Verified Growth Applied in Production</h3>
            <p>
              Each challenge and cloud lab strengthens practical engineering skills applied across
              my MCA coursework and full-stack software builds.
            </p>
          </div>
          <div className="achievements-closing-actions">
            <Button variant="primary" animation="metallic-shine" to="/projects" withArrow>
              Explore Projects
            </Button>
            <Button variant="outline" animation="metallic-shine" to="/contact">
              Connect With Me
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Achievements;
