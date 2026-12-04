import React, { useMemo } from 'react';
import {
  AnimatedContent,
  CountUp,
  LogoLoop,
  MagicBento,
  MagicBentoCard,
  ScrollReveal,
  TrueFocus,
} from '../components/animations';
import { skillCategories } from '../data/skillsData';
import { useInView } from '../hooks/useInView';
import './Skills.css';

const TOTAL_SKILLS = skillCategories.reduce((sum, cat) => sum + cat.skills.length, 0);

export function Skills({ headingTag = 'h2', animateOnScroll = false }) {
  const Heading = headingTag;
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.15 });
  const visibilityClass = !animateOnScroll || isInView ? 'section-visible' : 'section-hidden';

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
                <Icon className={`skill-icon ${skill.className || ''}`} aria-hidden="true" />
                <span>{skill.name}</span>
              </span>
            ),
          };
        })
      ),
    []
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`skills-section ${visibilityClass}`}
    >
      <div className="container">
        <ScrollReveal yOffset={16}>
          <Heading className="section-title">Technical Skills</Heading>
          <div className="skills-intro-meta">
            <TrueFocus
              sentence="Languages Frameworks Databases Engineering"
              blurAmount={2.5}
              pauseBetweenAnimations={1.6}
            />
            <p className="skills-count-summary">
              <CountUp to={skillCategories.length} duration={0.9} /> specialized domains &bull;{' '}
              <CountUp to={TOTAL_SKILLS} duration={1.1} /> verified technologies
            </p>
          </div>
        </ScrollReveal>

        <MagicBento className="skills-grid">
          {skillCategories.map((category, index) => (
            <AnimatedContent key={category.title} distance={20} delay={index * 0.06}>
              <MagicBentoCard className="skill-category-card">
                <h3 className="category-title">{category.title}</h3>
                <div className="skills-list">
                  {category.skills.map((skill) => {
                    const Icon = skill.icon;
                    return (
                      <div key={skill.name} className="skill-item">
                        <span className="skill-icon-wrapper" aria-hidden="true">
                          <Icon className={`skill-icon ${skill.className || ''}`} />
                        </span>
                        <span className="skill-name">{skill.name}</span>
                      </div>
                    );
                  })}
                </div>
              </MagicBentoCard>
            </AnimatedContent>
          ))}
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
      </div>
    </section>
  );
}

export default Skills;
