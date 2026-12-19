import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import * as THREE from 'three';
import type {
  InspectionModeId,
  PresentationModeId,
  SuitAnimationId,
  SuitFinish,
  SuitSystemId,
} from '../../data/armoryData';
import { CLIP_MATCHERS, disposeObject3D } from '../../utils/gltfInspector';

export interface SuitBoundsInfo {
  width: number;
  height: number;
  depth: number;
  minY: number;
  maxY: number;
  centerY: number;
  frontZ: number;
  reactorPos: [number, number, number];
}

function findClipForAnimation(
  names: string[],
  requested: SuitAnimationId | null,
  explicitClip: string | null,
): string | null {
  if (explicitClip && names.includes(explicitClip)) return explicitClip;
  if (requested) {
    const match = names.find((n) => CLIP_MATCHERS[requested].test(n));
    if (match) return match;
  }
  return names[0] ?? null;
}

/** Creates a soft additive cyan radial texture for the subtle Arc Reactor glow sprite. */
function createArcGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.22, 'rgba(186,230,253,0.75)');
    grad.addColorStop(0.5, 'rgba(56,189,248,0.28)');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders an already-parsed GLTF/GLB model safely:
 * - Preserves original textures & PBR maps while enhancing metallic environment reflections.
 * - Normalizes scale & grounds feet precisely onto the Stark hangar pedestal.
 * - Positions a subtle toggleable Arc Reactor glow safely relative to actual Box3 bounds.
 * - Supports pauseable turntable rotation, cinematic reveal, AND future rigged AnimationMixer clips.
 * - Disposes GPU resources cleanly when replaced or unmounted.
 */
export default function GltfSuitModel({
  gltf,
  requestedAnimation,
  explicitClip,
  presentationMode,
  autoRotate,
  reactorGlowEnabled,
  inspectionMode,
  finish,
  revealProgress,
  reducedMotion,
  onActiveClipChange,
  onBoundsReady,
  onSelectComponent,
}: {
  gltf: GLTF;
  requestedAnimation: SuitAnimationId | null;
  explicitClip: string | null;
  presentationMode: PresentationModeId;
  autoRotate: boolean;
  reactorGlowEnabled: boolean;
  inspectionMode: InspectionModeId;
  finish: SuitFinish;
  revealProgress: number;
  reducedMotion: boolean;
  onActiveClipChange: (clipName: string | null) => void;
  onBoundsReady: (bounds: SuitBoundsInfo) => void;
  onSelectComponent: (sys: SuitSystemId) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const reactorSpriteRef = useRef<THREE.Sprite>(null);
  const reactorLightRef = useRef<THREE.PointLight>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const activeActionRef = useRef<THREE.AnimationAction | null>(null);

  const glowTexture = useMemo(() => createArcGlowTexture(), []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  const { clonedScene, normScale, groundOffset, boundsInfo } = useMemo(() => {
    const sourceRoot = gltf.scene ?? gltf.scenes?.[0];
    if (!sourceRoot) {
      const emptyBounds: SuitBoundsInfo = {
        width: 1.2,
        height: 2.48,
        depth: 0.8,
        minY: 0.075,
        maxY: 2.555,
        centerY: 1.315,
        frontZ: 0.4,
        reactorPos: [0, 1.78, 0.34],
      };
      return {
        clonedScene: new THREE.Group(),
        normScale: 1,
        groundOffset: [0, 0.075, 0] as [number, number, number],
        boundsInfo: emptyBounds,
      };
    }

    const clone = SkeletonUtils.clone(sourceRoot);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          // Clone material wrapper only when enhancing envMapIntensity so original GLTF stays untouched
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const upgraded = mats.map((m) => {
            if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
              const std = m.clone() as THREE.MeshStandardMaterial;
              // Enhance reflections without overwriting original textures, color, or PBR maps
              std.envMapIntensity = 1.55;
              if (std.emissiveMap) {
                std.emissiveIntensity = Math.max(std.emissiveIntensity, 1.6);
              }
              std.needsUpdate = true;
              return std;
            }
            return m;
          });
          mesh.material = Array.isArray(mesh.material) ? upgraded : upgraded[0];
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 2.5;
    const isValidSize = Number.isFinite(size.y) && size.y > 0.001;
    const scale = isValidSize ? targetHeight / size.y : 1;
    const offset: [number, number, number] = isValidSize
      ? [-center.x * scale, -box.min.y * scale + 0.075, -center.z * scale]
      : [0, 0.075, 0];

    const scaledW = Math.max(0.4, size.x * scale);
    const scaledH = isValidSize ? size.y * scale : targetHeight;
    const scaledD = Math.max(0.3, size.z * scale);
    const minY = 0.075;
    const maxY = minY + scaledH;
    // Safely estimate chest reactor location on front surface of bounding box
    const chestY = minY + scaledH * 0.675;
    const frontZ = scaledD * 0.48;

    const info: SuitBoundsInfo = {
      width: scaledW,
      height: scaledH,
      depth: scaledD,
      minY,
      maxY,
      centerY: minY + scaledH * 0.5,
      frontZ,
      reactorPos: [0, chestY, frontZ],
    };

    return { clonedScene: clone, normScale: scale, groundOffset: offset, boundsInfo: info };
  }, [gltf]);

  useEffect(() => {
    onBoundsReady(boundsInfo);
  }, [boundsInfo, onBoundsReady]);

  // Dispose cloned materials/geometries/textures cleanly on replace/unmount
  useEffect(() => {
    return () => {
      disposeObject3D(clonedScene);
    };
  }, [clonedScene]);

  const clipNames = useMemo(
    () => gltf.animations.map((c, i) => c.name?.trim() || `(unnamed clip ${i + 1})`),
    [gltf.animations],
  );

  // Create & clean up real AnimationMixer (supports future rigged GLBs seamlessly)
  useEffect(() => {
    if (gltf.animations.length === 0) {
      mixerRef.current = null;
      activeActionRef.current = null;
      onActiveClipChange(null);
      return;
    }

    const mixer = new THREE.AnimationMixer(clonedScene);
    mixerRef.current = mixer;
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      mixerRef.current = null;
      activeActionRef.current = null;
    };
  }, [clonedScene, gltf.animations, onActiveClipChange]);

  useEffect(() => {
    const mixer = mixerRef.current;
    if (!mixer || gltf.animations.length === 0) return;

    const matchName = findClipForAnimation(clipNames, requestedAnimation, explicitClip);
    onActiveClipChange(matchName);
    if (!matchName) return;

    const clipIndex = clipNames.indexOf(matchName);
    const clip = gltf.animations[clipIndex];
    if (!clip) return;

    const nextAction = mixer.clipAction(clip);
    if (activeActionRef.current === nextAction) return;

    if (activeActionRef.current) {
      activeActionRef.current.fadeOut(0.28);
    }
    nextAction.reset().fadeIn(0.28).play();
    activeActionRef.current = nextAction;
  }, [clipNames, gltf.animations, requestedAnimation, explicitClip, onActiveClipChange]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    mixerRef.current?.update(d);

    // Smooth turntable rotation when enabled (pauseable, respects reduced motion)
    if (groupRef.current) {
      if (revealProgress < 0.99 && presentationMode === 'reveal' && !reducedMotion) {
        // Dramatic slow turntable settle during hero reveal
        const targetAngle = (1 - revealProgress) * Math.PI * 1.35;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetAngle, d * 5);
      } else if (autoRotate && !reducedMotion && inspectionMode === 'full') {
        groupRef.current.rotation.y += d * (presentationMode === 'turntable' ? 0.55 : 0.34);
      }
    }

    // Subtle Arc Reactor glow pulse
    const isReactorFocus = presentationMode === 'reactor-focus' || inspectionMode === 'chest';
    const pulse = reducedMotion ? 1 : 0.92 + Math.sin(t * 3.2) * 0.1;
    if (reactorSpriteRef.current) {
      const mat = reactorSpriteRef.current.material as THREE.SpriteMaterial;
      mat.opacity = (isReactorFocus ? 0.85 : 0.5) * pulse * Math.min(1, revealProgress * 1.3);
      const scale = (isReactorFocus ? 0.62 : 0.44) * pulse;
      reactorSpriteRef.current.scale.set(scale, scale, 1);
    }
    if (reactorLightRef.current) {
      reactorLightRef.current.intensity = (isReactorFocus ? 5.2 : 2.1) * pulse;
    }

    // Holographic scan ring sweeping upward during reveal
    if (scanRingRef.current) {
      const active = revealProgress < 0.98;
      scanRingRef.current.visible = active;
      if (active) {
        scanRingRef.current.position.y = boundsInfo.minY + revealProgress * (boundsInfo.height + 0.18);
      }
    }
  });

  const handleMeshClick = (objName: string, worldY: number) => {
    const n = objName.toLowerCase();
    const h = boundsInfo.height;
    const relY = (worldY - boundsInfo.minY) / Math.max(0.01, h);
    if (/head|helm|mask|face|eye|visor/.test(n) || relY > 0.84) onSelectComponent('helmet');
    else if (/hand|palm|wrist|finger|gauntlet/.test(n)) onSelectComponent('repulsor');
    else if (/chest|arc|core|reactor|torso/.test(n) || (relY > 0.58 && relY <= 0.84)) onSelectComponent('reactor');
    else if (/back|wing|flap|thruster|jet/.test(n)) onSelectComponent('flight');
    else if (/leg|foot|boot|knee|thigh|shin/.test(n) || relY < 0.4) onSelectComponent('environment');
    else onSelectComponent('integrity');
  };

  return (
    <group ref={groupRef}>
      <group
        position={groundOffset}
        scale={[normScale, normScale, normScale]}
        onClick={(e) => {
          e.stopPropagation();
          handleMeshClick(e.object.name || '', e.point.y);
        }}
      >
        <primitive object={clonedScene} />
      </group>

      {/* Safe, subtle Arc Reactor glow positioned relative to real bounding box */}
      {reactorGlowEnabled && (
        <group position={boundsInfo.reactorPos}>
          <sprite ref={reactorSpriteRef} scale={[0.44, 0.44, 1]}>
            <spriteMaterial
              map={glowTexture}
              color={finish.glow}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          <pointLight ref={reactorLightRef} color={finish.glow} intensity={2.1} distance={3.2} />
        </group>
      )}

      {/* Holographic vertical scan ring during reveal */}
      <mesh ref={scanRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} visible={false}>
        <ringGeometry args={[0.92, 1.02, 64]} />
        <meshBasicMaterial color={finish.glow} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
