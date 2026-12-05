import React from 'react';
import aboutPic from '../assets/images/about-picture.webp';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  GlareHover,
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

export function About({ headingTag = 'h2' }) {
  const Heading = headingTag;

  return (
    <section id="about" className="about-section">
      <div className="container">
        <Heading className="section-title">About Me</Heading>

        <div className="about-container">
          <div className="about-image-wrapper">
            <AnimatedContent distance={22}>
              <TiltedCard rotateAmplitude={7} scaleOnHover={1.02}>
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
                </GlareHover>
              </TiltedCard>
            </AnimatedContent>
          </div>

          <ScrollReveal className="about-content" yOffset={16}>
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
                <span className="about-metric-label">Verified Milestones</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default About;
