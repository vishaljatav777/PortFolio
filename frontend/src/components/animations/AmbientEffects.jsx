import React from 'react';
import { BackgroundStyles } from './BackgroundEffects';

/**
 * React Bits-style DarkVeil / GridScan / LightRays lightweight ambient layers.
 */
export function DarkVeil({ className = '' }) {
  return <BackgroundStyles variant="dark-veil" className={className} />;
}

export function GridScan({ className = '' }) {
  return <BackgroundStyles variant="grid-scan" className={className} />;
}

export function LightRays({ className = '' }) {
  return <BackgroundStyles variant="light-rays" className={className} />;
}
