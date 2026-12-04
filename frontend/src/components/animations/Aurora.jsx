import React, { useEffect, useRef } from 'react';
import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './Aurora.css';

const VERTEX_SHADER = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
out vec4 fragColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float wave = sin(uv.x * 3.2 + uTime * 0.6) * 0.14 * uAmplitude
             + cos(uv.x * 1.8 - uTime * 0.4) * 0.1 * uAmplitude;
  float band = smoothstep(0.0, 0.55, uv.y + wave) * (1.0 - smoothstep(0.45, 1.0, uv.y + wave));
  vec3 col = mix(uColorStops[0], uColorStops[1], clamp(uv.x + wave * 0.5, 0.0, 1.0));
  col = mix(col, uColorStops[2], clamp(uv.y, 0.0, 1.0));
  fragColor = vec4(col * band, band * 0.42);
}
`;

/**
 * React Bits-style Aurora background (ogl WebGL2 shader with CSS graceful fallback).
 * Intended for React.lazy() mounting, clean GL disposal, and reduced-motion bypass.
 */
export function Aurora({
  colorStops = ['#151515', '#A88952', '#282828'],
  amplitude = 1.0,
  speed = 1.0,
  className = '',
}) {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (
      !container ||
      reducedMotion ||
      typeof window === 'undefined' ||
      typeof window.WebGLRenderingContext === 'undefined'
    ) {
      return undefined;
    }

    let renderer;
    let gl;
    let rafId;
    let observer;

    try {
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, antialias: true });
      gl = renderer.gl;
      if (!gl) return undefined;

      gl.clearColor(0, 0, 0, 0);
      gl.canvas.style.width = '100%';
      gl.canvas.style.height = '100%';
      gl.canvas.style.display = 'block';
      container.appendChild(gl.canvas);

      const geometry = new Triangle(gl);
      const stops = colorStops.slice(0, 3).map((hex) => {
        const c = new Color(hex);
        return [c.r, c.g, c.b];
      });

      const program = new Program(gl, {
        vertex: VERTEX_SHADER,
        fragment: FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uAmplitude: { value: amplitude },
          uColorStops: { value: stops },
          uResolution: { value: [container.offsetWidth || 1, container.offsetHeight || 1] },
        },
      });

      const mesh = new Mesh(gl, { geometry, program });

      const resize = () => {
        if (!container || !renderer) return;
        const width = Math.max(container.offsetWidth, 1);
        const height = Math.max(container.offsetHeight, 1);
        renderer.setSize(width, height);
        program.uniforms.uResolution.value = [width, height];
      };

      resize();
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(resize);
        observer.observe(container);
      }

      const renderLoop = (time) => {
        program.uniforms.uTime.value = time * 0.001 * speed;
        renderer.render({ scene: mesh });
        rafId = window.requestAnimationFrame(renderLoop);
      };
      rafId = window.requestAnimationFrame(renderLoop);
    } catch {
      return undefined;
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      if (gl?.canvas && gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      gl?.getExtension?.('WEBGL_lose_context')?.loseContext();
    };
  }, [colorStops, amplitude, speed, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`rb-aurora-bg ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

export default Aurora;
