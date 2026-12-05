/**
 * Pure delta-time cursor-following & stylized drift physics engine
 * for the Hero automotive experience.
 */

export const MAX_SPEED = 560;
export const ARRIVAL_RADIUS = 24;
export const MAX_SKID_SEGMENTS = 110;
export const MAX_SMOKE_PARTICLES = 54;

export function normalizeAngle(angle) {
  let result = angle;
  while (result > Math.PI) result -= Math.PI * 2;
  while (result < -Math.PI) result += Math.PI * 2;
  return result;
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Initializes vehicle pose on the right runway area of the hero canvas.
 */
export function createInitialCarPose(width, height) {
  const safeW = Math.max(width || 1000, 320);
  const safeH = Math.max(height || 640, 320);
  const startX = safeW * 0.72;
  const startY = safeH * 0.74;

  return {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    heading: -Math.PI * 0.82,
    angularVel: 0,
    steerAngle: 0,
    wheelSpin: 0,
    rollAngle: 0,
    pitchAngle: 0,
    driftIntensity: 0,
    brakingIntensity: 0,
    isBraking: false,
    prevSpeed: 0,
    longitudinalAccel: 0,
    brakeHoldTimer: 0,
    prevRearLeft: null,
    prevRearRight: null,
    emitCooldown: 0,
    skidMarks: [],
    smokeParticles: [],
  };
}

/**
 * Advances vehicle kinematics, stylized lateral slip drift, skid marks, and smoke particles.
 */
export function stepDriftPhysics(state, target, rawDt, bounds) {
  const dt = clamp(rawDt || 0.016, 0.001, 0.05);
  const width = Math.max(bounds?.width || 1000, 320);
  const height = Math.max(bounds?.height || 640, 320);
  const padX = Math.min(bounds?.padX ?? 68, width * 0.2);
  const padY = Math.min(bounds?.padY ?? 64, height * 0.2);

  const tx = clamp(target?.x ?? state.x, padX, width - padX);
  const ty = clamp(target?.y ?? state.y, padY, height - padY);

  const dx = tx - state.x;
  const dy = ty - state.y;
  const distance = Math.hypot(dx, dy);

  const forwardX = Math.cos(state.heading);
  const forwardY = Math.sin(state.heading);
  const rightX = -forwardY;
  const rightY = forwardX;

  let forwardSpeed = state.vx * forwardX + state.vy * forwardY;
  let lateralSpeed = state.vx * rightX + state.vy * rightY;

  let accelDrive = 0;
  let desiredAngleDiff = 0;

  if (distance > ARRIVAL_RADIUS) {
    const desiredHeading = Math.atan2(dy, dx);
    desiredAngleDiff = normalizeAngle(desiredHeading - state.heading);

    // Thrust ramps gently with distance for smooth acceleration without teleporting
    const throttle = clamp((distance - ARRIVAL_RADIUS) / 220, 0.16, 1.0);
    // Reduce thrust slightly mid-drift to keep turn curves tight and controlled
    const turnBrakeFactor = 1 - Math.min(Math.abs(desiredAngleDiff) / Math.PI, 0.65) * 0.45;
    accelDrive = 840 * throttle * turnBrakeFactor;

    const speedRatio = clamp(Math.abs(forwardSpeed) / MAX_SPEED, 0.25, 1.0);
    const turnGain = 9.5 * (0.45 + 0.55 * speedRatio);
    const targetAngularVel = clamp(desiredAngleDiff * turnGain, -5.6, 5.6);
    state.angularVel += (targetAngularVel - state.angularVel) * clamp(dt * 11, 0, 1);
  } else {
    state.angularVel *= Math.exp(-9 * dt);
  }

  state.heading = normalizeAngle(state.heading + state.angularVel * dt);

  // Re-evaluate local axes after heading update so lateral velocity preserves momentum (causing drift!)
  const newForwardX = Math.cos(state.heading);
  const newForwardY = Math.sin(state.heading);
  const newRightX = -newForwardY;
  const newRightY = newForwardX;

  // Apply thrust along new forward heading + transform pre-rotation velocity cleanly into car frame
  const nextVx = state.vx + newForwardX * accelDrive * dt;
  const nextVy = state.vy + newForwardY * accelDrive * dt;

  forwardSpeed = nextVx * newForwardX + nextVy * newForwardY;
  lateralSpeed = nextVx * newRightX + nextVy * newRightY;

  // Higher angular velocity relaxes lateral tire grip slightly -> controlled rear-end slide
  const turnSharpness = clamp(Math.abs(state.angularVel) / 4.2, 0, 1);
  const lateralGrip = 7.4 - turnSharpness * 3.1; // Lower grip during sharp cornering = drift
  lateralSpeed *= Math.exp(-lateralGrip * dt);

  // Natural rolling resistance / drag when cursor pauses
  const drag = distance > ARRIVAL_RADIUS ? 1.55 : 4.2;
  forwardSpeed *= Math.exp(-drag * dt);
  forwardSpeed = clamp(forwardSpeed, -120, MAX_SPEED);

  state.vx = newForwardX * forwardSpeed + newRightX * lateralSpeed;
  state.vy = newForwardY * forwardSpeed + newRightY * lateralSpeed;

  state.x += state.vx * dt;
  state.y += state.vy * dt;

  // Softly keep inside hero boundaries without jarring pops
  if (state.x < padX) {
    state.x = padX;
    if (state.vx < 0) state.vx *= -0.25;
  } else if (state.x > width - padX) {
    state.x = width - padX;
    if (state.vx > 0) state.vx *= -0.25;
  }

  if (state.y < padY) {
    state.y = padY;
    if (state.vy < 0) state.vy *= -0.25;
  } else if (state.y > height - padY) {
    state.y = height - padY;
    if (state.vy > 0) state.vy *= -0.25;
  }

  const totalSpeed = Math.hypot(state.vx, state.vy);
  const prevSpeed = state.prevSpeed ?? totalSpeed;
  const rawSpeedAccel = (totalSpeed - prevSpeed) / dt;
  state.prevSpeed = totalSpeed;
  state.longitudinalAccel += (rawSpeedAccel - state.longitudinalAccel) * clamp(dt * 12, 0, 1);

  const slipRatio = clamp(Math.abs(lateralSpeed) / 145, 0, 1);
  const yawDrift = clamp((Math.abs(desiredAngleDiff) / 1.4) * clamp(totalSpeed / 220, 0, 1), 0, 1);
  const targetDrift = clamp(slipRatio * 0.68 + yawDrift * 0.55, 0, 1);

  state.driftIntensity += (targetDrift - state.driftIntensity) * clamp(dt * 10, 0, 1);

  // Subtle front-wheel steering, chassis roll & deceleration-driven braking detection
  const targetSteer = clamp(desiredAngleDiff * 0.65, -0.52, 0.52);
  state.steerAngle += (targetSteer - state.steerAngle) * clamp(dt * 14, 0, 1);
  state.wheelSpin = (state.wheelSpin + (forwardSpeed * dt) / 14) % (Math.PI * 2);

  const targetRoll = clamp((-state.angularVel * 0.032) + (lateralSpeed / 950), -0.15, 0.15);
  state.rollAngle += (targetRoll - state.rollAngle) * clamp(dt * 9, 0, 1);

  const arrivalBraking = distance <= ARRIVAL_RADIUS && totalSpeed > 18;
  const reversalBraking =
    distance > ARRIVAL_RADIUS && Math.abs(desiredAngleDiff) > Math.PI * 0.64 && totalSpeed > 110;
  const activeDecel = state.longitudinalAccel < -95 && accelDrive < 180 && totalSpeed > 28;
  const isActivelyBraking = arrivalBraking || reversalBraking || activeDecel;

  if (arrivalBraking) {
    state.brakeHoldTimer = 0.25;
  } else if (state.brakeHoldTimer > 0 && distance <= ARRIVAL_RADIUS) {
    state.brakeHoldTimer = Math.max(0, state.brakeHoldTimer - dt);
  } else {
    state.brakeHoldTimer = 0;
  }

  state.isBraking = isActivelyBraking || (state.brakeHoldTimer > 0 && totalSpeed > 4);

  const targetPitch =
    accelDrive > 140 && !isActivelyBraking ? -0.035 : isActivelyBraking ? 0.045 : 0;
  state.pitchAngle += (targetPitch - state.pitchAngle) * clamp(dt * 8, 0, 1);

  let targetBrake = 0;
  if (arrivalBraking) {
    targetBrake = clamp(totalSpeed / 220, 0.35, 1);
  } else if (reversalBraking) {
    targetBrake = clamp(Math.abs(desiredAngleDiff) / Math.PI, 0.45, 0.92);
  } else if (activeDecel) {
    targetBrake = clamp((-state.longitudinalAccel - 85) / 260, 0.3, 0.95);
  } else if (state.brakeHoldTimer > 0) {
    targetBrake = 0.28 * (state.brakeHoldTimer / 0.25);
  }

  const brakeRate = targetBrake > state.brakingIntensity ? 14 : 7;
  state.brakingIntensity += (targetBrake - state.brakingIntensity) * clamp(dt * brakeRate, 0, 1);

  // Rear-wheel positions in screen pixels
  const rearAxleOffset = -24;
  const trackHalfWidth = 12;
  const rearCenterX = state.x + newForwardX * rearAxleOffset;
  const rearCenterY = state.y + newForwardY * rearAxleOffset;
  const rearLeft = {
    x: rearCenterX - newRightX * trackHalfWidth,
    y: rearCenterY - newRightY * trackHalfWidth,
  };
  const rearRight = {
    x: rearCenterX + newRightX * trackHalfWidth,
    y: rearCenterY + newRightY * trackHalfWidth,
  };

  // Emit subtle skid marks & tire smoke strictly during active drift at speed
  const isDrifting = state.driftIntensity > 0.24 && totalSpeed > 85;
  if (isDrifting && state.prevRearLeft && state.prevRearRight) {
    const skidAlpha = clamp(state.driftIntensity * 0.34, 0.06, 0.32);
    state.skidMarks.push(
      {
        x1: state.prevRearLeft.x,
        y1: state.prevRearLeft.y,
        x2: rearLeft.x,
        y2: rearLeft.y,
        alpha: skidAlpha,
        life: 1.45,
        maxLife: 1.45,
      },
      {
        x1: state.prevRearRight.x,
        y1: state.prevRearRight.y,
        x2: rearRight.x,
        y2: rearRight.y,
        alpha: skidAlpha,
        life: 1.45,
        maxLife: 1.45,
      }
    );
    if (state.skidMarks.length > MAX_SKID_SEGMENTS) {
      state.skidMarks.splice(0, state.skidMarks.length - MAX_SKID_SEGMENTS);
    }
  }

  state.prevRearLeft = rearLeft;
  state.prevRearRight = rearRight;

  const smokeBudget = Math.max(
    4,
    Math.min(bounds?.maxSmokeParticles ?? MAX_SMOKE_PARTICLES, MAX_SMOKE_PARTICLES)
  );
  if (state.smokeParticles.length > smokeBudget) {
    state.smokeParticles.splice(0, state.smokeParticles.length - smokeBudget);
  }

  state.emitCooldown = Math.max(0, state.emitCooldown - dt);
  if (isDrifting && state.emitCooldown <= 0) {
    state.emitCooldown = lerpInterval(0.06, 0.025, state.driftIntensity);
    const wheels = [rearLeft, rearRight];
    for (const wheel of wheels) {
      if (state.smokeParticles.length >= smokeBudget) {
        state.smokeParticles.shift();
      }
      const spreadX = (Math.random() - 0.5) * 28 - newForwardX * 26;
      const spreadY = (Math.random() - 0.5) * 28 - newForwardY * 26;
      state.smokeParticles.push({
        x: wheel.x,
        y: wheel.y,
        vx: spreadX,
        vy: spreadY,
        radius: 5 + state.driftIntensity * 4,
        maxRadius: 24 + state.driftIntensity * 14,
        life: 0.72 + state.driftIntensity * 0.3,
        maxLife: 0.72 + state.driftIntensity * 0.3,
        alpha: 0.16 + state.driftIntensity * 0.16,
      });
    }
  }

  // Age and prune skid marks cleanly
  for (let i = state.skidMarks.length - 1; i >= 0; i -= 1) {
    state.skidMarks[i].life -= dt;
    if (state.skidMarks[i].life <= 0) {
      state.skidMarks.splice(i, 1);
    }
  }

  // Age and expand smoke particles cleanly
  for (let i = state.smokeParticles.length - 1; i >= 0; i -= 1) {
    const p = state.smokeParticles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.smokeParticles.splice(i, 1);
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-2.4 * dt);
      p.vy *= Math.exp(-2.4 * dt);
    }
  }

  return state;
}

function lerpInterval(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}
