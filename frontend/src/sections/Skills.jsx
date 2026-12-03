import React from 'react';
import { skillCategories } from '../data/skillsData';
import { useInView } from '../hooks/useInView';
import './Skills.css';

export function Skills({ headingTag = 'h2', animateOnScroll = false }) {
  const Heading = headingTag;
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.15 });
  const visibilityClass = !animateOnScroll || isInView ? 'section-visible' : 'section-hidden';

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`skills-section ${visibilityClass}`}
    >
      <div className="container">
        <Heading className="section-title">Technical Skills</Heading>

        <div className="skills-grid">
          {skillCategories.map((category, index) => (
            <div key={index} className="skill-category-card">
              <h3 className="category-title">{category.title}</h3>
              <div className="skills-list">
                {category.skills.map((skill, i) => {
                  const Icon = skill.icon;
                  return (
                    <div key={i} className="skill-item">
                      <span className="skill-icon-wrapper">
                        <Icon className={`skill-icon ${skill.className || ''}`} />
                      </span>
                      <span className="skill-name">{skill.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
