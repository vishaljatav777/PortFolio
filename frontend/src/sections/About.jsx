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
import { projectsData } from '../data/projectsData';
import { skillCategories } from '../data/skillsData';
import { achievementsData } from '../data/achievementsData';
import './About.css';

const TOTAL_TECHNOLOGIES = skillCategories.reduce(
  (count, category) => count + category.skills.length,
  0
);

const TECHNICAL_INTERESTS = [
  {
    code: '01',
    title: 'Full-Stack Architecture',
    detail: 'Modular React SPAs backed by validation-first Express & Node.js services.',
  },
  {
    code: '02',
    title: 'Database Engineering',
    detail: 'Indexing strategies, relational modeling in MySQL, and document aggregation in MongoDB.',
  },
  {
    code: '03',
    title: 'Interactive Web Craft',
    detail: 'Real-time 3D browser rendering, fluid GPU motion systems, and accessibility compliance.',
  },
  {
    code: '04',
    title: 'Production Reliability',
    detail: 'Graceful degradation, automated testing pipelines, and disciplined security posture.',
  },
];

export function About({ headingTag = 'h2' }) {
  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="container">
        <EditorialHeader
          id="about-heading"
          indexLabel="01"
          eyebrow="Personal Profile"
          title="About Me"
          subtitle="Software developer crafting durable full-stack architecture with editorial restraint."
          headingTag={headingTag}
        />

        <div className="about-monograph-grid">
          <aside className="about-visual-column">
            <AnimatedContent distance={22}>
              <TiltedCard rotateAmplitude={6} scaleOnHover={1.02}>
                <GlareHover className="image-placeholder-about">
                  <img
                    src={aboutPic}
                    alt="Vishal Jatav - About"
                    width={423}
                    height={590}
                    loading="lazy"
                    decoding="async"
                    className="about-img"
                  />
                  <div className="about-portrait-plate">
                    <span>Vishal Jatav</span>
                    <span>MANIT Bhopal &bull; MCA</span>
                  </div>
                </GlareHover>
              </TiltedCard>
            </AnimatedContent>

            <div className="about-metrics" aria-label="Portfolio highlights">
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={projectsData.length} duration={1.1} />+
                </span>
                <span className="about-metric-label">Projects Built</span>
              </div>
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={TOTAL_TECHNOLOGIES} duration={1.2} />+
                </span>
                <span className="about-metric-label">Technologies</span>
              </div>
              <div className="about-metric-item">
                <span className="about-metric-value">
                  <CountUp to={achievementsData.length} duration={1.0} />
                </span>
                <span className="about-metric-label">Milestones</span>
              </div>
            </div>
          </aside>

          <ScrollReveal className="about-story-column" yOffset={16}>
            <div className="about-narrative-block">
              <BlurText as="h3" text="Who I Am" className="about-subtitle" delay={70} />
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
            </div>

            <blockquote className="about-philosophy-quote">
              <span className="about-quote-label">Engineering Philosophy</span>
              <p>
                &ldquo;Great software mirrors flagship engineering: disciplined under the hood,
                effortlessly responsive in motion, and built to endure real-world constraints.&rdquo;
              </p>
            </blockquote>

            <div className="about-interests-block">
              <h3 className="about-interests-heading">Technical Interests</h3>
              <div className="about-interests-grid">
                {TECHNICAL_INTERESTS.map((interest) => (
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
                <Button variant="primary" to="/projects" withArrow>
                  View Selected Work
                </Button>
              </Magnet>
              <Magnet padding={44} magnetStrength={4}>
                <Button variant="outline" to="/resume">
                  Open Resume
                </Button>
              </Magnet>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default About;
