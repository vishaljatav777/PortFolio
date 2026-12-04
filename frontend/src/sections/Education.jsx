import React from 'react';
import { FaGraduationCap } from 'react-icons/fa';
import {
  AnimatedContent,
  AnimatedList,
  GlareHover,
  ScrollReveal,
  TiltedCard,
} from '../components/animations';
import { educationData } from '../data/educationData';
import './Education.css';

export function Education({ headingTag = 'h2' }) {
  const Heading = headingTag;
  return (
    <section id="education" className="education-section">
      <div className="container">
        <ScrollReveal yOffset={16}>
          <Heading className="section-title">Education</Heading>
        </ScrollReveal>

        <div className="education-timeline">
          {educationData.map((edu, index) => (
            <AnimatedContent
              key={edu.degree}
              className="education-item"
              distance={24}
              delay={index * 0.1}
            >
              <div className="education-dot-container">
                <div className="education-dot" aria-hidden="true">
                  <FaGraduationCap />
                </div>
              </div>

              <TiltedCard rotateAmplitude={5} scaleOnHover={1.015}>
                <GlareHover className="education-glare-wrap">
                  <div className="education-content-card">
                    <h3 className="education-degree">{edu.degree}</h3>
                    <p className="education-institution">{edu.institution}</p>
                    <span className="education-date">{edu.date}</span>
                    <AnimatedList
                      className="education-description"
                      items={edu.details}
                      renderItem={(point) => point}
                    />
                  </div>
                </GlareHover>
              </TiltedCard>
            </AnimatedContent>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Education;
