import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Hero } from '../sections/Hero';
import { DriftCarExperience } from '../components/hero/DriftCarExperience';
import * as THREE from 'three';
import {
  createInitialCarPose,
  MAX_SKID_SEGMENTS,
  MAX_SMOKE_PARTICLES,
  stepDriftPhysics,
} from '../components/hero/driftPhysics';
import {
  QUALITY_TIERS,
  classifyMaterialRole,
  detectGraphicsProfile,
  getResponsiveCameraPose,
  upgradeCarMaterials,
} from '../components/hero/carModelLoader';

describe('BMW M-Inspired 3D Cursor & Drift Physics', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('accelerates toward distant cursor target and stays inside hero boundaries', () => {
    const bounds = { width: 1000, height: 640 };
    const state = createInitialCarPose(bounds.width, bounds.height);
    const startX = state.x;

    // Target far to the left
    const target = { x: 160, y: 200 };
    for (let i = 0; i < 45; i += 1) {
      stepDriftPhysics(state, target, 0.016, bounds);
    }

    expect(state.x).toBeLessThan(startX);
    expect(Math.hypot(state.vx, state.vy)).toBeGreaterThan(80);
    expect(state.x).toBeGreaterThanOrEqual(40);
    expect(state.x).toBeLessThanOrEqual(bounds.width - 40);
    expect(state.y).toBeGreaterThanOrEqual(40);
    expect(state.y).toBeLessThanOrEqual(bounds.height - 40);
  });

  it('triggers controlled drift intensity, skid marks, and capped smoke particles on sharp direction reversals', () => {
    const bounds = { width: 1000, height: 640 };
    const state = createInitialCarPose(bounds.width, bounds.height);

    // Accelerate rightwards first
    state.x = 260;
    state.y = 320;
    state.heading = 0;
    state.vx = 360;
    state.vy = 0;

    // Abrupt 90-degree upward turn triggers rear-end lateral slip & effects
    for (let i = 0; i < 20; i += 1) {
      stepDriftPhysics(state, { x: 260, y: 60 }, 0.016, bounds);
    }

    expect(state.driftIntensity).toBeGreaterThan(0.24);
    expect(state.skidMarks.length).toBeGreaterThan(0);
    expect(state.smokeParticles.length).toBeGreaterThan(0);

    // Sustain heavy drift to verify hard memory caps hold
    for (let i = 0; i < 140; i += 1) {
      const targetAngle = (i % 4) * (Math.PI / 2);
      stepDriftPhysics(
        state,
        {
          x: 500 + Math.cos(targetAngle) * 350,
          y: 320 + Math.sin(targetAngle) * 220,
        },
        0.016,
        bounds
      );
    }

    expect(state.skidMarks.length).toBeLessThanOrEqual(MAX_SKID_SEGMENTS);
    expect(state.smokeParticles.length).toBeLessThanOrEqual(MAX_SMOKE_PARTICLES);
  });

  it('decelerates smoothly when arriving at a stationary cursor target', () => {
    const bounds = { width: 1000, height: 640 };
    const state = createInitialCarPose(bounds.width, bounds.height);
    state.x = 400;
    state.y = 300;
    state.vx = 280;
    state.vy = 0;

    for (let i = 0; i < 40; i += 1) {
      stepDriftPhysics(state, { x: 405, y: 300 }, 0.016, bounds);
    }

    expect(Math.hypot(state.vx, state.vy)).toBeLessThan(20);
  });

  it('renders static fallback without animation canvas when prefers-reduced-motion is enabled', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { container } = render(<DriftCarExperience />);
    expect(container.querySelector('.drift-car-reduced')).toBeInTheDocument();
    expect(container.querySelector('.drift-car-fx-canvas')).not.toBeInTheDocument();
  });

  it('attaches mouse tracking non-invasively in Hero and cleans up event listeners on unmount', () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    const mockCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      ellipse: vi.fn(),
      closePath: vi.fn(),
      fillRect: vi.fn(),
      roundRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      setTransform: vi.fn(),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(101);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { unmount: unmountDirect } = render(
      <div className="hero-section">
        <DriftCarExperience />
      </div>
    );
    fireEvent.mouseMove(document.querySelector('.hero-section'), { clientX: 480, clientY: 260 });
    unmountDirect();
    expect(cancelSpy).toHaveBeenCalledWith(101);

    const { container, getByRole, unmount } = render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>
    );

    expect(getByRole('heading', { name: /Vishal Jatav/i })).toBeInTheDocument();
    expect(getByRole('link', { name: 'View My Work' })).toHaveAttribute('href', '/projects');
    expect(getByRole('link', { name: 'Download CV' })).toBeInTheDocument();

    fireEvent.mouseMove(container.querySelector('#home'), { clientX: 540, clientY: 280 });
    unmount();
  });

  it('classifies GLB material slots accurately, separates dual front/rear LEDs, and calibrates outer lamp covers', () => {
    expect(classifyMaterialRole('Meshesbody151Mtl')).toBe('paint');
    expect(classifyMaterialRole('Mesheslivery1Mtl')).toBe('paint');
    expect(classifyMaterialRole('Mesheswindows1Mtl')).toBe('glass');
    expect(classifyMaterialRole('Meshesheadlight51Mtl')).toBe('lampglass');
    expect(classifyMaterialRole('Meshesled11Mtl')).toBe('dualled');
    expect(classifyMaterialRole('Meshesled111Mtl')).toBe('headlight');
    expect(classifyMaterialRole('Mesheslight51Mtl')).toBe('headlight');
    expect(classifyMaterialRole('Meshesm8rim1Mtl')).toBe('rim');
    expect(classifyMaterialRole('Meshesm8rim0011Mtl')).toBe('tire');
    expect(classifyMaterialRole('Caliper1Mtl')).toBe('caliper');
    expect(classifyMaterialRole('Meshesredlight1Mtl')).toBe('taillight');

    const root = new THREE.Group();
    const sharedGeo = new THREE.BoxGeometry(1, 1, 1);

    const bodyMesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ name: 'Meshesbody151Mtl' })
    );
    const glassMesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ name: 'Mesheswindows1Mtl' })
    );
    const lampGlassMesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ name: 'Meshesheadlight51Mtl' })
    );
    const rimMesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ name: 'Meshesm8rim1Mtl' })
    );
    const tailMesh = new THREE.Mesh(
      sharedGeo,
      new THREE.MeshStandardMaterial({ name: 'Meshesredlight1Mtl' })
    );

    // Merged front (+Z) and rear (-Z) LED bar geometry matching BMW GLB structure
    const dualGeo = new THREE.BufferGeometry();
    dualGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0, 0, 2.0, 0.2, 0, 2.0, 0, 0.2, 2.0, // front triangle (+Z)
          0, 0, -2.0, 0.2, 0, -2.0, 0, 0.2, -2.0, // rear triangle (-Z)
        ],
        3
      )
    );
    const dualMesh = new THREE.Mesh(
      dualGeo,
      new THREE.MeshStandardMaterial({ name: 'Meshesled11Mtl' })
    );

    root.add(bodyMesh, glassMesh, lampGlassMesh, rimMesh, tailMesh, dualMesh);
    const rig = upgradeCarMaterials(root);

    expect(bodyMesh.castShadow).toBe(true);
    expect(bodyMesh.material.isMeshPhysicalMaterial).toBe(true);
    expect(bodyMesh.material.clearcoat).toBe(1.0);
    expect(bodyMesh.material.metalness).toBeGreaterThan(0.5);

    expect(glassMesh.material.isMeshPhysicalMaterial).toBe(true);
    expect(glassMesh.material.transparent).toBe(true);
    expect(glassMesh.material.clearcoat).toBe(1.0);

    // Outer lamp covers stay transparent clear glass so LED elements behind them are visible
    expect(lampGlassMesh.castShadow).toBe(false);
    expect(lampGlassMesh.material.transparent).toBe(true);
    expect(lampGlassMesh.material.opacity).toBeLessThan(0.4);

    // Dual front/rear LED mesh must split into 2 material groups (front white DRL + rear red tail)
    expect(Array.isArray(dualMesh.material)).toBe(true);
    expect(dualMesh.material).toHaveLength(2);
    expect(dualGeo.groups).toHaveLength(2);

    expect(rimMesh.material.isMeshPhysicalMaterial).toBe(true);
    expect(rimMesh.material.metalness).toBeGreaterThan(0.8);

    // Running tail light stays illuminated at calm ruby level even with braking = 0
    expect(rig.tailLightMaterials.length).toBeGreaterThanOrEqual(2);
    expect(rig.tailLightMaterials[0].emissiveIntensity).toBeGreaterThan(0.7);
    expect(rig.tailLightMaterials[0].emissiveIntensity).toBeLessThan(1.2);

    sharedGeo.dispose();
    dualGeo.dispose();
    rig.createdMaterials.forEach((m) => m.dispose());
  });

  it('decouples braking from pure drift, activates on deceleration/reversals, and settles smoothly at stops', () => {
    const bounds = { width: 1000, height: 640 };

    // 1. Steady forward cruise: not braking
    const cruiseState = createInitialCarPose(bounds.width, bounds.height);
    cruiseState.x = 200;
    cruiseState.y = 320;
    cruiseState.heading = 0;
    for (let i = 0; i < 20; i += 1) {
      stepDriftPhysics(cruiseState, { x: 860, y: 320 }, 0.016, bounds);
    }
    expect(cruiseState.isBraking).toBe(false);
    expect(cruiseState.brakingIntensity).toBeLessThan(0.05);

    // 2. Active lateral drift under throttle (90-deg curve): drift triggers without fake brake lights
    const driftState = createInitialCarPose(bounds.width, bounds.height);
    driftState.x = 260;
    driftState.y = 360;
    driftState.heading = 0;
    driftState.vx = 360;
    driftState.vy = 0;
    driftState.prevSpeed = 360;
    for (let i = 0; i < 16; i += 1) {
      stepDriftPhysics(driftState, { x: 480, y: 120 }, 0.016, bounds);
    }
    expect(driftState.driftIntensity).toBeGreaterThan(0.24);
    expect(driftState.isBraking).toBe(false);
    expect(driftState.brakingIntensity).toBeLessThan(0.05);

    // 3. Braking on arrival deceleration -> settles cleanly to rest inside arrival zone with no flicker
    const stopState = createInitialCarPose(bounds.width, bounds.height);
    stopState.x = 500;
    stopState.y = 320;
    stopState.heading = 0;
    stopState.vx = 90;
    stopState.vy = 0;
    stopState.prevSpeed = 90;
    for (let i = 0; i < 6; i += 1) {
      stepDriftPhysics(stopState, { x: 515, y: 320 }, 0.016, bounds);
    }
    expect(stopState.isBraking).toBe(true);
    expect(stopState.brakingIntensity).toBeGreaterThan(0.15);

    for (let i = 0; i < 90; i += 1) {
      stepDriftPhysics(stopState, { x: 515, y: 320 }, 0.016, bounds);
    }
    expect(Math.hypot(stopState.vx, stopState.vy)).toBeLessThan(5);
    expect(stopState.isBraking).toBe(false);
    expect(stopState.brakingIntensity).toBeLessThan(0.08);

    // 4. Hard 180-degree reversal activates brake lights, then accelerating straight releases smoothly
    const reverseState = createInitialCarPose(bounds.width, bounds.height);
    reverseState.x = 550;
    reverseState.y = 320;
    reverseState.heading = 0;
    reverseState.vx = 320;
    reverseState.vy = 0;
    reverseState.prevSpeed = 320;
    for (let i = 0; i < 6; i += 1) {
      stepDriftPhysics(reverseState, { x: 120, y: 320 }, 0.016, bounds);
    }
    expect(reverseState.isBraking).toBe(true);
    const peakBrake = reverseState.brakingIntensity;
    expect(peakBrake).toBeGreaterThan(0.2);

    // Re-accelerate in current heading
    reverseState.vx = Math.cos(reverseState.heading) * 260;
    reverseState.vy = Math.sin(reverseState.heading) * 260;
    reverseState.prevSpeed = 260;
    const forwardTarget = {
      x: reverseState.x + Math.cos(reverseState.heading) * 320,
      y: reverseState.y + Math.sin(reverseState.heading) * 320,
    };
    for (let i = 0; i < 25; i += 1) {
      stepDriftPhysics(reverseState, forwardTarget, 0.016, bounds);
    }
    expect(reverseState.isBraking).toBe(false);
    expect(reverseState.brakingIntensity).toBeLessThan(peakBrake * 0.4);
  });

  it('selects device-adaptive quality tiers (HIGH / BALANCED / LOW) and portrait camera framing without blocking mobile WebGL', () => {
    // Desktop WebGL2 capability mock
    const mockGl = {
      MAX_TEXTURE_SIZE: 0x0d33,
      getParameter: vi.fn((param) => (param === 0x0d33 ? 8192 : '')),
      getExtension: vi.fn(() => null),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockGl);
    vi.stubGlobal('WebGL2RenderingContext', function WebGL2RenderingContext() {});
    vi.stubGlobal('navigator', { hardwareConcurrency: 8, deviceMemory: 8 });

    const desktopProfile = detectGraphicsProfile({ isTouch: false, width: 1440, height: 900 });
    expect(desktopProfile.webglSupported).toBe(true);
    expect(desktopProfile.tier).toBe(QUALITY_TIERS.HIGH);
    expect(desktopProfile.shadowsEnabled).toBe(true);

    // Touch mobile device (including iOS omitting navigator.deviceMemory) -> BALANCED WebGL2, not blocked
    vi.stubGlobal('navigator', { hardwareConcurrency: 6 });
    const mobileProfile = detectGraphicsProfile({ isTouch: true, width: 390, height: 844 });
    expect(mobileProfile.webglSupported).toBe(true);
    expect(mobileProfile.tier).toBe(QUALITY_TIERS.BALANCED);
    expect(mobileProfile.maxDpr).toBeLessThanOrEqual(1.5);
    expect(mobileProfile.shadowsEnabled).toBe(true);

    // Memory-constrained mobile -> LOW WebGL2 (preserves geometry/lights while disabling shadow pass)
    vi.stubGlobal('navigator', { hardwareConcurrency: 2, deviceMemory: 2 });
    const lowProfile = detectGraphicsProfile({ isTouch: true, width: 360, height: 740 });
    expect(lowProfile.webglSupported).toBe(true);
    expect(lowProfile.tier).toBe(QUALITY_TIERS.LOW);
    expect(lowProfile.shadowsEnabled).toBe(false);

    // Portrait framing widens FOV slightly vs desktop
    const portraitCam = getResponsiveCameraPose(390, 844);
    const desktopCam = getResponsiveCameraPose(1440, 900);
    expect(portraitCam.fov).toBeGreaterThan(desktopCam.fov);
    expect(portraitCam.y).toBeGreaterThanOrEqual(desktopCam.y);
  });

  it('enforces tier-specific smoke particle caps and pauses animation loop cleanly when tab is hidden on touch devices', () => {
    const bounds = { width: 390, height: 780, maxSmokeParticles: 16 };
    const state = createInitialCarPose(bounds.width, bounds.height);
    state.x = 120;
    state.y = 580;
    state.heading = 0;
    state.vx = 360;
    state.vy = 0;

    for (let i = 0; i < 60; i += 1) {
      const a = (i % 4) * (Math.PI / 2);
      stepDriftPhysics(
        state,
        { x: 195 + Math.cos(a) * 140, y: 580 + Math.sin(a) * 100 },
        0.016,
        bounds
      );
    }
    expect(state.smokeParticles.length).toBeLessThanOrEqual(16);

    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(pointer: coarse)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const mockCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      ellipse: vi.fn(),
      closePath: vi.fn(),
      fillRect: vi.fn(),
      roundRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      setTransform: vi.fn(),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx);
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(202);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { unmount } = render(
      <div className="hero-section">
        <DriftCarExperience />
      </div>
    );

    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(cancelSpy).toHaveBeenCalledWith(202);

    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    unmount();
  });
});
