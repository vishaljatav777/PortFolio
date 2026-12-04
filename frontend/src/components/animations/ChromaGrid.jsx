import React from 'react';
import './ChromaGrid.css';

/**
 * React Bits-style ChromaGrid container with cursor accent highlight framing.
 */
export function ChromaGrid({ children, className = '' }) {
  return <div className={`rb-chroma-grid ${className}`.trim()}>{children}</div>;
}

export default ChromaGrid;
