import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  Sparkles,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import type {
  CameraViewId,
  InspectionModeId,
  PresentationModeId,
  SuitAnimationId,
  SuitFinish,
  SuitSystemId,
} from '../../data/armoryData';
import GltfSuitModel, { type SuitBoundsInfo } from './GltfSuitModel';

const DEFAULT_BOUNDS: SuitBoundsInfo = {
  width: 1.2,
  height: 2.5,
  depth: 0.8,
  minY: 0.075,
  maxY: 2.575,
  centerY: 1.325,
  frontZ: 0.4,
  reactorPos: [0, 1.76, 0.36],
};

function computeDynamicCameraPreset(
  viewId: CameraViewId,
  b: SuitBoundsInfo,
): { position: [number, number, number]; target: [number, number, number] } {
  const cy = b.centerY;
  const h = b.height;
  const dist = Math.max(3.6, h * 1.68);
  const sideDist = Math.max(3.4, h * 1.58);

  switch (viewId) {
    case 'front':
      return { position: [0, cy + 0.14, dist], target: [0, cy, 0] };
    case 'back':
      return { position: [0, cy + 0.18, -dist], target: [0, cy, 0] };
    case 'left':
      return { position: [-sideDist, cy + 0.12, 0.08], target: [0, cy, 0] };
    case 'right':
      return { position: [sideDist, cy + 0.12, 0.08], target: [0, cy, 0] };
    case 'top':
      return { position: [0, b.maxY + 2.45, 0.95], target: [0, cy, 0] };
    case 'helmet': {
      const hy = b.minY + h * 0.9;
      return { position: [0.38, hy + 0.08, 1.32], target: [0, hy, 0] };
    }
    case 'reactor': {
      const ry = b.minY + h * 0.67;
      return { position: [0.24, ry + 0.05, 1.48], target: [0, ry, b.frontZ * 0.3] };
    }
    case 'hand': {
      const ay = b.minY + h * 0.56;
      return { position: [1.85, ay + 0.12, 1.65], target: [b.width * 0.25, ay, 0] };
    }
    case 'leg': {
      const ly = b.minY + h * 0.26;
      return { position: [1.45, ly + 0.2, 2.15], target: [0, ly, 0] };
    }
    case 'overview':
    default:
      return { position: [dist * 0.62, cy + 0.68, dist * 0.96], target: [0, cy, 0] };
  }
}

/** Smooth camera controller supporting presets, orbit drift, hero reveal sweep & free manual orbit. */
function CameraRig({
  viewId,
  transitionTick,
  bounds,
  presentationMode,
  revealProgress,
  reducedMotion,
}: {
  viewId: CameraViewId;
  transitionTick: number;
  bounds: SuitBoundsInfo;
  presentationMode: PresentationModeId;
  revealProgress: number;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(true);
  const userOverrideRef = useRef(false);

  const preset = useMemo(
    () => computeDynamicCameraPreset(viewId, bounds),
    [viewId, bounds],
  );
  const goalPos = useMemo(() => new THREE.Vector3(...preset.position), [preset]);
  const goalTarget = useMemo(() => new THREE.Vector3(...preset.target), [preset]);

  useEffect(() => {
    animatingRef.current = true;
    userOverrideRef.current = false;
  }, [viewId, transitionTick, presentationMode]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Cinematic camera sweep during Hero Reveal
    if (presentationMode === 'reveal' && revealProgress < 0.99 && !reducedMotion && !userOverrideRef.current) {
      const angle = (1 - revealProgress) * 1.1 - 0.15;
      const radius = THREE.MathUtils.lerp(5.8, 4.55, revealProgress);
      const camY = THREE.MathUtils.lerp(0.95, bounds.centerY + 0.55, revealProgress);
      goalPos.set(Math.sin(angle) * radius, camY, Math.cos(angle) * radius);
      goalTarget.set(0, THREE.MathUtils.lerp(bounds.minY + 0.5, bounds.centerY, revealProgress), 0);
      camera.position.lerp(goalPos, 1 - Math.exp(-4.5 * d));
      controls.target.lerp(goalTarget, 1 - Math.exp(-4.5 * d));
      controls.update();
      return;
    }

    // Gentle orbital camera drift mode (stops immediately if user drags)
    if (presentationMode === 'orbit-drift' && !reducedMotion && !userOverrideRef.current) {
      const radius = Math.max(3.8, bounds.height * 1.72);
      const sweep = t * 0.28;
      goalPos.set(
        Math.sin(sweep) * radius,
        bounds.centerY + 0.4 + Math.sin(t * 0.45) * 0.28,
        Math.cos(sweep) * radius,
      );
      goalTarget.set(0, bounds.centerY, 0);
      camera.position.lerp(goalPos, 1 - Math.exp(-2.8 * d));
      controls.target.lerp(goalTarget, 1 - Math.exp(-3.2 * d));
      controls.update();
      return;
    }

    if (!animatingRef.current) return;
    const alpha = 1 - Math.exp(-5.0 * d);
    camera.position.lerp(goalPos, alpha);
    controls.target.lerp(goalTarget, alpha);
    controls.update();
    if (camera.position.distanceTo(goalPos) < 0.02 && controls.target.distanceTo(goalTarget) < 0.02) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1.05}
      maxDistance={10}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI * 0.495}
      onStart={() => {
        animatingRef.current = false;
        userOverrideRef.current = true;
      }}
    />
  );
}

/** Elevated Stark armor display pedestal & dark architectural hangar. */
function HangarEnvironment({
  glowColor,
  dimmed,
  reducedMotion,
}: {
  glowColor: string;
  dimmed: boolean;
  reducedMotion: boolean;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const d = Math.min(delta, 0.05);
    if (ring1Ref.current) ring1Ref.current.rotation.z += d * 0.24;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= d * 0.16;
  });

  return (
    <group>
      {/* Reflective obsidian hangar floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <MeshReflectorMaterial
          mirror={0.44}
          blur={[220, 70]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={dimmed ? 2.1 : 1.7}
          roughness={0.48}
          metalness={0.82}
          color="#090c13"
        />
      </mesh>

      {/* Central circular armor display platform */}
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.68, 1.88, 0.09, 64]} />
        <meshStandardMaterial color="#141822" metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.072, 0]}>
        <ringGeometry args={[1.22, 1.27, 64]} />
        <meshBasicMaterial color={glowColor} transparent opacity={dimmed ? 0.95 : 0.85} />
      </mesh>
      <mesh ref={ring1Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.074, 0]}>
        <ringGeometry args={[1.46, 1.5, 48, 1, 0, Math.PI * 1.45]} />
        <meshBasicMaterial color="#f5c451" transparent opacity={0.58} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.076, 0]}>
        <ringGeometry args={[0.92, 0.945, 32, 1, 0, Math.PI * 1.25]} />
        <meshBasicMaterial color={glowColor} transparent opacity={0.45} />
      </mesh>

      {/* Architectural Stark hangar columns */}
      {[-4.6, -2.3, 2.3, 4.6].map((x) => (
        <group key={x} position={[x, 2.6, -5.4]}>
          <mesh>
            <boxGeometry args={[0.3, 5.6, 0.42]} />
            <meshStandardMaterial color="#0f121a" metalness={0.85} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0.22]}>
            <boxGeometry args={[0.035, 4.5, 0.02]} />
            <meshBasicMaterial color={glowColor} transparent opacity={dimmed ? 0.48 : 0.3} />
          </mesh>
        </group>
      ))}

      {/* Overhead gantry halo light */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.45, 0]}>
        <torusGeometry args={[2.15, 0.03, 12, 64]} />
        <meshBasicMaterial color={glowColor} transparent opacity={dimmed ? 0.78 : 0.58} />
      </mesh>
    </group>
  );
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; resetKey?: string | null; onError?: (msg: string) => void },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message ?? 'WebGL renderer error' };
  }
  componentDidCatch(error: Error) {
    console.error('[Stark Armory] GLB Model Load Error:', error);
    this.props.onError?.(error?.message ?? 'Failed to load 3D model');
  }
  componentDidUpdate(prevProps: { resetKey?: string | null }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#05070c] p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-arc">Renderer Error</p>
          <h2 className="mt-2 font-display text-4xl text-bone">Could Not Load 3D Model</h2>
          <p className="mt-2 max-w-md text-sm text-mist">
            {this.state.message || 'Ensure your .glb/.gltf file is valid and self-contained with embedded textures.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ArmoryScene({
  gltf,
  resetKey,
  animation,
  explicitClip,
  presentationMode,
  autoRotate,
  reactorGlowEnabled,
  inspectionMode,
  finish,
  viewId,
  transitionTick,
  assemblyProgress,
  onActiveClipChange,
  onLoadError,
  onSelectComponent,
  reducedMotion,
}: {
  gltf: GLTF | null;
  resetKey?: string | null;
  animation: SuitAnimationId | null;
  explicitClip: string | null;
  presentationMode: PresentationModeId;
  autoRotate: boolean;
  reactorGlowEnabled: boolean;
  inspectionMode: InspectionModeId;
  finish: SuitFinish;
  viewId: CameraViewId;
  transitionTick: number;
  assemblyProgress: number;
  onActiveClipChange: (clipName: string | null) => void;
  onLoadError?: (msg: string) => void;
  onSelectComponent: (sys: SuitSystemId) => void;
  reducedMotion: boolean;
}) {
  const [bounds, setBounds] = useState<SuitBoundsInfo>(DEFAULT_BOUNDS);
  const isReactorFocus = presentationMode === 'reactor-focus';

  return (
    <SceneErrorBoundary resetKey={resetKey} onError={onLoadError}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [3.2, 2.05, 4.9], fov: 38, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="h-full w-full"
      >
        <color attach="background" args={[isReactorFocus ? '#03050a' : '#05070c']} />
        <fog attach="fog" args={[isReactorFocus ? '#03050a' : '#05070c', 8, 22]} />

        {/* Studio IBL Environment — enhances metallic reflections while preserving original textures */}
        <Environment resolution={256} frames={1} environmentIntensity={isReactorFocus ? 0.55 : 0.98}>
          <Lightformer form="ring" intensity={2.4} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#ccebff" />
          <Lightformer form="rect" intensity={3.4} position={[5, 3, 4]} rotation={[0, -Math.PI / 4, 0]} scale={[4, 6, 1]} color="#fff3d6" />
          <Lightformer form="rect" intensity={2.8} position={[-5, 3, -3]} rotation={[0, Math.PI / 4, 0]} scale={[4, 5, 1]} color="#7dd3fc" />
          <Lightformer form="rect" intensity={1.2} position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 14, 1]} color="#3a1216" />
        </Environment>

        {/* Dramatic Studio Lighting */}
        <ambientLight intensity={isReactorFocus ? 0.1 : 0.24} />
        <hemisphereLight args={['#a5d8ff', '#1b1111', isReactorFocus ? 0.2 : 0.42]} />
        <spotLight
          position={[4, 7.5, 5]}
          angle={0.42}
          penumbra={0.62}
          intensity={isReactorFocus ? 42 : 115 * Math.min(1, 0.35 + assemblyProgress * 0.65)}
          castShadow
          shadow-mapSize={[1024, 1024]}
          color="#fff4db"
        />
        <spotLight
          position={[-4.5, 5, -4]}
          angle={0.5}
          penumbra={0.7}
          intensity={isReactorFocus ? 115 : 80}
          color="#7dd3fc"
        />
        <pointLight position={[0, 1.4, 2.6]} intensity={isReactorFocus ? 1.1 : 2.3} color="#f5c451" distance={8} />
        <pointLight position={[0, 3.6, -2.5]} intensity={3.2} color="#38bdf8" distance={9} />

        <Suspense fallback={null}>
          <HangarEnvironment
            glowColor={finish.glow}
            dimmed={isReactorFocus}
            reducedMotion={reducedMotion}
          />

          {gltf && (
            <GltfSuitModel
              gltf={gltf}
              requestedAnimation={animation}
              explicitClip={explicitClip}
              presentationMode={presentationMode}
              autoRotate={autoRotate}
              reactorGlowEnabled={reactorGlowEnabled}
              inspectionMode={inspectionMode}
              finish={finish}
              revealProgress={assemblyProgress}
              reducedMotion={reducedMotion}
              onActiveClipChange={onActiveClipChange}
              onBoundsReady={setBounds}
              onSelectComponent={onSelectComponent}
            />
          )}

          <ContactShadows
            position={[0, 0.08, 0]}
            opacity={0.58}
            scale={7}
            blur={2.4}
            far={4}
            color="#000000"
          />

          {!reducedMotion && (
            <Sparkles
              count={55}
              scale={[8, 4.5, 8]}
              position={[0, 2.2, 0]}
              size={1.6}
              speed={0.22}
              color={finish.glow}
              opacity={isReactorFocus ? 0.62 : 0.4}
            />
          )}
        </Suspense>

        <CameraRig
          viewId={viewId}
          transitionTick={transitionTick}
          bounds={bounds}
          presentationMode={presentationMode}
          revealProgress={assemblyProgress}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </SceneErrorBoundary>
  );
}
