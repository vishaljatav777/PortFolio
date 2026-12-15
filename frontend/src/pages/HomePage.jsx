import React, { useMemo } from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { Hero } from '../sections/Hero';
import { Projects } from '../sections/Projects';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import { WebsiteRating } from '../components/feedback/WebsiteRating';
import {
  AnimatedContent,
  LogoLoop,
  Magnet,
  ScrollReveal,
  SpotlightCard,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import './HomePage.css';

export function HomePage() {
  const { profile, skillCategories, achievements } = usePortfolioContent();
  const highlights = profile.highlights || [];
  const whatIBuild = profile.whatIBuild || [];
  const interests = profile.interests || [];

  const techLogos = useMemo(
    () =>
      skillCategories.flatMap((category) =>
        category.skills.map((skill) => {
          const Icon = skill.icon;
          return {
            id: `${category.title}-${skill.name}`,
            label: skill.name,
            node: (
              <span className="home-tech-pill">
                <Icon className="home-tech-icon" aria-hidden="true" />
                <span>{skill.name}</span>
              </span>
            ),
          };
        })
      ),
    [skillCategories]
  );

  const previewCapabilities = useMemo(
    () => [
      {
        index: 'SYS // 01',
        label: 'Interface & Application Layer',
        items: skillCategories
          .filter((c) => c.title === 'Web Technologies' || c.title === 'Frameworks & Libraries')
          .flatMap((c) => c.skills),
      },
      {
        index: 'SYS // 02',
        label: 'Core Languages & Persistence',
        items: skillCategories
          .filter((c) => c.title === 'Languages' || c.title === 'Databases')
          .flatMap((c) => c.skills),
      },
      {
        index: 'SYS // 03',
        label: 'Tooling, Containers & Architecture',
        items: skillCategories
          .filter((c) => c.title === 'Tools & Platforms' || c.title === 'Core Concepts')
          .flatMap((c) => c.skills),
      },
    ],
    [skillCategories]
  );

  return (
    <>
      <Hero />

      {/* Band 2 & 3: About Preview & What I Build */}
      <section className="home-intro-section" aria-labelledby="home-intro-heading">
        <div className="container">
          <div className="home-manifesto-grid">
            <ScrollReveal className="home-manifesto-lead" yOffset={18}>
              <EditorialHeader
                id="home-intro-heading"
                indexLabel="01"
                eyebrow="About Preview"
                title="Engineering Focus"
                headingTag="h2"
              />
              <p className="home-manifesto-statement">
                Full-stack software focused on{' '}
                <span>clean architecture</span> and responsive web interfaces.
              </p>
              <p className="home-intro-text">
                MCA candidate at <strong>MANIT Bhopal</strong> building maintainable, accessible,
                and production-ready web applications with React, Node.js, Express, MongoDB, and MySQL.
              </p>

              <div className="home-intro-actions">
                <Magnet padding={48} magnetStrength={4}>
                  <Button variant="primary" animation="magnetic-gold" to="/about" withArrow>
                    More About Me
                  </Button>
                </Magnet>
                <Magnet padding={48} magnetStrength={4}>
                  <Button variant="secondary" animation="magnetic-gold" to="/skills">
                    Explore Stack
                  </Button>
                </Magnet>
              </div>
            </ScrollReveal>

            <div className="home-pillars-ledger" aria-label="What I Build">
              <span className="editorial-kicker">What I Build</span>
              {whatIBuild.map((item, idx) => (
                <AnimatedContent key={item.title} distance={18} delay={idx * 0.08}>
                  <SpotlightCard className="home-pillar-row">
                    <span className="home-pillar-code">{item.code}</span>
                    <div className="home-pillar-body">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </SpotlightCard>
                </AnimatedContent>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Technical Expertise Overview */}
      <section className="home-capabilities-section" aria-labelledby="home-capabilities-heading">
        <div className="container">
          <EditorialHeader
            id="home-capabilities-heading"
            indexLabel="02"
            eyebrow="Expertise Overview"
            title="Core Capabilities"
            subtitle="Core technologies used across React interfaces, Express REST APIs, relational/document databases, and Docker workflows."
            action={
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" animation="magnetic-gold" to="/skills" withArrow>
                  View Full Capabilities
                </Button>
              </Magnet>
            }
          />

          <div className="home-capability-panels">
            {previewCapabilities.map((group, idx) => (
              <AnimatedContent key={group.index} distance={18} delay={idx * 0.08}>
                <div className="home-capability-panel monolith-surface">
                  <span className="home-capability-code">{group.index}</span>
                  <h3 className="home-capability-title">{group.label}</h3>
                  <ul className="home-capability-tags">
                    {group.items.map((skill) => {
                      const Icon = skill.icon;
                      return (
                        <li key={skill.name} className="home-capability-chip">
                          <Icon aria-hidden="true" />
                          <span>{skill.name}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </AnimatedContent>
            ))}
          </div>

          <div className="home-tech-loop-wrap">
            <LogoLoop logos={techLogos} speed={32} pauseOnHover ariaLabel="Core technologies" />
          </div>
        </div>
      </section>

      {/* Band 5: Flagship Featured Projects Preview */}
      <Projects
        featuredOnly
        limit={3}
        title="Featured Projects"
        showViewAll
        animateOnScroll
      />

      {/* Band 6: Engineering Approach */}
      <section className="home-capabilities-section" aria-labelledby="home-approach-heading">
        <div className="container">
          <EditorialHeader
            id="home-approach-heading"
            indexLabel="03"
            eyebrow="Architectural Discipline"
            title="Engineering Approach"
            subtitle="Principles applied across frontend rendering, REST API validation, database modeling, and deployment reliability."
          />

          <div className="home-capability-panels">
            {highlights.map((item, idx) => (
              <AnimatedContent key={item.title} distance={18} delay={idx * 0.08}>
                <SpotlightCard className="home-capability-panel monolith-surface">
                  <span className="home-capability-code">METHOD // {item.code || String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="home-capability-title">{item.title}</h3>
                  <p className="home-approach-copy">{item.description}</p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* Band 7: Selected Achievements & Current Interests */}
      <section className="home-milestones-section" aria-labelledby="home-milestones-heading">
        <div className="container">
          <EditorialHeader
            id="home-milestones-heading"
            indexLabel="04"
            eyebrow="Recognitions & Certifications"
            title="Selected Milestones"
            action={
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" animation="magnetic-gold" to="/achievements" withArrow>
                  All Milestones
                </Button>
              </Magnet>
            }
          />

          <div className="home-milestones-grid">
            {achievements.map((item, idx) => {
              const Icon = item.icon;
              return (
                <AnimatedContent key={item.title} distance={18} delay={idx * 0.08}>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-milestone-card"
                    aria-label={`View credential for ${item.title}`}
                  >
                    <div className="home-milestone-meta">
                      <span className="home-milestone-year">{item.year}</span>
                      <Icon className="home-milestone-icon" aria-hidden="true" />
                    </div>
                    <h3 className="home-milestone-title">{item.title}</h3>
                    <p className="home-milestone-issuer">{item.issuer}</p>
                    <span className="home-milestone-cue">
                      Verify Credential <FaExternalLinkAlt aria-hidden="true" />
                    </span>
                  </a>
                </AnimatedContent>
              );
            })}
          </div>

          {interests.length > 0 && (
            <div className="home-interests-band" aria-labelledby="home-interests-heading">
              <div className="home-interests-head">
                <span className="editorial-kicker">05 // Active Exploration</span>
                <h3 id="home-interests-heading" className="home-interests-title">
                  Current Technical Interests
                </h3>
              </div>
              <div className="home-interests-strip">
                {interests.map((interest) => (
                  <div key={interest.title} className="home-interest-chip monolith-surface">
                    <span className="home-pillar-code">{interest.code}</span>
                    <div>
                      <h4>{interest.title}</h4>
                      <p>{interest.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Band 8: Contact Invitation */}
      <section className="home-cta-section" aria-labelledby="home-cta-heading">
        <ScrollReveal className="container home-cta-card" yOffset={18} enableBlur blurStrength={4}>
          <span className="editorial-kicker">06 // Collaboration</span>
          <h2 id="home-cta-heading" className="home-cta-title">
            Let&apos;s Build Something Reliable
          </h2>
          <p className="home-cta-text">
            Looking for software engineering roles, internships, or collaborative full-stack projects.
          </p>
          <div className="home-cta-actions">
            <Magnet padding={48} magnetStrength={4}>
              <Button variant="primary" animation="magnetic-gold" to="/contact" withArrow>
                Get In Touch
              </Button>
            </Magnet>
            <Magnet padding={48} magnetStrength={4}>
              <Button variant="outline" animation="magnetic-gold" to="/education">
                View Academic Background
              </Button>
            </Magnet>
          </div>
        </ScrollReveal>
      </section>

      <WebsiteRating />
    </>
  );
}

export default HomePage;
