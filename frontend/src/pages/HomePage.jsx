import React, { useMemo } from 'react';
import { Hero } from '../sections/Hero';
import { Projects } from '../sections/Projects';
import { Button } from '../components/common/Button';
import { WebsiteRating } from '../components/feedback/WebsiteRating';
import {
  AnimatedContent,
  LogoLoop,
  Magnet,
  ScrollReveal,
  SpotlightCard,
} from '../components/animations';
import { skillCategories } from '../data/skillsData';
import './HomePage.css';

const HIGHLIGHTS = [
  {
    title: 'Frontend Craft',
    description: 'Modular React interfaces, responsive layouts, and WCAG-conscious accessibility.',
  },
  {
    title: 'Backend & APIs',
    description: 'RESTful Express services with strict validation, rate limiting, and error handling.',
  },
  {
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

  return (
    <>
      <Hero />

      <section className="home-intro-section" aria-labelledby="home-intro-heading">
        <div className="container home-intro-card">
          <ScrollReveal yOffset={16}>
            <h2 id="home-intro-heading" className="section-title">
              Engineering Focus
            </h2>
            <p className="home-intro-text">
              MCA candidate at <strong>MANIT Bhopal</strong> building maintainable, accessible,
              and production-ready web applications with React, Node.js, Express, MongoDB, and MySQL.
            </p>
          </ScrollReveal>

          <div className="home-intro-highlights">
            {HIGHLIGHTS.map((item, idx) => (
              <AnimatedContent key={item.title} distance={20} delay={idx * 0.08}>
                <SpotlightCard className="home-highlight-item">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>

          <div className="home-tech-loop-wrap">
            <LogoLoop logos={techLogos} speed={32} pauseOnHover ariaLabel="Core technologies" />
          </div>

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
        </div>
      </section>

      <Projects
        featuredOnly
        limit={3}
        title="Featured Projects"
        showViewAll
        animateOnScroll
      />

      <section className="home-cta-section" aria-labelledby="home-cta-heading">
        <ScrollReveal className="container home-cta-card" yOffset={18} enableBlur blurStrength={4}>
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
