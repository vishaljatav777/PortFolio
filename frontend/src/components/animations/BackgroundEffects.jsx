import React from 'react';
import './BackgroundEffects.css';

export function BackgroundStyles({ variant = 'dark-veil', className = '' }) {
  return <div className={`rb-bg-fx rb-bg-${variant} ${className}`.trim()} aria-hidden="true" />;
}

export default BackgroundStyles;
