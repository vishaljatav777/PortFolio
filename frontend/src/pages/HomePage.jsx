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
import { achievementsData } from '../data/achievementsData';
import { skillCategories } from '../data/skillsData';
import './HomePage.css';

const HIGHLIGHTS = [
  {
    code: '01',
    title: 'Frontend Craft',
    description: 'Modular React interfaces, responsive layouts, and WCAG-conscious accessibility.',
  },
  {
    code: '02',
    title: 'Backend & APIs',
    description: 'RESTful Express services with strict validation, rate limiting, and error handling.',
  },
  {
    code: '03',
    title: 'Databases',
    description: 'Schema design, indexing, and query optimization in MongoDB and MySQL.',
  },
];

export function HomePage() {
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
    []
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
    []
  );

  return (
    <>
      <Hero />

      {/* Editorial Manifesto & Core Engineering Disciplines */}
      <section className="home-intro-section" aria-labelledby="home-intro-heading">
        <div className="container">
          <div className="home-manifesto-grid">
            <ScrollReveal className="home-manifesto-lead" yOffset={18}>
              <EditorialHeader
                id="home-intro-heading"
                indexLabel="01"
                eyebrow="Engineering Identity"
                title="Engineering Focus"
                headingTag="h2"
              />
              <p className="home-manifesto-statement">
                Precision software built at the intersection of{' '}
                <span>clean architecture</span> and atmospheric user craft.
              </p>
              <p className="home-intro-text">
                MCA candidate at <strong>MANIT Bhopal</strong> building maintainable, accessible,
                and production-ready web applications with React, Node.js, Express, MongoDB, and MySQL.
              </p>

              <div className="home-intro-actions">
                <Magnet padding={48} magnetStrength={4}>
                  <Button variant="primary" to="/about" withArrow>
                    More About Me
                  </Button>
                </Magnet>
                <Magnet padding={48} magnetStrength={4}>
                  <Button variant="secondary" to="/skills">
                    Explore Skills
                  </Button>
                </Magnet>
              </div>
            </ScrollReveal>

            <div className="home-pillars-ledger">
              {HIGHLIGHTS.map((item, idx) => (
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

      {/* Flagship Featured Projects Preview */}
      <Projects
        featuredOnly
        limit={3}
        title="Featured Projects"
        showViewAll
        animateOnScroll
      />

      {/* Technical Capability Preview Strip */}
      <section className="home-capabilities-section" aria-labelledby="home-capabilities-heading">
        <div className="container">
          <EditorialHeader
            id="home-capabilities-heading"
            indexLabel="02"
            eyebrow="Stack Overview"
            title="Core Capabilities"
            subtitle="Full-stack production engineering spanning UI composition, RESTful services, relational & document stores, and containerized workflows."
            action={
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" to="/skills" withArrow>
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

      {/* Selected Achievements & Credentials Preview */}
      <section className="home-milestones-section" aria-labelledby="home-milestones-heading">
        <div className="container">
          <EditorialHeader
            id="home-milestones-heading"
            indexLabel="03"
            eyebrow="Recognitions & Credentials"
            title="Selected Milestones"
            action={
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" to="/achievements" withArrow>
                  All Milestones
                </Button>
              </Magnet>
            }
          />

          <div className="home-milestones-grid">
            {achievementsData.map((item, idx) => {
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
        </div>
      </section>

      {/* Executive Invitation & Feedback */}
      <section className="home-cta-section" aria-labelledby="home-cta-heading">
        <ScrollReveal className="container home-cta-card" yOffset={18} enableBlur blurStrength={4}>
          <span className="editorial-kicker">04 // Private Collaboration</span>
          <h2 id="home-cta-heading" className="home-cta-title">
            Let&apos;s Build Something Reliable
          </h2>
          <p className="home-cta-text">
            Looking for software engineering roles, internships, or collaborative full-stack projects.
          </p>
          <div className="home-cta-actions">
            <Magnet padding={48} magnetStrength={4}>
              <Button variant="primary" to="/contact" withArrow>
                Get In Touch
              </Button>
            </Magnet>
            <Magnet padding={48} magnetStrength={4}>
              <Button variant="outline" to="/education">
                View Education &amp; Credentials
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
