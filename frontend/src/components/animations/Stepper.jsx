import React, { Children, useState } from 'react';
import { motion as Motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './Stepper.css';

export function Step({ children, className = '' }) {
  return <div className={`rb-step-panel ${className}`.trim()}>{children}</div>;
}

/**
 * React Bits-style Stepper component (Motion powered, keyboard-accessible).
 */
export function Stepper({
  children,
  initialStep = 1,
  onStepChange,
  stepLabels = [],
  className = '',
}) {
  const steps = Children.toArray(children);
  const [currentStep, setCurrentStep] = useState(
    Math.min(Math.max(initialStep, 1), Math.max(steps.length, 1))
  );
  const reducedMotion = useReducedMotion();

  if (!steps.length) return null;

  const selectStep = (nextStep) => {
    setCurrentStep(nextStep);
    if (typeof onStepChange === 'function') {
      onStepChange(nextStep);
    }
  };

  const activeContent = steps[currentStep - 1];

  return (
    <div className={`rb-stepper ${className}`.trim()}>
      <div className="rb-stepper-indicators" role="tablist" aria-label="Steps">
        {steps.map((_, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === currentStep;
          const label = stepLabels[idx] || `Step ${stepNumber}`;

          return (
            <button
              key={stepNumber}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'step' : undefined}
              className={`rb-stepper-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => selectStep(stepNumber)}
            >
              <span className="rb-stepper-dot">{stepNumber}</span>
              <span className="rb-stepper-label">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="rb-stepper-content" role="tabpanel">
        {reducedMotion ? (
          activeContent
        ) : (
          <Motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {activeContent}
          </Motion.div>
        )}
      </div>
    </div>
  );
}

export default Stepper;
