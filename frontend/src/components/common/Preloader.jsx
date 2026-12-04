import React, { useEffect, useState } from 'react';
import './Preloader.css';

// Medium duration (~2.2s–2.6s total) for the 4-stage Code Transformation sequence
const TRANSFORM_MIN_DURATION_MS = 2200;
const TRANSFORM_MAX_WAIT_MS = 2650;
const EXIT_TRANSITION_MS = 380;
const REDUCED_MOTION_DURATION_MS = 220;
const REDUCED_MOTION_EXIT_MS = 100;

// Stage 1 -> Stage 2: Code fragments that emerge peripherally and converge into the core mark
const CODE_FRAGMENTS = [
  { id: 'const', label: 'const', tx: '-152px', ty: '-92px', delay: '0.04s', tone: 'accent' },
  { id: 'braces', label: '{ }', tx: '150px', ty: '-86px', delay: '0.1s', tone: 'secondary' },
  { id: 'arrow', label: '=>', tx: '-174px', ty: '4px', delay: '0.16s', tone: 'secondary' },
  { id: 'jsx', label: '< />', tx: '170px', ty: '8px', delay: '0.22s', tone: 'accent' },
  { id: 'fn', label: 'fn()', tx: '-136px', ty: '96px', delay: '0.28s', tone: 'accent' },
  { id: 'semi', label: ';', tx: '142px', ty: '94px', delay: '0.34s', tone: 'secondary' },
  { id: 'return', label: 'return', tx: '-24px', ty: '-132px', delay: '0.14s', tone: 'muted' },
  { id: 'export', label: 'export', tx: '28px', ty: '128px', delay: '0.26s', tone: 'muted' },
];

// Controlled convergence energy nodes active strictly during Stage 2
const CONVERGENCE_NODES = [
  { id: 'n1', angle: '0deg', delay: '0.72s' },
  { id: 'n2', angle: '90deg', delay: '0.82s' },
  { id: 'n3', angle: '180deg', delay: '0.76s' },
  { id: 'n4', angle: '270deg', delay: '0.86s' },
];

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Initial-mount Code Transformation portfolio preloader (Style D).
 * Stages:
 * 1. Code emergence — syntax fragments appear around the stage.
 * 2. Code transformation — fragments converge into SVG code-bracket geometry.
 * 3. Formation — the existing VJ. identity mark stabilizes with a restrained highlight.
 * 4. Website reveal — smooth fade reveal into the ready portfolio (independent of API calls).
 */
export function Preloader({ onComplete }) {
  const [phase, setPhase] = useState('transforming'); // 'transforming' | 'exiting' | 'done'

  useEffect(() => {
    if (phase === 'done') return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [phase]);

  useEffect(() => {
    let minElapsed = false;
    let pageReady = typeof document === 'undefined' || document.readyState === 'complete';
    let exitStarted = false;
    let minTimerId;
    let maxTimerId;
    let unmountTimerId;

    const reducedMotion = prefersReducedMotion();
    const minDuration = reducedMotion ? REDUCED_MOTION_DURATION_MS : TRANSFORM_MIN_DURATION_MS;
    const maxDuration = reducedMotion ? REDUCED_MOTION_DURATION_MS : TRANSFORM_MAX_WAIT_MS;
    const exitDuration = reducedMotion ? REDUCED_MOTION_EXIT_MS : EXIT_TRANSITION_MS;

    const beginExit = () => {
      if (exitStarted) return;
      exitStarted = true;
      setPhase('exiting');

      unmountTimerId = window.setTimeout(() => {
        setPhase('done');
        if (typeof onComplete === 'function') {
          onComplete();
        }
      }, exitDuration);
    };

    const tryExit = () => {
      if (minElapsed && pageReady) {
        beginExit();
      }
    };

    const handleWindowLoad = () => {
      pageReady = true;
      tryExit();
    };

    if (!pageReady) {
      window.addEventListener('load', handleWindowLoad, { once: true });
    }

    minTimerId = window.setTimeout(() => {
      minElapsed = true;
      tryExit();
    }, minDuration);

    // Guarantee reveal never stalls on slow external fonts or images
    maxTimerId = window.setTimeout(() => {
      beginExit();
    }, maxDuration);

    return () => {
      window.removeEventListener('load', handleWindowLoad);
      window.clearTimeout(minTimerId);
      window.clearTimeout(maxTimerId);
      window.clearTimeout(unmountTimerId);
    };
  }, [onComplete]);

  if (phase === 'done') {
    return null;
  }

  return (
    <div
      className={`preloader-overlay ${phase === 'exiting' ? 'preloader-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy={phase === 'transforming'}
      aria-label="Loading portfolio"
    >
      <div className="preloader-grid" aria-hidden="true" />
      <div className="preloader-aura preloader-aura-primary" aria-hidden="true" />
      <div className="preloader-aura preloader-aura-secondary" aria-hidden="true" />

      <div className="preloader-stage">
        {/* Stage 1 & 2: Peripheral Code Emergence -> Central Convergence */}
        <div className="preloader-code-field" aria-hidden="true">
          {CODE_FRAGMENTS.map((fragment) => (
            <span
              key={fragment.id}
              className={`preloader-fragment preloader-fragment-${fragment.tone}`}
              style={{
                '--tx': fragment.tx,
                '--ty': fragment.ty,
                '--delay': fragment.delay,
              }}
            >
              {fragment.label}
            </span>
          ))}

          {CONVERGENCE_NODES.map((node) => (
            <span
              key={node.id}
              className="preloader-node"
              style={{
                '--node-angle': node.angle,
                '--node-delay': node.delay,
              }}
            />
          ))}
        </div>

        {/* Stage 2 -> 3: Abstract Code-Bracket Vector Mark Framing the Existing VJ. Identity */}
        <div className="preloader-identity">
          <div className="preloader-mark">
            <svg
              className="preloader-brackets-svg"
              viewBox="0 0 180 96"
              width="180"
              height="96"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="preloader-vector-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--preloader-accent)" />
                  <stop offset="100%" stopColor="var(--preloader-accent-secondary)" />
                </linearGradient>
              </defs>

              {/* Left angled bracket path sketched during convergence */}
              <path
                className="preloader-vector-path preloader-vector-left"
                d="M 46 18 L 16 48 L 46 78"
                fill="none"
                stroke="url(#preloader-vector-grad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Right angled bracket path sketched during convergence */}
              <path
                className="preloader-vector-path preloader-vector-right"
                d="M 134 18 L 164 48 L 134 78"
                fill="none"
                stroke="url(#preloader-vector-grad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Subtle stabilization rails top & bottom */}
              <line
                className="preloader-vector-rail"
                x1="62"
                y1="14"
                x2="118"
                y2="14"
                stroke="var(--preloader-rail)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                className="preloader-vector-rail"
                x1="62"
                y1="82"
                x2="118"
                y2="82"
                stroke="var(--preloader-rail)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="preloader-monogram-wrap">
              <span className="preloader-monogram">
                VJ<span className="preloader-monogram-dot">.</span>
              </span>
              <span className="preloader-highlight-sweep" aria-hidden="true" />
            </div>
          </div>

          <p className="preloader-signature">VISHAL JATAV</p>
        </div>
      </div>
    </div>
  );
}

export default Preloader;
