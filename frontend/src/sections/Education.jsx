import React from 'react';
import { FaGraduationCap } from 'react-icons/fa';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  AnimatedList,
  GlareHover,
  Magnet,
  ScrollReveal,
  SpotlightCard,
  TiltedCard,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import './Education.css';

export function Education({ headingTag = 'h2' }) {
  const { education } = usePortfolioContent();

  return (
    <section id="education" className="education-section" aria-labelledby="education-heading">
      <div className="container">
        <div className="education-layout">
          <aside className="education-editorial-aside">
            <EditorialHeader
              id="education-heading"
              indexLabel="02"
              eyebrow="Academic Chronology"
              title="Education"
              subtitle="Formal computer science training anchoring practical full-stack architecture and algorithmic rigor."
              headingTag={headingTag}
            />

            <ScrollReveal className="education-summary-card monolith-surface" yOffset={16}>
              <span className="education-summary-kicker">Foundation Highlights</span>
              <ul className="education-summary-points">
                <li>Postgraduate specialization in Computer Applications at NIT Bhopal</li>
                <li>Undergraduate grounding in algorithms, operating systems &amp; databases</li>
                <li>Applied coursework bridged directly into production MERN &amp; SQL projects</li>
              </ul>

              <div className="education-aside-action">
                <Magnet padding={40} magnetStrength={4}>
                  <Button
                    variant="outline"
                    animation="editorial-underline"
                    to="/achievements"
                    withArrow
                  >
                    View Verified Milestones
                  </Button>
                </Magnet>
              </div>
            </ScrollReveal>
          </aside>

          <div className="education-timeline">
            {education.map((edu, index) => {
              const chapterNumber = String(index + 1).padStart(2, '0');
              return (
                <AnimatedContent
                  key={edu._id || edu.degree}
                  className="education-item"
                  distance={24}
                  delay={index * 0.12}
                >
                  <div className="education-dot-container">
                    <div className="education-dot" aria-hidden="true">
                      <FaGraduationCap />
                    </div>
                  </div>

                  <TiltedCard rotateAmplitude={4} scaleOnHover={1.01}>
                    <GlareHover className="education-glare-wrap">
                      <SpotlightCard className="education-content-card">
                        <div className="education-plaque-top">
                          <span className="education-chapter">Stage {chapterNumber}</span>
                          <span className="education-date">{edu.date}</span>
                        </div>

                        <h3 className="education-degree">{edu.degree}</h3>
                        <p className="education-institution">{edu.institution}</p>

                        <div className="education-divider" aria-hidden="true" />

                        <AnimatedList
                          className="education-description"
                          items={edu.details}
                          renderItem={(point) => point}
                        />
                      </SpotlightCard>
                    </GlareHover>
                  </TiltedCard>
                </AnimatedContent>
              );
            })}
          </div>
        </div>

        <div className="education-supplementary-grid" aria-label="Practical and independent learning">
          <article className="education-extra-card monolith-surface">
            <span className="editorial-kicker">Academic Focus</span>
            <h3>Computer Science Fundamentals</h3>
            <p>
              Core study in Data Structures &amp; Algorithms, Object-Oriented Programming, Database
              Management Systems, Operating Systems, and modern full-stack web architecture.
            </p>
          </article>
          <article className="education-extra-card monolith-surface">
            <span className="editorial-kicker">Practical Learning</span>
            <h3>Applied Coursework &amp; Builds</h3>
            <p>
              Translating academic concepts into working systems including React frontends,
              Express REST backends, MongoDB document stores, and relational MySQL platforms.
            </p>
          </article>
          <article className="education-extra-card monolith-surface">
            <span className="editorial-kicker">Beyond Classroom</span>
            <h3>Competitions &amp; Cloud Labs</h3>
            <p>
              Active hands-on exploration through Google Cloud Arcade skill labs, Flipkart GRiD 6.0,
              and independent full-stack engineering practice.
            </p>
            <div className="education-extra-action">
              <Button variant="secondary" animation="editorial-underline" to="/projects" withArrow>
                Explore Applied Projects
              </Button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default Education;
