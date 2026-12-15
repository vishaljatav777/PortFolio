import React, { useMemo, useState } from 'react';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  CountUp,
  LogoLoop,
  MagicBento,
  MagicBentoCard,
  TrueFocus,
} from '../components/animations';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { useInView } from '../hooks/useInView';
import './Skills.css';

const SPAN_PATTERN = [
  'skills-span-5',
  'skills-span-7',
  'skills-span-7',
  'skills-span-5',
  'skills-span-7',
  'skills-span-5',
];

const CATEGORY_BRIEFS = {
  Languages: 'Typed, procedural & object-oriented problem solving across systems and web runtimes.',
  'Web Technologies': 'Semantic markup, modern CSS layout engines, and responsive utility composition.',
  'Frameworks & Libraries': 'Component architecture, REST API servers, middleware pipelines, and SPA routing.',
  Databases: 'Indexed relational schemas and scalable document-store modeling.',
  'Tools & Platforms': 'Version control workflows, containerization, and API contract verification.',
  'Core Concepts': 'Algorithmic analysis, modular abstraction, and durable OOP boundaries.',
};

export function Skills({ headingTag = 'h2', animateOnScroll = false }) {
  const { skillCategories } = usePortfolioContent();
  const totalSkills = skillCategories.reduce((sum, cat) => sum + cat.skills.length, 0);
  const [selectedDomain, setSelectedDomain] = useState('All');
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.15 });
  const visibilityClass = !animateOnScroll || isInView ? 'section-visible' : 'section-hidden';

  const visibleCategories = useMemo(() => {
    if (selectedDomain === 'All') return skillCategories;
    return skillCategories.filter((cat) => cat.title === selectedDomain);
  }, [selectedDomain, skillCategories]);

  const skillMarqueeItems = useMemo(
    () =>
      skillCategories.flatMap((category) =>
        category.skills.map((skill) => {
          const Icon = skill.icon;
          return {
            id: `${category.title}-${skill.name}`,
            label: skill.name,
            node: (
              <span className="skills-loop-item">
                {skill.imageUrl ? (
                  <img src={skill.imageUrl} alt="" className="skill-custom-icon" aria-hidden="true" />
                ) : (
                  <Icon className={`skill-icon ${skill.className || ''}`} aria-hidden="true" />
                )}
                <span>{skill.name}</span>
              </span>
            ),
          };
        })
      ),
    [skillCategories]
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`skills-section ${visibilityClass}`}
      aria-labelledby="skills-heading"
    >
      <div className="container">
        <EditorialHeader
          id="skills-heading"
          indexLabel="03"
          eyebrow="Technical Stack"
          title="Technical Skills"
          subtitle="Programming languages, web frameworks, databases, and developer tools used across my projects."
          headingTag={headingTag}
          action={
            <div className="skills-telemetry-badge monolith-surface">
              <div className="skills-telemetry-metric">
                <span className="skills-telemetry-val">
                  <CountUp to={skillCategories.length} duration={0.9} />
                </span>
                <span className="skills-telemetry-label">Domains</span>
              </div>
              <span className="skills-telemetry-sep" aria-hidden="true" />
              <div className="skills-telemetry-metric">
                <span className="skills-telemetry-val">
                  <CountUp to={totalSkills} duration={1.1} />
                </span>
                <span className="skills-telemetry-label">Technologies</span>
              </div>
            </div>
          }
        />

        <div className="skills-focus-strip">
          <TrueFocus
            sentence="Languages Frameworks Databases Engineering"
            blurAmount={2.5}
            pauseBetweenAnimations={1.6}
          />
        </div>

        <div
          className="skills-domain-filter"
          role="group"
          aria-label="Filter engineering capability domains"
        >
          {['All', ...skillCategories.map((c) => c.title)].map((domain) => (
            <button
              key={domain}
              type="button"
              className={`skills-filter-tab ${selectedDomain === domain ? 'is-active' : ''}`}
              aria-pressed={selectedDomain === domain}
              onClick={() => setSelectedDomain(domain)}
            >
              {domain === 'All' ? 'All Systems' : domain}
            </button>
          ))}
        </div>

        <MagicBento className="skills-grid">
          {visibleCategories.map((category, index) => {
            const spanClass =
              selectedDomain === 'All'
                ? SPAN_PATTERN[index % SPAN_PATTERN.length]
                : 'skills-span-12';
            const indexNum = String(index + 1).padStart(2, '0');

            return (
              <AnimatedContent
                key={category.title}
                className={`skills-slot ${spanClass}`}
                distance={20}
                delay={index * 0.06}
              >
                <MagicBentoCard className="skill-category-card monolith-surface">
                  <div className="skill-card-head">
                    <div className="skill-card-meta">
                      <span className="skill-card-index">MODULE {indexNum}</span>
                      <span className="skill-card-count">
                        {category.skills.length} {category.skills.length === 1 ? 'Unit' : 'Units'}
                      </span>
                    </div>
                    <h3 className="category-title">{category.title}</h3>
                    {CATEGORY_BRIEFS[category.title] && (
                      <p className="category-brief">{CATEGORY_BRIEFS[category.title]}</p>
                    )}
                  </div>

                  <div className="skills-list">
                    {category.skills.map((skill) => {
                      const Icon = skill.icon;
                      return (
                        <div key={skill.name} className="skill-item">
                          <span className="skill-icon-wrapper" aria-hidden="true">
                            {skill.imageUrl ? (
                              <img src={skill.imageUrl} alt="" className="skill-custom-icon" />
                            ) : (
                              <Icon className={`skill-icon ${skill.className || ''}`} />
                            )}
                          </span>
                          <span className="skill-name">{skill.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </MagicBentoCard>
              </AnimatedContent>
            );
          })}
        </MagicBento>

        <div className="skills-marquee-wrap">
          <LogoLoop
            logos={skillMarqueeItems}
            speed={34}
            direction="right"
            pauseOnHover
            ariaLabel="All technical skills"
          />
        </div>

        <div className="skills-workflow-grid" aria-label="Development and deployment workflows">
          <div className="skills-workflow-card monolith-surface">
            <span className="editorial-kicker">Workflow // 01</span>
            <h3>Development Workflow</h3>
            <p>
              Modular Git branching, ESLint verification, Vitest &amp; Node test suites, REST API
              input validation, and containerized local tooling with Docker.
            </p>
          </div>
          <div className="skills-workflow-card monolith-surface">
            <span className="editorial-kicker">Workflow // 02</span>
            <h3>Deployment &amp; Operations</h3>
            <p>
              Production React/Vite hosting on Vercel paired with Node.js/Express APIs on Render,
              MongoDB Atlas persistence, security headers, and first-party API rewrites.
            </p>
          </div>
          <div className="skills-workflow-card monolith-surface">
            <span className="editorial-kicker">Skills in Action</span>
            <h3>See This Stack Deployed</h3>
            <p>
              Every confirmed language, framework, and database above is applied directly across
              interactive projects in the showcase.
            </p>
            <div className="skills-workflow-action">
              <Button variant="primary" animation="technical-scan" to="/projects" withArrow>
                View Projects Built With This Stack
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Skills;
