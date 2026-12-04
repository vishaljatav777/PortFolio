import React from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import {
  AnimatedContent,
  ChromaGrid,
  CountUp,
  GlareHover,
  ScrollReveal,
  SpotlightCard,
} from '../components/animations';
import { achievementsData } from '../data/achievementsData';
import './Achievements.css';

export function Achievements({ headingTag = 'h2' }) {
  const Heading = headingTag;

  return (
    <section id="achievements" className="achievements-section">
      <div className="container">
        <ScrollReveal yOffset={16}>
          <Heading className="section-title">My Achievements</Heading>
          <p className="achievements-summary">
            <CountUp to={achievementsData.length} duration={0.9} /> verified certifications &amp;
            technical milestones
          </p>
        </ScrollReveal>

        <ChromaGrid className="achievements-grid">
          {achievementsData.map((item, index) => {
            const Icon = item.icon;
            return (
              <AnimatedContent
                key={item.title}
                distance={22}
                delay={Math.min(index * 0.08, 0.3)}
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
                      <div className="achievement-header">
                        <span className="achievement-icon" aria-hidden="true">
                          <Icon />
                        </span>
                        <h3 className="achievement-title">{item.title}</h3>
                      </div>

                      <p className="achievement-issuer">
                        {item.issuer} &bull; <span className="achievement-year">{item.year}</span>
                      </p>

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
