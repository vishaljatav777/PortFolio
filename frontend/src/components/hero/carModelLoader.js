import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const BMW_GLB_URL = '/models/bmw-m4.glb';
export const DRACO_DECODER_PATH = '/draco/';
export const TARGET_CAR_LENGTH = 4.65;

export const QUALITY_TIERS = {
  HIGH: 'high',
  BALANCED: 'balanced',
  LOW: 'low',
};

export const TIER_PRESETS = {
  [QUALITY_TIERS.HIGH]: {
    tier: QUALITY_TIERS.HIGH,
    maxDpr: 2,
    fxMaxDpr: 2,
    antialias: true,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    maxSmokeParticles: 54,
    targetFps: 60,
  },
  [QUALITY_TIERS.BALANCED]: {
    tier: QUALITY_TIERS.BALANCED,
    maxDpr: 1.5,
    fxMaxDpr: 1.25,
    antialias: true,
    shadowMapSize: 1024,
    shadowsEnabled: true,
    maxSmokeParticles: 30,
    targetFps: 45,
  },
  [QUALITY_TIERS.LOW]: {
    tier: QUALITY_TIERS.LOW,
    maxDpr: 1.15,
    fxMaxDpr: 1,
    antialias: false,
    shadowMapSize: 512,
    shadowsEnabled: false,
    maxSmokeParticles: 16,
    targetFps: 36,
  },
};

function probeWebGL2Capabilities() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, maxTextureSize: 0, isSoftware: false };
  }
  if (typeof window.WebGL2RenderingContext === 'undefined') {
    return { supported: false, maxTextureSize: 0, isSoftware: false };
  }
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2', {
      alpha: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
    if (!gl) {
      return { supported: false, maxTextureSize: 0, isSoftware: false };
    }
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    let rendererStr = '';
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      rendererStr = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '');
    }
    const lower = rendererStr.toLowerCase();
    const isSoftware =
      lower.includes('swiftshader') ||
      lower.includes('llvmpipe') ||
      lower.includes('software rasterizer');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, maxTextureSize, isSoftware };
  } catch {
    return { supported: false, maxTextureSize: 0, isSoftware: false };
  }
}

/**
 * Probes actual WebGL2 capabilities and device compute/memory constraints to choose an
 * adaptive quality tier (`high` / `balanced` / `low`) across Desktop, Android, and iOS.
 */
export function detectGraphicsProfile({ isTouch = false, width = 1000, height = 640 } = {}) {
  const glCaps = probeWebGL2Capabilities();
  const saveData = Boolean(
    typeof navigator !== 'undefined' && navigator.connection?.saveData
  );
  const hardwareConcurrency =
    typeof navigator !== 'undefined' && Number(navigator.hardwareConcurrency) > 0
      ? Number(navigator.hardwareConcurrency)
      : 4;
  // iOS Safari omits navigator.deviceMemory; assume modern 4GB+ when omitted rather than downgrading
  const deviceMemory =
    typeof navigator !== 'undefined' && Number(navigator.deviceMemory) > 0
      ? Number(navigator.deviceMemory)
      : 4;

  if (!glCaps.supported) {
    return { ...TIER_PRESETS[QUALITY_TIERS.LOW], webglSupported: false, saveData };
  }

  if (
    glCaps.isSoftware ||
    glCaps.maxTextureSize < 4096 ||
    hardwareConcurrency <= 2 ||
    deviceMemory <= 2
  ) {
    return { ...TIER_PRESETS[QUALITY_TIERS.LOW], webglSupported: true, saveData };
  }

  if (
    isTouch ||
    width < 900 ||
    height < 520 ||
    deviceMemory < 4 ||
    hardwareConcurrency < 4
  ) {
    return { ...TIER_PRESETS[QUALITY_TIERS.BALANCED], webglSupported: true, saveData };
  }

  return { ...TIER_PRESETS[QUALITY_TIERS.HIGH], webglSupported: true, saveData };
}

export function getResponsiveCameraPose(width, height) {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const aspect = safeW / safeH;

  if (aspect < 0.65) {
    return { fov: 42, y: 21.5, z: 16.2 };
  }
  if (aspect < 0.95) {
    return { fov: 39, y: 20.8, z: 15.4 };
  }
  return { fov: 36, y: 20, z: 14.5 };
}

const HEADLIGHT_EMISSIVE_BASE = 1.25;
const TAILLIGHT_RUNNING_INTENSITY = 0.92;
const TAILLIGHT_BRAKE_ADD = 1.65;

const TAIL_RUNNING_EMISSIVE = new THREE.Color(0xc80a16);
const TAIL_BRAKE_EMISSIVE = new THREE.Color(0xff1a26);

/**
 * Maps a raw material name from the BMW M4 Competition GLB to a semantic PBR role.
 * Exported for deterministic unit verification.
 */
export function classifyMaterialRole(materialName = '') {
  const lower = String(materialName).toLowerCase();

  if (!lower) return 'trim';
  if (lower.includes('body') || lower.includes('livery')) return 'paint';
  if (lower.includes('window')) return 'glass';
  if (lower.includes('headlight51')) return 'lampglass';
  if (lower.includes('caliper')) return 'caliper';
  if (lower.includes('m8rim001')) return 'tire';
  if (lower.includes('rim')) return 'rim';
  if (lower.includes('redlight')) return 'taillight';
  if (lower.includes('led11') && !lower.includes('led111')) return 'dualled';
  if (lower.includes('led') || lower.includes('light51') || lower.includes('headlight')) {
    return 'headlight';
  }
  if (lower.includes('chrome')) return 'chrome';
  if (lower.includes('logo')) return 'badge';
  if (lower.includes('piggrill')) return 'grille';
  if (lower.includes('interior') || lower.includes('dash') || lower.includes('engine')) {
    return 'interior';
  }
  if (
    lower.includes('black') ||
    lower.includes('pillar') ||
    lower.includes('zx') ||
    lower.includes('ff4') ||
    lower.includes('tail71') ||
    lower.includes('raidiator') ||
    lower.includes('white4')
  ) {
    return 'trim';
  }

  return 'trim';
}

function createMaterialForRole(role, sourceMaterial) {
  const disposeSource = () => {
    if (sourceMaterial && typeof sourceMaterial.dispose === 'function') {
      sourceMaterial.dispose();
    }
  };

  switch (role) {
    case 'paint': {
      // Calibrated obsidian clearcoat black: deep silhouette without collapsing panel crease reflections
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x0d1017),
        metalness: 0.56,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.032,
        ior: 1.54,
        reflectivity: 0.96,
        envMapIntensity: 2.05,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'paint' };
    }

    case 'glass': {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x05070b),
        metalness: 0.12,
        roughness: 0.03,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        transparent: true,
        opacity: 0.78,
        envMapIntensity: 2.2,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'glass' };
    }

    case 'lampglass': {
      // Smoked protective outer lens covering both front Laserlights and rear L-blade taillights
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x090b10),
        metalness: 0.08,
        roughness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        transparent: true,
        opacity: 0.24,
        envMapIntensity: 2.25,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'lampglass' };
    }

    case 'rim': {
      // Forged brushed-silver alloy finish harmonizing with Silver Empire accents
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xcbd2df),
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 0.5,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.95,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'rim' };
    }

    case 'tire': {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x13161c),
        metalness: 0.04,
        roughness: 0.84,
        envMapIntensity: 0.52,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'tire' };
    }

    case 'caliper': {
      // Subtle antique M-Performance bronze-gold brake calipers matching Hero ambient accent
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xa68347),
        metalness: 0.84,
        roughness: 0.22,
        envMapIntensity: 1.55,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'caliper' };
    }

    case 'headlight': {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xf4f7ff),
        emissive: new THREE.Color(0xe6efff),
        emissiveIntensity: HEADLIGHT_EMISSIVE_BASE,
        metalness: 0.14,
        roughness: 0.08,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'headlight' };
    }

    case 'taillight': {
      // Deep saturated ruby-crimson rear light calibrated for ACES Filmic without neon blow-out
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x2e0408),
        emissive: TAIL_RUNNING_EMISSIVE.clone(),
        emissiveIntensity: TAILLIGHT_RUNNING_INTENSITY,
        metalness: 0.16,
        roughness: 0.14,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'taillight' };
    }

    case 'chrome': {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xdbe2ee),
        metalness: 0.96,
        roughness: 0.1,
        envMapIntensity: 1.9,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'chrome' };
    }

    case 'badge': {
      const hasTexture = Boolean(sourceMaterial?.map);
      const mat = new THREE.MeshStandardMaterial({
        map: hasTexture ? sourceMaterial.map : null,
        color: new THREE.Color(hasTexture ? 0xffffff : 0xcbd5e1),
        metalness: 0.85,
        roughness: 0.18,
        envMapIntensity: 1.6,
        side: THREE.DoubleSide,
      });
      if (sourceMaterial && !hasTexture) {
        disposeSource();
      }
      return { material: mat, bucket: 'badge' };
    }

    case 'grille': {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x141820),
        metalness: 0.84,
        roughness: 0.24,
        envMapIntensity: 1.55,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'grille' };
    }

    case 'interior': {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x111318),
        metalness: 0.1,
        roughness: 0.72,
        envMapIntensity: 0.45,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'interior' };
    }

    case 'trim':
    default: {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0x0c0e13),
        metalness: 0.48,
        roughness: 0.26,
        clearcoat: 0.5,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.4,
        side: THREE.DoubleSide,
      });
      disposeSource();
      return { material: mat, bucket: 'trim' };
    }
  }
}

const tmpV0 = new THREE.Vector3();
const tmpV1 = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();

/**
 * Splits a merged front+rear LED mesh by centroid Z in normalized car space
 * (+Z front Laserlights, -Z rear taillight/brake blades) without duplicating vertex buffers.
 */
function assignDualFrontRearLedMaterials(mesh, meshToCarMatrix, frontMat, rearMat) {
  const geom = mesh.geometry;
  const posAttr = geom?.attributes?.position;
  if (!posAttr) {
    mesh.material = rearMat;
    return;
  }

  const indexAttr = geom.getIndex();
  const count = indexAttr ? indexAttr.count : posAttr.count;
  const frontIndices = [];
  const rearIndices = [];

  for (let i = 0; i + 2 < count; i += 3) {
    const a = indexAttr ? indexAttr.getX(i) : i;
    const b = indexAttr ? indexAttr.getX(i + 1) : i + 1;
    const c = indexAttr ? indexAttr.getX(i + 2) : i + 2;

    tmpV0.fromBufferAttribute(posAttr, a).applyMatrix4(meshToCarMatrix);
    tmpV1.fromBufferAttribute(posAttr, b).applyMatrix4(meshToCarMatrix);
    tmpV2.fromBufferAttribute(posAttr, c).applyMatrix4(meshToCarMatrix);

    const centroidZ = (tmpV0.z + tmpV1.z + tmpV2.z) / 3;
    if (centroidZ >= 0) {
      frontIndices.push(a, b, c);
    } else {
      rearIndices.push(a, b, c);
    }
  }

  if (frontIndices.length === 0) {
    mesh.material = rearMat;
    return;
  }
  if (rearIndices.length === 0) {
    mesh.material = frontMat;
    return;
  }

  const combined = new Array(frontIndices.length + rearIndices.length);
  for (let i = 0; i < frontIndices.length; i += 1) combined[i] = frontIndices[i];
  for (let i = 0; i < rearIndices.length; i += 1) combined[frontIndices.length + i] = rearIndices[i];

  geom.setIndex(combined);
  geom.clearGroups();
  geom.addGroup(0, frontIndices.length, 0);
  geom.addGroup(frontIndices.length, rearIndices.length, 1);
  mesh.material = [frontMat, rearMat];
}

/**
 * Upgrades all materials across a loaded Three.js hierarchy to studio PBR shaders
 * and configures shadows + front/rear LED separation for clean automotive rendering.
 */
export function upgradeCarMaterials(root, spaceRoot = root) {
  const replacedCache = new Map();
  const createdMaterials = [];
  const paintMaterials = [];
  const headLightMaterials = [];
  const tailLightMaterials = [];
  const tireMeshes = [];

  spaceRoot.updateMatrixWorld(true);
  const invSpaceRoot = spaceRoot.matrixWorld.clone().invert();
  const meshToSpace = new THREE.Matrix4();

  let sharedDualFrontMat = null;
  let sharedDualRearMat = null;

  const ensureDualMaterials = (origMat) => {
    if (!sharedDualFrontMat) {
      sharedDualFrontMat = createMaterialForRole('headlight', null).material;
      sharedDualRearMat = createMaterialForRole('taillight', origMat).material;
      createdMaterials.push(sharedDualFrontMat, sharedDualRearMat);
      headLightMaterials.push(sharedDualFrontMat);
      tailLightMaterials.push(sharedDualRearMat);
    }
    return { frontMat: sharedDualFrontMat, rearMat: sharedDualRearMat };
  };

  root.traverse((obj) => {
    if (!obj.isMesh) return;

    const handleMaterial = (origMat) => {
      if (!origMat) return origMat;
      const role = classifyMaterialRole(origMat.name);
      if (role === 'tire') {
        tireMeshes.push(obj);
      }
      if (role === 'lampglass' || role === 'glass') {
        obj.castShadow = false;
        obj.receiveShadow = false;
      } else {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }

      if (replacedCache.has(origMat)) {
        return replacedCache.get(origMat);
      }
      const { material, bucket } = createMaterialForRole(role, origMat);
      replacedCache.set(origMat, material);
      createdMaterials.push(material);
      if (bucket === 'paint') paintMaterials.push(material);
      if (bucket === 'headlight') headLightMaterials.push(material);
      if (bucket === 'taillight') tailLightMaterials.push(material);
      return material;
    };

    if (!Array.isArray(obj.material) && obj.material && classifyMaterialRole(obj.material.name) === 'dualled') {
      obj.castShadow = false;
      obj.receiveShadow = false;
      const { frontMat, rearMat } = ensureDualMaterials(obj.material);
      meshToSpace.multiplyMatrices(invSpaceRoot, obj.matrixWorld);
      assignDualFrontRearLedMaterials(obj, meshToSpace, frontMat, rearMat);
      return;
    }

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(handleMaterial);
    } else if (obj.material) {
      obj.material = handleMaterial(obj.material);
    }
  });

  return {
    createdMaterials,
    paintMaterials,
    headLightMaterials,
    tailLightMaterials,
    tireMeshes,
  };
}

function measureWheelAnchors(tireMeshes, spaceRoot) {
  if (!tireMeshes || tireMeshes.length === 0) {
    return [
      { x: 0.78, z: 1.49 },
      { x: -0.78, z: 1.49 },
      { x: 0.79, z: -1.28 },
      { x: -0.79, z: -1.28 },
    ];
  }

  spaceRoot.updateMatrixWorld(true);
  const invRoot = spaceRoot.matrixWorld.clone().invert();
  const toRoot = new THREE.Matrix4();
  const acc = {
    fl: { sx: 0, sz: 0, n: 0 },
    fr: { sx: 0, sz: 0, n: 0 },
    rl: { sx: 0, sz: 0, n: 0 },
    rr: { sx: 0, sz: 0, n: 0 },
  };
  const v = new THREE.Vector3();

  for (const mesh of tireMeshes) {
    const pos = mesh.geometry?.attributes?.position;
    if (!pos) continue;
    toRoot.multiplyMatrices(invRoot, mesh.matrixWorld);
    for (let i = 0; i < pos.count; i += 1) {
      v.fromBufferAttribute(pos, i).applyMatrix4(toRoot);
      const key = `${v.z >= 0 ? 'f' : 'r'}${v.x >= 0 ? 'l' : 'r'}`;
      acc[key].sx += v.x;
      acc[key].sz += v.z;
      acc[key].n += 1;
    }
  }

  const anchors = ['fl', 'fr', 'rl', 'rr'].map((key) => {
    const bucket = acc[key];
    if (bucket.n === 0) return null;
    return { x: bucket.sx / bucket.n, z: bucket.sz / bucket.n };
  });

  if (anchors.some((a) => !a)) {
    return [
      { x: 0.78, z: 1.49 },
      { x: -0.78, z: 1.49 },
      { x: 0.79, z: -1.28 },
      { x: -0.79, z: -1.28 },
    ];
  }
  return anchors;
}

/**
 * Generates a composite chassis penumbra + 4-tire weighted contact AO texture
 * so every wheel connects visibly onto the hero floor without floating gaps.
 */
function createCompositeShadowTexture(wheelAnchors, planeWidth, planeLength) {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  // Soft wide underbody penumbra aligned within chassis footprint
  const bodyGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.44
  );
  bodyGrad.addColorStop(0, 'rgba(2, 4, 8, 0.58)');
  bodyGrad.addColorStop(0.5, 'rgba(2, 4, 8, 0.28)');
  bodyGrad.addColorStop(1, 'rgba(2, 4, 8, 0)');
  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);
  ctx.scale(0.62, 1.0);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Four precision contact shadows seated directly beneath FL/FR/RL/RR tires
  for (const wheel of wheelAnchors) {
    const u = (wheel.x / planeWidth + 0.5) * size;
    const v = (wheel.z / planeLength + 0.5) * size;
    const patchR = size * 0.095;

    ctx.save();
    ctx.translate(u, v);
    ctx.scale(0.74, 1.26);
    const tireGrad = ctx.createRadialGradient(0, 0, patchR * 0.14, 0, 0, patchR);
    tireGrad.addColorStop(0, 'rgba(1, 2, 5, 0.88)');
    tireGrad.addColorStop(0.55, 'rgba(1, 2, 5, 0.48)');
    tireGrad.addColorStop(1, 'rgba(1, 2, 5, 0)');
    ctx.fillStyle = tireGrad;
    ctx.beginPath();
    ctx.arc(0, 0, patchR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a soft elliptical ground light wash texture for subtle headlight/brake bounce.
 */
function createGroundLightWashTexture(rgbaInner, rgbaMid) {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.48
  );
  grad.addColorStop(0, rgbaInner);
  grad.addColorStop(0.45, rgbaMid);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Initializes a calibrated automotive WebGL studio (ACES Filmic, HDRI RoomEnvironment,
 * device-adaptive shadows, specular highlight fill, and transparent shadow receiver floor).
 */
export function createAutomotiveStudio(
  canvas,
  { width, height, themeMode = 'dark', profile = TIER_PRESETS[QUALITY_TIERS.HIGH] }
) {
  let activeProfile = profile || TIER_PRESETS[QUALITY_TIERS.HIGH];
  let currentTheme = themeMode;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: activeProfile.antialias,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeProfile.maxDpr));
  renderer.setSize(Math.max(1, width), Math.max(1, height), false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = themeMode === 'light' ? 1.14 : 1.32;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = activeProfile.shadowsEnabled;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  const initialPose = getResponsiveCameraPose(width, height);
  const camera = new THREE.PerspectiveCamera(
    initialPose.fov,
    Math.max(1, width) / Math.max(1, height),
    0.5,
    180
  );
  camera.position.set(0, initialPose.y, initialPose.z);
  camera.lookAt(0, 0, 0);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const environmentRT = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = environmentRT.texture;

  const hemiLight = new THREE.HemisphereLight(
    0xf8fafc,
    0x0f172a,
    themeMode === 'light' ? 0.88 : 0.72
  );
  scene.add(hemiLight);

  // Calibrated directional key casting natural grounded silhouette shadow
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.45);
  keyLight.position.set(-6.2, 9.6, 6.4);
  keyLight.castShadow = activeProfile.shadowsEnabled;
  keyLight.shadow.mapSize.set(activeProfile.shadowMapSize, activeProfile.shadowMapSize);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 34;
  const shadowExtent = 3.8;
  keyLight.shadow.camera.left = -shadowExtent;
  keyLight.shadow.camera.right = shadowExtent;
  keyLight.shadow.camera.top = shadowExtent;
  keyLight.shadow.camera.bottom = -shadowExtent;
  keyLight.shadow.bias = -0.00025;
  keyLight.shadow.normalBias = 0.018;
  keyLight.shadow.radius = 2.8;
  scene.add(keyLight);
  scene.add(keyLight.target);

  // Overhead studio specular strip light carving glossy obsidian hood and fender contours
  const specularStripLight = new THREE.DirectionalLight(0xeef2ff, 1.45);
  specularStripLight.position.set(5.5, 9.2, 5.5);
  scene.add(specularStripLight);

  const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.95);
  rimLight.position.set(7.5, 4.8, -8.5);
  scene.add(rimLight);

  const goldAccentLight = new THREE.DirectionalLight(0xd4b47a, 0.65);
  goldAccentLight.position.set(-6, 4.2, -7);
  scene.add(goldAccentLight);

  const floorGeo = new THREE.PlaneGeometry(160, 120);
  const floorMat = new THREE.ShadowMaterial({
    color: new THREE.Color(0x020408),
    opacity: themeMode === 'light' ? 0.34 : 0.54,
    transparent: true,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.002;
  floorMesh.receiveShadow = activeProfile.shadowsEnabled;
  floorMesh.visible = activeProfile.shadowsEnabled;
  scene.add(floorMesh);

  const applyThemeAndTierLights = () => {
    const isLight = currentTheme === 'light';
    const isLow = activeProfile.tier === QUALITY_TIERS.LOW;
    renderer.toneMappingExposure = isLight ? 1.14 : isLow ? 1.38 : 1.32;
    hemiLight.intensity = isLight ? 0.88 : isLow ? 0.8 : 0.72;
    floorMat.opacity = isLight ? 0.34 : 0.54;
    rimLight.intensity = (isLight ? 1.55 : 2.05) * (isLow ? 1.08 : 1.0);
    specularStripLight.intensity = (isLight ? 1.15 : 1.45) * (isLow ? 1.12 : 1.0);
  };
  applyThemeAndTierLights();

  const setTheme = (nextTheme) => {
    currentTheme = nextTheme;
    applyThemeAndTierLights();
  };

  const setQualityTier = (nextTier) => {
    const preset = TIER_PRESETS[nextTier];
    if (!preset || preset.tier === activeProfile.tier) return activeProfile;
    activeProfile = { ...preset, webglSupported: true };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeProfile.maxDpr));
    renderer.shadowMap.enabled = activeProfile.shadowsEnabled;
    keyLight.castShadow = activeProfile.shadowsEnabled;
    floorMesh.receiveShadow = activeProfile.shadowsEnabled;
    floorMesh.visible = activeProfile.shadowsEnabled;
    if (activeProfile.shadowsEnabled && keyLight.shadow.mapSize.x !== activeProfile.shadowMapSize) {
      keyLight.shadow.mapSize.set(activeProfile.shadowMapSize, activeProfile.shadowMapSize);
      if (keyLight.shadow.map) {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
    }
    applyThemeAndTierLights();
    return activeProfile;
  };

  const resize = (nextWidth, nextHeight) => {
    const safeW = Math.max(1, nextWidth);
    const safeH = Math.max(1, nextHeight);
    const pose = getResponsiveCameraPose(safeW, safeH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, activeProfile.maxDpr));
    renderer.setSize(safeW, safeH, false);
    camera.fov = pose.fov;
    camera.aspect = safeW / safeH;
    camera.updateProjectionMatrix();
  };

  const updateKeyShadowAnchor = (worldX, worldZ) => {
    if (!activeProfile.shadowsEnabled) return;
    keyLight.position.set(worldX - 6.2, 9.6, worldZ + 6.4);
    keyLight.target.position.set(worldX, 0, worldZ);
    keyLight.target.updateMatrixWorld();
  };

  const dispose = () => {
    floorGeo.dispose();
    floorMat.dispose();
    environmentRT.dispose();
    pmremGenerator.dispose();
    renderer.dispose();
  };

  return {
    renderer,
    scene,
    camera,
    setTheme,
    setQualityTier,
    getQualityTier: () => activeProfile.tier,
    resize,
    updateKeyShadowAnchor,
    dispose,
  };
}

/**
 * Loads, Draco-decodes (when enabled), centers, scales, and PBR-upgrades the BMW M4 Competition GLB.
 */
export async function loadBmwM4Model({ url = BMW_GLB_URL, signal } = {}) {
  if (signal?.aborted) {
    throw new DOMException('Car model load aborted', 'AbortError');
  }

  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
  loader.setDRACOLoader(dracoLoader);

  let gltf;
  try {
    gltf = await new Promise((resolve, reject) => {
      const handleAbort = () => reject(new DOMException('Car model load aborted', 'AbortError'));
      if (signal) {
        signal.addEventListener('abort', handleAbort, { once: true });
      }
      loader.load(
        url,
        (result) => {
          signal?.removeEventListener('abort', handleAbort);
          resolve(result);
        },
        undefined,
        (error) => {
          signal?.removeEventListener('abort', handleAbort);
          reject(error);
        }
      );
    });
  } finally {
    dracoLoader.dispose();
  }

  const rawScene = gltf.scene;
  rawScene.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(rawScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);

  // Normalize length along local +Z so ground placement and scale align across viewports
  const rawLength = Math.max(size.z, 0.001);
  const uniformScale = TARGET_CAR_LENGTH / rawLength;

  const normalizedWrapper = new THREE.Group();
  normalizedWrapper.name = 'bmw-m4-normalized';
  rawScene.scale.multiplyScalar(uniformScale);
  rawScene.position.set(
    -center.x * uniformScale,
    -bounds.min.y * uniformScale,
    -center.z * uniformScale
  );
  normalizedWrapper.add(rawScene);

  const chassisPivot = new THREE.Group();
  chassisPivot.name = 'bmw-m4-chassis-pivot';
  chassisPivot.add(normalizedWrapper);

  const carRoot = new THREE.Group();
  carRoot.name = 'bmw-m4-root';
  carRoot.add(chassisPivot);

  const materialRig = upgradeCarMaterials(rawScene, normalizedWrapper);
  const wheelAnchors = measureWheelAnchors(materialRig.tireMeshes, normalizedWrapper);

  // Composite 4-tire contact patches + soft chassis underbody AO
  const shadowPlaneW = TARGET_CAR_LENGTH * 0.66;
  const shadowPlaneL = TARGET_CAR_LENGTH * 1.18;
  const aoTexture = createCompositeShadowTexture(wheelAnchors, shadowPlaneW, shadowPlaneL);
  let aoGeo = null;
  let aoMat = null;
  if (aoTexture) {
    aoGeo = new THREE.PlaneGeometry(shadowPlaneW, shadowPlaneL);
    aoMat = new THREE.MeshBasicMaterial({
      map: aoTexture,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const aoMesh = new THREE.Mesh(aoGeo, aoMat);
    aoMesh.rotation.x = -Math.PI / 2;
    aoMesh.position.y = 0.001;
    carRoot.add(aoMesh);
  }

  // Subtle localized ground light bounce pools beneath front apron & rear taillights
  const frontWashTex = createGroundLightWashTexture('rgba(220, 232, 255, 0.34)', 'rgba(220, 232, 255, 0.12)');
  const rearWashTex = createGroundLightWashTexture('rgba(232, 22, 34, 0.42)', 'rgba(200, 12, 22, 0.14)');
  let frontWashGeo = null;
  let frontWashMat = null;
  let rearWashGeo = null;
  let rearWashMat = null;

  if (frontWashTex) {
    frontWashGeo = new THREE.PlaneGeometry(TARGET_CAR_LENGTH * 0.56, TARGET_CAR_LENGTH * 0.52);
    frontWashMat = new THREE.MeshBasicMaterial({
      map: frontWashTex,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const frontWashMesh = new THREE.Mesh(frontWashGeo, frontWashMat);
    frontWashMesh.rotation.x = -Math.PI / 2;
    frontWashMesh.position.set(0, 0.003, TARGET_CAR_LENGTH * 0.58);
    carRoot.add(frontWashMesh);
  }

  if (rearWashTex) {
    rearWashGeo = new THREE.PlaneGeometry(TARGET_CAR_LENGTH * 0.52, TARGET_CAR_LENGTH * 0.38);
    rearWashMat = new THREE.MeshBasicMaterial({
      map: rearWashTex,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rearWashMesh = new THREE.Mesh(rearWashGeo, rearWashMat);
    rearWashMesh.rotation.x = -Math.PI / 2;
    rearWashMesh.position.set(0, 0.003, -TARGET_CAR_LENGTH * 0.56);
    carRoot.add(rearWashMesh);
  }

  const updateEffects = ({ brakingIntensity = 0, themeMode = 'dark' } = {}) => {
    const isLight = themeMode === 'light';
    const lightBoost = isLight ? 0.88 : 1.0;
    const brakeMix = Math.min(Math.max(brakingIntensity, 0), 1);
    const tailEmissiveIntensity = (TAILLIGHT_RUNNING_INTENSITY + brakeMix * TAILLIGHT_BRAKE_ADD) * lightBoost;

    for (let i = 0; i < materialRig.tailLightMaterials.length; i += 1) {
      const mat = materialRig.tailLightMaterials[i];
      mat.emissive.copy(TAIL_RUNNING_EMISSIVE).lerp(TAIL_BRAKE_EMISSIVE, brakeMix);
      mat.emissiveIntensity = tailEmissiveIntensity;
    }
    for (let i = 0; i < materialRig.headLightMaterials.length; i += 1) {
      materialRig.headLightMaterials[i].emissiveIntensity = HEADLIGHT_EMISSIVE_BASE * lightBoost;
    }
    if (aoMat) {
      aoMat.opacity = isLight ? 0.52 : 0.78;
    }
    if (frontWashMat) {
      frontWashMat.opacity = isLight ? 0.06 : 0.24;
    }
    if (rearWashMat) {
      rearWashMat.opacity = (isLight ? 0.05 : 0.14) + brakeMix * (isLight ? 0.08 : 0.22);
    }
  };

  const dispose = () => {
    rawScene.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        obj.geometry.dispose();
      }
    });
    for (let i = 0; i < materialRig.createdMaterials.length; i += 1) {
      materialRig.createdMaterials[i].dispose();
    }
    if (aoGeo) aoGeo.dispose();
    if (aoMat) aoMat.dispose();
    if (aoTexture) aoTexture.dispose();
    if (frontWashGeo) frontWashGeo.dispose();
    if (frontWashMat) frontWashMat.dispose();
    if (frontWashTex) frontWashTex.dispose();
    if (rearWashGeo) rearWashGeo.dispose();
    if (rearWashMat) rearWashMat.dispose();
    if (rearWashTex) rearWashTex.dispose();
  };

  return {
    carRoot,
    chassisPivot,
    lengthWorld: TARGET_CAR_LENGTH,
    updateEffects,
    dispose,
  };
}

const rayOrigin = new THREE.Vector3();
const rayDir = new THREE.Vector3();

/**
 * Unprojects a viewport CSS pixel coordinate onto the y = 0 ground plane so 3D car position
 * locks directly to Canvas2D drift physics coordinates.
 */
export function projectScreenToGround(camera, screenX, screenY, width, height, out = new THREE.Vector3()) {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const ndcX = (screenX / safeW) * 2 - 1;
  const ndcY = -(screenY / safeH) * 2 + 1;

  rayOrigin.setFromMatrixPosition(camera.matrixWorld);
  rayDir.set(ndcX, ndcY, 0.5).unproject(camera).sub(rayOrigin).normalize();

  const denom = Math.abs(rayDir.y) > 1e-5 ? rayDir.y : -1e-5;
  const t = -rayOrigin.y / denom;
  out.copy(rayOrigin).addScaledVector(rayDir, t);
  return out;
}
