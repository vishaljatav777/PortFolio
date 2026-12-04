import { Box, Cylinder, Geometry, Mesh, Program, Transform } from 'ogl';

const CAR_VERTEX_SHADER = /* glsl */ `
attribute vec3 position;
attribute vec3 normal;

uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;

varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const CAR_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uBaseColor;
uniform vec3 uRimColor;
uniform vec3 uKeyColor;
uniform vec3 uEmissive;
uniform vec3 uCameraPos;
uniform float uShininess;
uniform float uReflectivity;

varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);

  vec3 keyDir = normalize(vec3(0.45, 0.85, 0.55));
  vec3 fillDir = normalize(vec3(-0.65, 0.4, -0.35));

  float keyDiff = max(dot(N, keyDir), 0.0);
  float fillDiff = max(dot(N, fillDir), 0.0);

  vec3 halfVec = normalize(keyDir + V);
  float spec = pow(max(dot(N, halfVec), 0.0), uShininess);

  // Metallic Fresnel clearcoat rim highlight
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 lit = uBaseColor * (0.28 + keyDiff * 0.75 + fillDiff * 0.22);
  lit += uKeyColor * spec * uReflectivity;
  lit += uRimColor * fresnel * (0.35 * uReflectivity);
  lit += uEmissive;

  gl_FragColor = vec4(lit, 1.0);
}
`;

function createAutomotiveProgram(gl, options = {}) {
  return new Program(gl, {
    vertex: CAR_VERTEX_SHADER,
    fragment: CAR_FRAGMENT_SHADER,
    uniforms: {
      uBaseColor: { value: options.baseColor || [0.035, 0.035, 0.04] },
      uRimColor: { value: options.rimColor || [0.82, 0.72, 0.49] }, // Champagne highlight
      uKeyColor: { value: options.keyColor || [0.92, 0.9, 0.86] }, // Pearl specular
      uEmissive: { value: options.emissive || [0, 0, 0] },
      uCameraPos: { value: [0, 340, 380] },
      uShininess: { value: options.shininess ?? 58.0 },
      uReflectivity: { value: options.reflectivity ?? 0.95 },
    },
  });
}

function addPart(parent, mesh, position, rotation, scale) {
  if (position) mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  if (scale) mesh.scale.set(...scale);
  mesh.setParent(parent);
  return mesh;
}

/**
 * Builds a stylized, original generic black BMW M-inspired 3D sports coupe in OGL.
 * Car faces +X in local space; Y is up; Z is lateral width.
 */
export function buildSportsCoupeScene(gl) {
  const disposables = { geometries: [], programs: [] };

  const track = (geo, prog) => {
    if (geo && !disposables.geometries.includes(geo)) disposables.geometries.push(geo);
    if (prog && !disposables.programs.includes(prog)) disposables.programs.push(prog);
  };

  const root = new Transform();
  const bodyGroup = new Transform();
  bodyGroup.setParent(root);

  // Shared materials
  const obsidianPaintProg = createAutomotiveProgram(gl, {
    baseColor: [0.04, 0.042, 0.048],
    rimColor: [0.84, 0.73, 0.49],
    keyColor: [0.95, 0.93, 0.89],
    shininess: 72.0,
    reflectivity: 1.1,
  });

  const carbonTrimProg = createAutomotiveProgram(gl, {
    baseColor: [0.08, 0.08, 0.085],
    rimColor: [0.55, 0.55, 0.58],
    shininess: 32.0,
    reflectivity: 0.45,
  });

  const tintedGlassProg = createAutomotiveProgram(gl, {
    baseColor: [0.06, 0.07, 0.085],
    rimColor: [0.88, 0.86, 0.82],
    shininess: 96.0,
    reflectivity: 1.25,
  });

  const alloySilverProg = createAutomotiveProgram(gl, {
    baseColor: [0.58, 0.58, 0.6],
    rimColor: [0.9, 0.88, 0.84],
    shininess: 84.0,
    reflectivity: 1.0,
  });

  const goldCaliperProg = createAutomotiveProgram(gl, {
    baseColor: [0.66, 0.54, 0.32],
    rimColor: [0.88, 0.78, 0.55],
    shininess: 64.0,
    reflectivity: 0.85,
  });

  const tireRubberProg = createAutomotiveProgram(gl, {
    baseColor: [0.05, 0.05, 0.055],
    rimColor: [0.22, 0.22, 0.24],
    shininess: 14.0,
    reflectivity: 0.2,
  });

  const headlightProg = createAutomotiveProgram(gl, {
    baseColor: [0.92, 0.88, 0.76],
    emissive: [0.88, 0.82, 0.62],
    shininess: 20.0,
    reflectivity: 0.3,
  });

  const taillightProg = createAutomotiveProgram(gl, {
    baseColor: [0.75, 0.16, 0.16],
    emissive: [0.55, 0.08, 0.08],
    shininess: 24.0,
    reflectivity: 0.4,
  });

  disposables.programs.push(
    obsidianPaintProg,
    carbonTrimProg,
    tintedGlassProg,
    alloySilverProg,
    goldCaliperProg,
    tireRubberProg,
    headlightProg,
    taillightProg
  );

  // Base geometries
  const boxGeo = new Box(gl, { width: 1, height: 1, depth: 1 });
  const wheelGeo = new Cylinder(gl, {
    radiusTop: 1,
    radiusBottom: 1,
    height: 1,
    radialSegments: 20,
  });
  const studioShadowGeo = new Geometry(gl, {
    position: {
      size: 3,
      data: new Float32Array([-32, 0.4, -17, 34, 0.4, -17, 34, 0.4, 17, -32, 0.4, 17]),
    },
    normal: {
      size: 3,
      data: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]),
    },
    index: { data: new Uint16Array([0, 1, 2, 0, 2, 3]) },
  });
  const shadowProg = new Program(gl, {
    vertex: CAR_VERTEX_SHADER,
    fragment: `
      precision highp float;
      void main() {
        gl_FragColor = vec4(0.01, 0.01, 0.01, 0.42);
      }
    `,
    transparent: true,
    uniforms: {},
  });

  track(boxGeo);
  track(wheelGeo);
  track(studioShadowGeo, shadowProg);

  // Ground contact shadow plane under chassis
  addPart(root, new Mesh(gl, { geometry: studioShadowGeo, program: shadowProg }), [0, 0, 0]);

  // Lower main widebody chassis deck (+X front, -X rear)
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [0, 8.5, 0], null, [56, 7.5, 25]);

  // Sculpted long coupe hood & subtle front nose slope
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [16, 10.6, 0], [0, 0, -0.09], [24, 5.2, 23]);
  // Center hood power bulge
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [14, 12.2, 0], [0, 0, -0.07], [17, 2.4, 9.5]);

  // Aggressive carbon front splitter lip & aero side skirts
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [27.5, 4.3, 0], null, [4.5, 1.6, 25.5]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [0, 4.4, -12.6], null, [44, 1.8, 1.6]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [0, 4.4, 12.6], null, [44, 1.8, 1.6]);

  // Widebody fender flares (front & rear arches)
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [17.5, 9.5, -12.4], null, [14, 6.2, 2.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [17.5, 9.5, 12.4], null, [14, 6.2, 2.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [-17.5, 9.8, -12.6], null, [15, 6.6, 2.6]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [-17.5, 9.8, 12.6], null, [15, 6.6, 2.6]);

  // Coupe cabin roof + raked fastback windshield & rear window
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: obsidianPaintProg }), [-4.5, 16.5, 0], null, [18, 4.2, 19]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: tintedGlassProg }), [6.2, 14.3, 0], [0, 0, -0.52], [11.5, 5.2, 17.8]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: tintedGlassProg }), [-15.2, 14.3, 0], [0, 0, 0.42], [13.5, 4.8, 17.8]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: tintedGlassProg }), [-4.5, 14.5, 0], null, [17.5, 4.4, 19.6]);

  // Subtle M-inspired rear decklid lip spoiler + rear diffuser
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [-26.5, 13.4, 0], [0, 0, 0.25], [4.2, 1.6, 22]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [-27.6, 5.0, 0], null, [3.2, 2.8, 22]);

  // Twin-kidney-inspired sculptural front grille frames + silver metallic accents
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: alloySilverProg }), [28.1, 7.6, -3.4], null, [1.2, 3.6, 5.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: alloySilverProg }), [28.1, 7.6, 3.4], null, [1.2, 3.6, 5.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [28.3, 7.6, -3.4], null, [1.1, 2.8, 4.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: carbonTrimProg }), [28.3, 7.6, 3.4], null, [1.1, 2.8, 4.2]);

  // Dual glowing LED headlight clusters (angled fierce brow)
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: headlightProg }), [27.9, 9.1, -8.8], [0.1, 0.14, 0], [1.6, 1.8, 4.6]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: headlightProg }), [27.9, 9.1, 8.8], [-0.1, -0.14, 0], [1.6, 1.8, 4.6]);

  // Sculpted crimson rear taillight blades
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: taillightProg }), [-28.0, 9.8, -8.4], null, [1.3, 2.0, 6.2]);
  addPart(bodyGroup, new Mesh(gl, { geometry: boxGeo, program: taillightProg }), [-28.0, 9.8, 8.4], null, [1.3, 2.0, 6.2]);

  // Four 3D wheel assemblies with steering pivots for front wheels
  const wheelConfigs = [
    { name: 'fl', x: 17.5, z: -12.8, front: true },
    { name: 'fr', x: 17.5, z: 12.8, front: true },
    { name: 'rl', x: -17.5, z: -13.0, front: false },
    { name: 'rr', x: -17.5, z: 13.0, front: false },
  ];

  const wheels = wheelConfigs.map((cfg) => {
    const steerPivot = new Transform();
    steerPivot.position.set(cfg.x, 5.5, cfg.z);
    steerPivot.setParent(root);

    const spinPivot = new Transform();
    spinPivot.setParent(steerPivot);

    // Rotate Cylinder so its axis points along Z (lateral axle)
    addPart(
      spinPivot,
      new Mesh(gl, { geometry: wheelGeo, program: tireRubberProg }),
      [0, 0, 0],
      [Math.PI / 2, 0, 0],
      [5.5, 3.8, 5.5]
    );
    // Silver spoke hubcap outer face
    addPart(
      spinPivot,
      new Mesh(gl, { geometry: wheelGeo, program: alloySilverProg }),
      [0, 0, cfg.z < 0 ? -0.45 : 0.45],
      [Math.PI / 2, 0, 0],
      [3.7, 3.3, 3.7]
    );
    // Subtle gold M-style brake caliper hint
    addPart(
      steerPivot,
      new Mesh(gl, { geometry: boxGeo, program: goldCaliperProg }),
      [cfg.front ? -1.4 : 1.4, 0.4, cfg.z < 0 ? -0.8 : 0.8],
      null,
      [2.2, 2.4, 2.2]
    );

    return { front: cfg.front, steerPivot, spinPivot };
  });

  return {
    root,
    bodyGroup,
    wheels,
    programs: disposables.programs,
    taillightProg,
    updateCameraPos(camPos) {
      for (const prog of disposables.programs) {
        if (prog.uniforms?.uCameraPos) {
          prog.uniforms.uCameraPos.value = camPos;
        }
      }
    },
    dispose() {
      for (const geo of disposables.geometries) {
        geo.remove?.();
      }
      for (const prog of disposables.programs) {
        prog.remove?.();
      }
      gl?.getExtension?.('WEBGL_lose_context')?.loseContext();
    },
  };
}
