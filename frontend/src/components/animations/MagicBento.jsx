import React from 'react';
import { SpotlightCard } from './SpotlightCard';
import './MagicBento.css';

/**
 * React Bits-style MagicBento grid layout built on theme-aware SpotlightCards.
 */
export function MagicBento({ children, className = '' }) {
  return <div className={`rb-magic-bento ${className}`.trim()}>{children}</div>;
}

export function MagicBentoCard({ children, className = '', spotlightColor }) {
  return (
    <SpotlightCard
      className={`rb-magic-bento-card ${className}`.trim()}
      spotlightColor={spotlightColor}
    >
      {children}
    </SpotlightCard>
  );
}

export default MagicBento;
