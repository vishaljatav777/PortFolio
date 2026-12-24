import React from 'react';
import aboutPic from '../assets/images/about-picture.webp';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  GlareHover,
  Magnet,
  ScrollReveal,
  TiltedCard,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { isSafeMediaUrl, resolveMediaImageUrl } from '../utils/mediaHelpers';
import './About.css';

export function About({ headingTag = 'h2' }) {
  const { profile, projects, skillCategories, achievements, experience, resume } = usePortfolioContent();
  const totalTechnologies = skillCategories.reduce(
    (count, category) => count + category.skills.length,
    0
  );
  const resolvedAboutImg = isSafeMediaUrl(profile.aboutImage)
    ? resolveMediaImageUrl(profile.aboutImage)
    : aboutPic;
  const technicalInterests = profile.interests || [];
  const narrativeParagraphs =
    typeof profile.aboutDescription === 'string' && profile.aboutDescription.trim()
      ? profile.aboutDescription
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : null;

  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="container">
        <EditorialHeader
          id="about-heading"
          indexLabel="01"
          eyebrow="Personal Profile"
          title="About Me"
          subtitle="MCA candidate at MANIT Bhopal building full-stack web applications with React, Node.js, and SQL/NoSQL databases."
          headingTag={headingTag}
        />

        <div className="about-monograph-grid">
          <aside className="about-visual-column">
            <AnimatedContent distance={22}>
              <TiltedCard rotateAmplitude={6} scaleOnHover={1.02}>
                <GlareHover className="about-portrait-frame">
                  <img
                    src={resolvedAboutImg}
                    alt={`${profile.fullName || 'Vishal Jatav'} - About`}
                    width={423}
                    height={590}
                    loading="lazy"
                    decoding="async"
                    className="about-img"
                  />
                  <div className="about-portrait-plate">
                    <span>{profile.fullName || 'Vishal Jatav'}</span>
                    <span>{profile.locationBadge || 'MANIT Bhopal \u2022 MCA'}</span>
                  </div>
                </GlareHover>
              </TiltedCard>
            </AnimatedContent>

            <div className="about-metrics" aria-label="Portfolio highlights">
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={projects.length} duration={1.1} />+
                </span>
                <span className="about-metric-label">Projects Built</span>
              </div>
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={totalTechnologies} duration={1.2} />+
                </span>
                <span className="about-metric-label">Technologies</span>
              </div>
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={achievements.length} duration={1.0} />
                </span>
                <span className="about-metric-label">Milestones</span>
              </div>
            </div>
          </aside>

          <ScrollReveal className="about-story-column" yOffset={16}>
            <div className="about-narrative-block">
              <BlurText
                as="h3"
                text={profile.aboutHeadline || 'Who I Am'}
                className="about-subtitle"
                delay={70}
              />
              {narrativeParagraphs ? (
                narrativeParagraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)
              ) : (
                <>
                  <p>
                    Hello! I am a passionate <strong>Full-Stack Web Developer</strong> with a strong
                    foundation in computer science and hands-on experience in building responsive,
                    accessible, and scalable web applications. Proficient in Java, JavaScript, React,
                    Node.js, MySQL, and MongoDB, I enjoy creating efficient solutions that enhance user
                    experiences.
                  </p>
                  <p>
                    Currently pursuing my <strong>MCA at MANIT Bhopal</strong>, I am eager to apply my
                    skills in real-world projects, collaborate with cross-functional teams, and
                    continuously master emerging technologies. My goal is to contribute to innovative
                    engineering solutions while growing as a professional software engineer.
                  </p>
                </>
              )}
            </div>

            <blockquote className="about-philosophy-quote">
              <span className="about-quote-label">Engineering Philosophy</span>
              <p>
                &ldquo;
                {profile.philosophyQuote ||
                  'Focused on clean architecture, maintainable code, and responsive, accessible web interfaces.'}
                &rdquo;
              </p>
            </blockquote>

            <div className="about-narrative-block">
              <h3 className="about-interests-heading">My Journey &amp; Direction</h3>
              <div className="about-chapter-grid">
                <article className="about-interest-item monolith-surface">
                  <span className="about-interest-code">JOURNEY</span>
                  <h4>Academic Foundation to Full-Stack</h4>
                  <p>
                    {profile.journeyText ||
                      'Completed B.Sc. in Computer Science at NSCB Govt. P.G. College, Biaora (2019–2022) and currently advancing software engineering depth in the MCA program at MANIT Bhopal (2023–2026).'}
                  </p>
                </article>
                <article className="about-interest-item monolith-surface">
                  <span className="about-interest-code">DRIVE</span>
                  <h4>What Drives Me</h4>
                  <p>
                    {profile.drivesMeText ||
                      'Turning complex requirements into clear, maintainable software—from accessible frontend interactions to well-validated backend APIs.'}
                  </p>
                </article>
                <article className="about-interest-item monolith-surface">
                  <span className="about-interest-code">APPROACH</span>
                  <h4>Development Approach</h4>
                  <p>
                    {profile.developmentApproachText ||
                      'Design semantic data models first, enforce clean validation and error boundaries, and keep UI components modular and responsive.'}
                  </p>
                </article>
                <article className="about-interest-item monolith-surface">
                  <span className="about-interest-code">HORIZON</span>
                  <h4>Beyond Coding &amp; Next Steps</h4>
                  <p>
                    {profile.beyondCodingText ||
                      profile.futureDirectionText ||
                      'Continuously sharpening problem-solving through cloud labs, technical competitions, and building reliable full-stack engineering teams can depend on.'}
                  </p>
                </article>
              </div>
            </div>

            {Array.isArray(experience) && experience.length > 0 && (
              <div className="about-interests-block">
                <h3 className="about-interests-heading">Engineering Experience</h3>
                <div className="about-experience-list">
                  {experience.map((exp, idx) => (
                    <div key={exp._id || `${exp.organization}-${idx}`} className="about-interest-item monolith-surface">
                      <span className="about-interest-code">
                        {exp.startDate} &ndash; {exp.isCurrent ? 'Present' : exp.endDate || 'Completed'}
                      </span>
                      <h4>
                        {exp.role} &bull; {exp.organization}
                      </h4>
                      <p>{exp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="about-interests-block">
              <h3 className="about-interests-heading">Technical Interests</h3>
              <div className="about-interests-grid">
                {technicalInterests.map((interest) => (
                  <div key={interest.code} className="about-interest-item monolith-surface">
                    <span className="about-interest-code">{interest.code}</span>
                    <h4>{interest.title}</h4>
                    <p>{interest.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="about-actions-row">
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="primary" animation="silver-sweep" to="/projects" withArrow>
                  View Selected Work
                </Button>
              </Magnet>
              {resume?.isVisible !== false && (
                <Magnet padding={44} magnetStrength={4}>
                  <Button variant="outline" animation="silver-sweep" to="/resume">
                    Open Resume
                  </Button>
                </Magnet>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default About;
