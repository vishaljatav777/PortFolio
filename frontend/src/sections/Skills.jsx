import React from 'react';
import { skillCategories } from '../data/skillsData';
import { useInView } from '../hooks/useInView';
import './Skills.css';

export function Skills() {
  const { ref: sectionRef, isInView } = useInView({ threshold: 0.15 });

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`skills-section ${isInView ? 'section-visible' : 'section-hidden'}`}
    >
      <div className="container">
        <h2 className="section-title">Technical Skills</h2>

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
