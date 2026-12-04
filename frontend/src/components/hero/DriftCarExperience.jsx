import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';
import {
  createAutomotiveStudio,
  loadBmwM4Model,
  projectScreenToGround,
} from './carModelLoader';
import { createInitialCarPose, stepDriftPhysics } from './driftPhysics';
import './DriftCarExperience.css';

function computeDesiredWorldLength(camera, width, height) {
  const targetPx = Math.min(180, Math.max(132, width * 0.125));
  const halfPx = targetPx * 0.5;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const pLeft = projectScreenToGround(camera, cx - halfPx, cy, width, height, new THREE.Vector3());
  const pRight = projectScreenToGround(camera, cx + halfPx, cy, width, height, new THREE.Vector3());
  const dist = pLeft.distanceTo(pRight);
  return Number.isFinite(dist) && dist > 0.2 ? dist : 4.2;
}

function getActiveThemeMode() {
  if (typeof document === 'undefined') return 'dark';
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'light' || explicit === 'dark') return explicit;
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

function drawDriftParticles2D(ctx, state, themeMode) {
  const isLight = themeMode === 'light';

  // Render fading asphalt tire skid marks
  ctx.lineCap = 'round';
  for (const mark of state.skidMarks) {
    const lifeRatio = Math.max(mark.life / mark.maxLife, 0);
    const alpha = mark.alpha * lifeRatio;
    if (alpha <= 0.01) continue;

    ctx.strokeStyle = isLight
      ? `rgba(23, 22, 20, ${alpha.toFixed(3)})`
      : `rgba(168, 137, 82, ${(alpha * 0.48).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(mark.x1, mark.y1);
    ctx.lineTo(mark.x2, mark.y2);
    ctx.stroke();
  }

  // Render billowing rear-wheel tire smoke puffs
  for (const puff of state.smokeParticles) {
    const progress = 1 - Math.max(puff.life / puff.maxLife, 0);
    const radius = puff.radius + (puff.maxRadius - puff.radius) * progress;
    const alpha = puff.alpha * (1 - progress) * (1 - progress);
    if (alpha <= 0.008) continue;

    const grad = ctx.createRadialGradient(puff.x, puff.y, radius * 0.12, puff.x, puff.y, radius);
    if (isLight) {
      grad.addColorStop(0, `rgba(87, 83, 77, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(87, 83, 77, 0)');
    } else {
      grad.addColorStop(0, `rgba(225, 221, 213, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(169, 169, 169, 0)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Lightweight 2D Canvas vehicle fallback rendered automatically whenever WebGL
 * is unavailable or reduced-GPU mobile mode is active.
 */
function drawFallbackCoupe2D(ctx, state) {
  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.rotate(state.heading);

  // Contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-2, 3, 40, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Headlight beams
  const beamGrad = ctx.createLinearGradient(30, 0, 110, 0);
  beamGrad.addColorStop(0, 'rgba(224, 200, 141, 0.24)');
  beamGrad.addColorStop(1, 'rgba(224, 200, 141, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(30, -9);
  ctx.lineTo(108, -28);
  ctx.lineTo(108, 28);
  ctx.lineTo(30, 9);
  ctx.closePath();
  ctx.fill();

  // Obsidian widebody silhouette
  ctx.fillStyle = '#0d0d0f';
  ctx.strokeStyle = 'rgba(225, 221, 213, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-34, -14.5, 68, 29, 7);
  ctx.fill();
  ctx.stroke();

  // Cabin smoked glass
  ctx.fillStyle = '#1d1e22';
  ctx.beginPath();
  ctx.roundRect(-16, -10.5, 28, 21, 5);
  ctx.fill();

  // Champagne halo headlights
  ctx.fillStyle = '#e0c88d';
  ctx.fillRect(31, -11, 3, 5);
  ctx.fillRect(31, 6, 3, 5);

  // Crimson rear taillight blades
  const tailAlpha = 0.65 + state.brakingIntensity * 0.35;
  ctx.fillStyle = `rgba(207, 100, 100, ${tailAlpha.toFixed(2)})`;
  ctx.fillRect(-35, -11, 2.5, 6);
  ctx.fillRect(-35, 5, 2.5, 6);

  ctx.restore();
}

/**
 * Lazy-loaded BMW M-inspired 3D cursor-following & drift experience for the Hero section.
 * Desktop uses full cursor drift + WebGL 3D coupe + rear smoke/skid FX (with 2D Canvas fallback).
 * Mobile uses gentle idle cruising; prefers-reduced-motion renders a calm static park silhouette.
 */
export function DriftCarExperience() {
  const containerRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  useEffect(() => {
    const container = containerRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!container || !fxCanvas || reducedMotion) return undefined;

    const fxCtx = fxCanvas.getContext('2d');
    if (!fxCtx) return undefined;

    const hostSection = container.closest('.hero-section') || container;
    let width = Math.max(container.clientWidth || 1000, 320);
    let height = Math.max(container.clientHeight || 640, 320);

    const carState = createInitialCarPose(width, height);
    const target = { x: carState.x, y: carState.y, active: false };
    let themeMode = getActiveThemeMode();

    // Photorealistic Three.js PBR studio & async GLB loader (desktop first, seamless Canvas2D fallback)
    let isDisposed = false;
    const abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let studio = null;
    let webglCanvas = null;
    let carRig = null;
    const groundPos = new THREE.Vector3();

    const canAttemptWebGL =
      !isTouch &&
      typeof window !== 'undefined' &&
      typeof window.WebGLRenderingContext !== 'undefined';

    if (canAttemptWebGL) {
      try {
        webglCanvas = document.createElement('canvas');
        webglCanvas.className = 'drift-car-webgl';
        webglCanvas.setAttribute('aria-hidden', 'true');
        studio = createAutomotiveStudio(webglCanvas, { width, height, themeMode });
        container.appendChild(webglCanvas);

        loadBmwM4Model({ signal: abortController?.signal })
          .then((loadedRig) => {
            if (isDisposed || !studio) {
              loadedRig.dispose();
              return;
            }
            const worldLen = computeDesiredWorldLength(studio.camera, width, height);
            const scaleFactor = worldLen / loadedRig.lengthWorld;
            loadedRig.carRoot.scale.setScalar(scaleFactor);
            studio.scene.add(loadedRig.carRoot);
            carRig = loadedRig;
          })
          .catch(() => {
            // Keep smooth 2D fallback silhouette if GLB fails to load or is aborted
          });
      } catch {
        studio = null;
        if (webglCanvas && webglCanvas.parentNode === container) {
          container.removeChild(webglCanvas);
        }
        webglCanvas = null;
      }
    }

    const syncSizes = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(container.clientWidth || 1000, 320);
      height = Math.max(container.clientHeight || 640, 320);

      fxCanvas.width = Math.round(width * dpr);
      fxCanvas.height = Math.round(height * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (studio) {
        studio.resize(width, height);
        if (carRig) {
          const worldLen = computeDesiredWorldLength(studio.camera, width, height);
          carRig.carRoot.scale.setScalar(worldLen / carRig.lengthWorld);
        }
      }
    };

    syncSizes();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSizes) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    }

    const themeObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            themeMode = getActiveThemeMode();
            studio?.setTheme(themeMode);
          })
        : null;
    if (themeObserver) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }

    const handleMouseMove = (event) => {
      const rect = container.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      target.active = true;
    };

    const handleMouseLeave = () => {
      target.active = false;
    };

    if (!isTouch) {
      hostSection.addEventListener('mousemove', handleMouseMove, { passive: true });
      hostSection.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    }

    let rafId;
    let lastTime = performance.now();
    let idleClock = 0;

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      idleClock += dt;

      // Mobile or desktop idle figure-8 showcase cruise when user cursor isn't driving
      if (isTouch || !target.active) {
        const anchorX = isTouch ? width * 0.5 : width * 0.72;
        const anchorY = isTouch ? height * 0.78 : height * 0.64;
        const sweepX = isTouch ? width * 0.24 : width * 0.14;
        const sweepY = isTouch ? 24 : 52;
        target.x = anchorX + Math.sin(idleClock * 0.55) * sweepX;
        target.y = anchorY + Math.sin(idleClock * 1.1) * sweepY;
      }

      stepDriftPhysics(carState, target, dt, { width, height });

      fxCtx.clearRect(0, 0, width, height);
      drawDriftParticles2D(fxCtx, carState, themeMode);

      if (studio && carRig) {
        // Subtle cinematic camera response to lateral drift intensity
        const camOffsetX = Math.sin(carState.heading) * carState.driftIntensity * -0.42;
        studio.camera.position.set(camOffsetX, 20, 14.5);
        studio.camera.lookAt(0, 0, 0);
        studio.camera.updateMatrixWorld();

        projectScreenToGround(studio.camera, carState.x, carState.y, width, height, groundPos);
        carRig.carRoot.position.set(groundPos.x, 0, groundPos.z);
        carRig.carRoot.rotation.y = Math.PI * 0.5 - carState.heading;

        // Subtle aerodynamic body roll & squat/dive suspension physics
        carRig.chassisPivot.rotation.z = carState.rollAngle * 0.85;
        carRig.chassisPivot.rotation.x = -carState.pitchAngle * 0.85;

        studio.updateKeyShadowAnchor(groundPos.x, groundPos.z);
        carRig.updateEffects({
          brakingIntensity: carState.brakingIntensity,
          themeMode,
        });

        studio.renderer.render(studio.scene, studio.camera);
      } else {
        drawFallbackCoupe2D(fxCtx, carState);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      abortController?.abort();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (themeObserver) themeObserver.disconnect();
      if (!isTouch) {
        hostSection.removeEventListener('mousemove', handleMouseMove);
        hostSection.removeEventListener('mouseleave', handleMouseLeave);
      }
      if (webglCanvas && webglCanvas.parentNode === container) {
        container.removeChild(webglCanvas);
      }
      carRig?.dispose?.();
      studio?.dispose?.();
    };
  }, [isTouch, reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="drift-car-layer drift-car-reduced" aria-hidden="true">
        <svg className="drift-car-static-svg" viewBox="0 0 160 64" width="160" height="64">
          <path
            d="M14 20 C16 14 26 11 46 11 L110 11 C132 11 146 17 148 25 L148 39 C146 47 132 53 110 53 L46 53 C26 53 16 50 14 44 Z"
            fill="var(--bg-elevated)"
            stroke="var(--accent-primary)"
            strokeWidth="1.2"
          />
          <path
            d="M44 17 C60 15 92 15 108 19 C114 23 114 41 108 45 C92 49 60 49 44 47 C38 41 38 23 44 17 Z"
            fill="var(--bg-primary)"
          />
          <path d="M142 18 L148 20 L148 26 L142 25 Z" fill="var(--gold-champagne)" />
          <path d="M142 39 L148 38 L148 44 L142 46 Z" fill="var(--gold-champagne)" />
          <path d="M12 19 L16 19 L16 27 L12 27 Z" fill="var(--color-danger)" />
          <path d="M12 37 L16 37 L16 45 L12 45 Z" fill="var(--color-danger)" />
        </svg>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="drift-car-layer" aria-hidden="true">
      <canvas ref={fxCanvasRef} className="drift-car-fx-canvas" />
    </div>
  );
}

export default DriftCarExperience;
