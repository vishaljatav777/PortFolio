import React from 'react';
import { Hero } from '../sections/Hero';
import { Projects } from '../sections/Projects';
import { Button } from '../components/common/Button';
import './HomePage.css';

export function HomePage() {
  return (
    <>
      <Hero />

      <section className="home-intro-section" aria-labelledby="home-intro-heading">
        <div className="container home-intro-card">
          <h2 id="home-intro-heading" className="section-title">
            Engineering Focus
          </h2>
          <p className="home-intro-text">
            MCA candidate at <strong>MANIT Bhopal</strong> building maintainable, accessible,
            and production-ready web applications with React, Node.js, Express, MongoDB, and MySQL.
          </p>

          <div className="home-intro-highlights">
            <div className="home-highlight-item">
              <h3>Frontend Craft</h3>
              <p>Modular React interfaces, responsive layouts, and WCAG-conscious accessibility.</p>
            </div>
            <div className="home-highlight-item">
              <h3>Backend &amp; APIs</h3>
              <p>RESTful Express services with strict validation, rate limiting, and error handling.</p>
            </div>
            <div className="home-highlight-item">
              <h3>Databases</h3>
              <p>Schema design, indexing, and query optimization in MongoDB and MySQL.</p>
            </div>
          </div>

          <div className="home-intro-actions">
            <Button variant="primary" to="/about">
              More About Me
            </Button>
            <Button variant="secondary" to="/skills">
              Explore Skills
            </Button>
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
        <div className="container home-cta-card">
          <h2 id="home-cta-heading" className="home-cta-title">
            Let&apos;s Build Something Reliable
          </h2>
          <p className="home-cta-text">
            Looking for software engineering roles, internships, or collaborative full-stack projects.
          </p>
          <div className="home-cta-actions">
            <Button variant="primary" to="/contact">
              Get In Touch
            </Button>
            <Button variant="outline" to="/education">
              View Education &amp; Credentials
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;

