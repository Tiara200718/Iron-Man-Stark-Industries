import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Activity,
  ArrowLeft,
  Box,
  Camera,
  ChevronRight,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ASSEMBLY_STEPS,
  CAMERA_VIEWS,
  INSPECTION_MODES,
  PRESENTATION_MODES,
  SUIT_ANIMATIONS,
  SUIT_FINISHES,
  SUIT_SYSTEMS,
  type CameraViewId,
  type InspectionModeId,
  type PresentationModeId,
  type SuitAnimationId,
  type SuitSystemId,
} from '../data/armoryData';
import { useReducedMotionPref } from '../hooks/useMedia';
import { armoryAudio } from '../utils/armoryAudio';
import { parseGlbFromArrayBuffer, type GlbDiagnostics } from '../utils/gltfInspector';
import { cancelJarvisSpeech, type JarvisAction } from '../utils/jarvisAssistant';
import ArmoryScene from '../components/armory/ArmoryScene';
import JarvisPanel from '../components/armory/JarvisPanel';
import ArmoryAudioPanel from '../components/armory/ArmoryAudioPanel';
import { EASE } from '../components/fx';

const AUTO_MODEL_PATHS = [
  '/models/iron-man.glb',
  '/models/characters/iron-man.glb',
  '/assets/models/iron-man.glb',
];

type ModelLoadStatus = 'Checking' | 'No Model Loaded' | 'Loading' | 'Loaded' | 'Error';

const CLASSIFICATION_LABEL: Record<GlbDiagnostics['classification'], string> = {
  'rigged-animated': 'RIGGED & ANIMATED MODEL',
  'rigged-static': 'RIGGED MODEL (NO CLIPS)',
  'unrigged-static': 'STATIC 3D MODEL',
  empty: 'PARSED EMPTY (0 MESHES)',
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StarkArmoryPage() {
  const reduced = useReducedMotionPref();

  // Direct GLTFLoader.parse state
  const [checkingModel, setCheckingModel] = useState(true);
  const [loadStatus, setLoadStatus] = useState<ModelLoadStatus>('Checking');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [parsedGltf, setParsedGltf] = useState<GLTF | null>(null);
  const [diagnostics, setDiagnostics] = useState<GlbDiagnostics | null>(null);
  const [activeClip, setActiveClip] = useState<string | null>(null);
  const [explicitClip, setExplicitClip] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Static presentation, camera & inspection controls
  const [presentationMode, setPresentationMode] = useState<PresentationModeId>('turntable');
  const [autoRotate, setAutoRotate] = useState(!reduced);
  const [reactorGlow, setReactorGlow] = useState(true);
  const [inspectionMode, setInspectionMode] = useState<InspectionModeId>('full');
  const [animation, setAnimation] = useState<SuitAnimationId | null>(null);
  const [finishIdx, setFinishIdx] = useState(0);
  const [viewId, setViewId] = useState<CameraViewId>('overview');
  const [cameraTick, setCameraTick] = useState(0);

  const [activeSystem, setActiveSystem] = useState<SuitSystemId>('reactor');
  const [hudOpen, setHudOpen] = useState(true);
  const [jarvisOpen, setJarvisOpen] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);

  // Reveal choreography progress (0..1)
  const [assemblyProgress, setAssemblyProgress] = useState(1);
  const [revealing, setRevealing] = useState(false);
  const revealRafRef = useRef<number | null>(null);
  const lastStepRef = useRef(0);

  // Audio state — disabled until explicit user interaction
  const [audioSnap, setAudioSnap] = useState({ enabled: false, playing: false, muted: false });
  const [syncMusic, setSyncMusic] = useState(true);
  const [masterVol, setMasterVol] = useState(0.65);
  const [musicVol, setMusicVol] = useState(0.5);
  const [sfxVol, setSfxVol] = useState(0.78);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const finish = SUIT_FINISHES[finishIdx];
  const currentSystem = SUIT_SYSTEMS.find((s) => s.id === activeSystem) ?? SUIT_SYSTEMS[0];
  const isStaticModel = diagnostics !== null && !diagnostics.hasSkeleton;

  const availableAnimations = useMemo(
    () =>
      diagnostics
        ? SUIT_ANIMATIONS.filter((a) => diagnostics.supportedAnimations.includes(a.id))
        : [],
    [diagnostics],
  );

  const assemblyStepIdx = Math.min(
    ASSEMBLY_STEPS.length - 1,
    Math.floor(assemblyProgress * ASSEMBLY_STEPS.length),
  );
  const currentStep = ASSEMBLY_STEPS[assemblyStepIdx];

  useEffect(() => {
    return armoryAudio.subscribe((s) =>
      setAudioSnap({ enabled: s.enabled, playing: s.playing, muted: s.muted }),
    );
  }, []);

  // Cancel any active reveal loop cleanly
  const stopRevealLoop = useCallback(() => {
    if (revealRafRef.current !== null) {
      cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = null;
    }
  }, []);

  // Cinematic reveal using camera sweep, lighting ramp, scan ring & turntable settle
  const startReveal = useCallback(() => {
    stopRevealLoop();
    if (reduced) {
      setAssemblyProgress(1);
      setRevealing(false);
      return;
    }
    setInspectionMode('full');
    setPresentationMode('reveal');
    setAssemblyProgress(0);
    setRevealing(true);
    lastStepRef.current = 0;
    if (syncMusic) armoryAudio.setTrackById('intro');

    const duration = 5200;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setAssemblyProgress(p);

      const stepNow = Math.floor(p * 8);
      if (stepNow !== lastStepRef.current) {
        lastStepRef.current = stepNow;
        if (stepNow === 1) {
          armoryAudio.playReactorStartup();
          if (syncMusic) armoryAudio.setTrackById('reactor');
        }
        if (stepNow === 2) {
          armoryAudio.playHelmetActivate();
          if (syncMusic) armoryAudio.setTrackById('assembly');
        }
        if (stepNow === 3 || stepNow === 4) armoryAudio.playMechanicalSlide();
        if (stepNow === 5) armoryAudio.playArmorLock();
        if (stepNow === 6) {
          armoryAudio.playConfirm();
          if (syncMusic) armoryAudio.setTrackById('reveal');
        }
      }

      if (p < 1) {
        revealRafRef.current = requestAnimationFrame(tick);
      } else {
        revealRafRef.current = null;
        setRevealing(false);
        setPresentationMode('turntable');
      }
    };
    revealRafRef.current = requestAnimationFrame(tick);
  }, [reduced, stopRevealLoop, syncMusic]);

  const skipReveal = useCallback(() => {
    stopRevealLoop();
    setAssemblyProgress(1);
    setRevealing(false);
    setPresentationMode('turntable');
    setViewId('overview');
    setCameraTick((t) => t + 1);
    armoryAudio.playArmorLock();
  }, [stopRevealLoop]);

  // Auto-detect & parse public/models/iron-man.glb cleanly on mount
  useEffect(() => {
    let alive = true;
    (async () => {
      let found = false;
      for (const path of AUTO_MODEL_PATHS) {
        try {
          const headRes = await fetch(path, { method: 'HEAD' });
          const ct = headRes.headers.get('content-type') || '';
          if (!headRes.ok || ct.includes('text/html')) continue;

          found = true;
          if (!alive) return;
          setLoadStatus('Loading');
          setLoadError(null);

          const res = await fetch(path);
          if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${path}`);
          const buffer = await res.arrayBuffer();
          const result = await parseGlbFromArrayBuffer(buffer, {
            source: 'Default Path',
            fileName: path,
          });
          if (!alive) return;
          setParsedGltf(result.gltf);
          setDiagnostics(result.diagnostics);
          setActiveClip(result.diagnostics.activeClip);
          setAnimation(result.diagnostics.supportedAnimations[0] ?? null);
          setLoadStatus('Loaded');
          break;
        } catch (err) {
          if (found && alive) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error('[Stark Armory] Auto-load GLB error:', err);
            setLoadStatus('Error');
            setLoadError(msg);
          }
        }
      }
      if (alive) {
        setCheckingModel(false);
        if (!found) {
          setLoadStatus('No Model Loaded');
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Stark Armory — Live Suit Protocol | MCU Legacy';
    return () => {
      armoryAudio.stopAll();
      cancelJarvisSpeech();
      stopRevealLoop();
    };
  }, [stopRevealLoop]);

  // Load directly from user-selected File via ArrayBuffer -> GLTFLoader.parse
  const loadLocalGlb = useCallback(
    async (file: File) => {
      if (!/\.(glb|gltf)$/i.test(file.name)) {
        setLoadStatus('Error');
        setLoadError(`Unsupported file "${file.name}". Please select a .glb or .gltf file.`);
        return;
      }

      stopRevealLoop();
      setRevealing(false);
      setAssemblyProgress(1);
      setExplicitClip(null);
      setAnimation(null);
      setActiveClip(null);
      setParsedGltf(null);
      setDiagnostics(null);
      setLoadError(null);
      setLoadStatus('Loading');

      try {
        const buffer = await file.arrayBuffer();
        const result = await parseGlbFromArrayBuffer(buffer, {
          source: 'Uploaded File',
          fileName: file.name,
        });
        setParsedGltf(result.gltf);
        setDiagnostics(result.diagnostics);
        setActiveClip(result.diagnostics.activeClip);
        setAnimation(result.diagnostics.supportedAnimations[0] ?? null);
        setInspectionMode('full');
        setViewId('overview');
        setCameraTick((t) => t + 1);
        setLoadStatus('Loaded');
        armoryAudio.playArmorLock();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error('[Stark Armory] Failed to parse uploaded GLB:', err);
        setParsedGltf(null);
        setDiagnostics(null);
        setLoadStatus('Error');
        setLoadError(msg);
      }
    },
    [stopRevealLoop],
  );

  const clearLoadedModel = () => {
    stopRevealLoop();
    setRevealing(false);
    setParsedGltf(null);
    setDiagnostics(null);
    setActiveClip(null);
    setExplicitClip(null);
    setAnimation(null);
    setLoadError(null);
    setLoadStatus('No Model Loaded');
  };

  const handleLoadError = useCallback((msg: string) => {
    setLoadStatus('Error');
    setLoadError(msg);
  }, []);

  // Sync dynamic music cleanly with presentation mode or real rigged animation
  useEffect(() => {
    if (revealing) return;
    if (syncMusic && audioSnap.enabled) {
      if (animation === 'takeoff' || animation === 'land') armoryAudio.setTrackById('flight');
      else if (presentationMode === 'orbit-drift' || animation === 'walk' || animation === 'run')
        armoryAudio.setTrackById('reveal');
      else if (presentationMode === 'reactor-focus') armoryAudio.setTrackById('reactor');
      else armoryAudio.setTrackById('idle');
    }
    if (!audioSnap.enabled || audioSnap.muted) {
      armoryAudio.setFootstepLoop('off');
      armoryAudio.setFlightAmbience(false);
      return;
    }
    if (animation === 'walk') armoryAudio.setFootstepLoop('walk');
    else if (animation === 'run') armoryAudio.setFootstepLoop('run');
    else armoryAudio.setFootstepLoop('off');
    armoryAudio.setFlightAmbience(animation === 'takeoff' || animation === 'land');
  }, [animation, audioSnap.enabled, audioSnap.muted, presentationMode, revealing, syncMusic]);

  const handleSelectView = (id: CameraViewId) => {
    if (revealing) skipReveal();
    setViewId(id);
    setCameraTick((t) => t + 1);
    if (presentationMode === 'orbit-drift') setPresentationMode('manual');
    armoryAudio.playConfirm();
  };

  const handleSelectInspection = (mode: InspectionModeId) => {
    const def = INSPECTION_MODES.find((m) => m.id === mode);
    if (!def) return;
    if (revealing) skipReveal();
    setInspectionMode(mode);
    setViewId(def.viewId);
    setCameraTick((t) => t + 1);
    if (mode !== 'full') {
      setAutoRotate(false);
      setPresentationMode('manual');
    }
    if (mode === 'helmet') {
      setActiveSystem('helmet');
      armoryAudio.playHelmetActivate();
    } else if (mode === 'chest') {
      setActiveSystem('reactor');
      armoryAudio.playReactorStartup();
    } else if (mode === 'arms') {
      setActiveSystem('repulsor');
      armoryAudio.playRepulsor();
    } else if (mode === 'legs') {
      setActiveSystem('environment');
    } else {
      armoryAudio.playConfirm();
    }
  };

  const handleSelectPresentation = (mode: PresentationModeId) => {
    if (mode === 'reveal') {
      if (parsedGltf) startReveal();
      return;
    }
    stopRevealLoop();
    setRevealing(false);
    setAssemblyProgress(1);
    setPresentationMode(mode);
    setInspectionMode('full');
    if (mode === 'turntable') setAutoRotate(true);
    if (mode === 'manual') setAutoRotate(false);
    if (mode === 'reactor-focus') {
      setReactorGlow(true);
      setAutoRotate(false);
      setViewId('reactor');
      setCameraTick((t) => t + 1);
    }
    if (mode === 'orbit-drift') {
      setAutoRotate(false);
    }
    armoryAudio.playConfirm();
  };

  const handleSelectSystem = (id: SuitSystemId) => {
    setActiveSystem(id);
    setHudOpen(true);
    if (id === 'helmet') handleSelectInspection('helmet');
    else if (id === 'reactor') handleSelectInspection('chest');
    else if (id === 'repulsor') handleSelectInspection('arms');
    else if (id === 'environment') handleSelectInspection('legs');
    else {
      const sys = SUIT_SYSTEMS.find((s) => s.id === id);
      if (sys) handleSelectView(sys.recommendedView);
    }
  };

  const handleResetCamera = () => {
    stopRevealLoop();
    setRevealing(false);
    setAssemblyProgress(1);
    setInspectionMode('full');
    setViewId('overview');
    setCameraTick((t) => t + 1);
    armoryAudio.playConfirm();
  };

  const handleJarvisAction = (action: JarvisAction) => {
    if (action.startAssembly && parsedGltf) startReveal();
    if (action.setAnimation && diagnostics?.supportedAnimations.includes(action.setAnimation)) {
      setExplicitClip(null);
      setAnimation(action.setAnimation);
    }
    if (action.setView) handleSelectView(action.setView);
    if (action.setSystem) setActiveSystem(action.setSystem);
    if (action.openDiagnostics) setHudOpen(true);
  };

  // Show camera presets requested: Full Hangar, Front, Back, Left, Right, Top
  const angleViews = CAMERA_VIEWS.filter((v) =>
    ['overview', 'front', 'back', 'left', 'right', 'top'].includes(v.id),
  );

  return (
    <div
      className="relative h-[100svh] w-full overflow-hidden bg-[#05070c] text-bone select-none"
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setDragActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void loadLocalGlb(file);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void loadLocalGlb(file);
          e.target.value = '';
        }}
      />

      {/* Full-Screen 3D Hangar Canvas */}
      <div className="absolute inset-0">
        <ArmoryScene
          gltf={parsedGltf}
          resetKey={diagnostics?.fileName ?? null}
          animation={animation}
          explicitClip={explicitClip}
          presentationMode={presentationMode}
          autoRotate={autoRotate}
          reactorGlowEnabled={reactorGlow}
          inspectionMode={inspectionMode}
          finish={finish}
          viewId={viewId}
          transitionTick={cameraTick}
          assemblyProgress={assemblyProgress}
          onActiveClipChange={setActiveClip}
          onLoadError={handleLoadError}
          onSelectComponent={handleSelectSystem}
          reducedMotion={reduced}
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(3,5,10,0.7)_100%)]"
      />

      {/* Loading / Missing / Error Center Overlay */}
      {!parsedGltf && (checkingModel || loadStatus === 'Loading' || loadStatus === 'Error' || loadStatus === 'No Model Loaded') && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 pb-20 pt-24">
          <div className="pointer-events-auto w-full max-w-lg rounded-3xl border border-stark-gold/35 bg-[#070a12]/90 p-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:p-9">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-arc/35 bg-arc/10">
              {loadStatus === 'Loading' || checkingModel ? (
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-arc border-t-transparent" />
              ) : (
                <Box className="h-7 w-7 text-arc" />
              )}
            </div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-stark-gold">
              {loadStatus === 'Loading' || checkingModel
                ? 'Loading public/models/iron-man.glb...'
                : loadStatus === 'Error'
                  ? 'GLB Loading Error'
                  : 'No 3D Model Loaded'}
            </p>
            <h2 className="mt-2 font-display text-4xl leading-none tracking-wide text-bone sm:text-5xl">
              {loadStatus === 'Loading' || checkingModel
                ? 'Preparing Hangar'
                : loadStatus === 'Error'
                  ? 'Failed to Parse GLB'
                  : 'Load Iron Man .GLB'}
            </h2>
            {loadError ? (
              <p className="mt-4 rounded-xl border border-crimson-2/40 bg-crimson/15 p-3.5 text-left font-mono text-xs text-crimson-2">
                {loadError}
              </p>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {loadStatus === 'Loading' || checkingModel
                  ? 'Downloading and parsing the 30 MB Iron Man model with embedded PBR textures...'
                  : 'Select or drag-and-drop any .glb / .gltf file onto the hangar platform.'}
              </p>
            )}
            {!(loadStatus === 'Loading' || checkingModel) && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-arc to-[#bae6fd] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:brightness-110"
              >
                <Upload className="h-4 w-4" /> Select .GLB / .GLTF File
              </button>
            )}
          </div>
        </div>
      )}

      {/* Drag-and-Drop Overlay */}
      <AnimatePresence>
        {dragActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center border-2 border-dashed border-arc bg-[#05070c]/82 backdrop-blur-sm"
          >
            <div className="rounded-3xl border border-arc/50 bg-[#070a12]/95 px-10 py-8 text-center shadow-2xl">
              <Upload className="mx-auto mb-3 h-9 w-9 text-arc" />
              <p className="font-display text-4xl text-bone">Drop .GLB / .GLTF Suit</p>
              <p className="mt-1 font-mono text-xs text-arc">Replaces current suit &amp; disposes old GPU resources</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Armory Header */}
      <div className="pointer-events-none absolute inset-x-0 top-[76px] z-20 flex flex-wrap items-start justify-between gap-3 px-3 sm:px-5">
        <div className="pointer-events-auto max-w-[min(92vw,680px)] rounded-2xl border border-arc/25 bg-[#070a11]/82 px-4 py-2.5 backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                loadStatus === 'Loaded'
                  ? isStaticModel
                    ? 'bg-stark-gold shadow-[0_0_10px_#f5c451]'
                    : 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                  : loadStatus === 'Error'
                    ? 'bg-crimson-2 shadow-[0_0_10px_#ff3d5a]'
                    : 'bg-arc shadow-[0_0_10px_#7dd3fc]'
              }`}
            />
            <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-stark-gold">
              {diagnostics ? CLASSIFICATION_LABEL[diagnostics.classification] : loadStatus}
            </span>
            {diagnostics && (
              <span className="font-mono text-[9.5px] text-mist">
                · Meshes {diagnostics.totalMeshCount} · Skinned {diagnostics.skinnedMeshCount} · Bones {diagnostics.boneCount} · Clips {diagnostics.clipNames.length}
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h1 className="font-display text-2xl leading-none tracking-wide text-bone sm:text-3xl">
              STARK ARMORY
            </h1>
            <span className="font-mono text-[11px] font-semibold text-arc">
              {diagnostics ? `${diagnostics.fileName} (${formatBytes(diagnostics.fileSizeBytes)})` : finish.mark}
            </span>
          </div>
        </div>

        {/* Right Quick Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider backdrop-blur-xl transition ${
              autoRotate
                ? 'border-arc/50 bg-arc/15 text-arc'
                : 'border-white/15 bg-[#070a11]/75 text-silver hover:text-bone'
            }`}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <RotateCw className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{autoRotate ? 'Pause Spin' : 'Auto-Rotate'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReactorGlow((v) => !v)}
            title="Toggle subtle chest Arc Reactor glow effect"
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider backdrop-blur-xl transition ${
              reactorGlow
                ? 'border-arc/50 bg-arc/15 text-arc'
                : 'border-white/15 bg-[#070a11]/75 text-mist hover:text-bone'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Arc Glow</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-stark-gold/40 bg-stark-gold/12 px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider text-stark-gold backdrop-blur-xl transition hover:bg-stark-gold hover:text-ink"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{parsedGltf ? 'Upload .GLB' : 'Load .GLB'}</span>
          </button>

          {parsedGltf && (
            <button
              type="button"
              onClick={clearLoadedModel}
              title="Unload current GLB model"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#070a11]/75 text-mist backdrop-blur-xl transition hover:border-crimson-2 hover:text-crimson-2"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMixerOpen((v) => !v);
              setHudOpen(false);
            }}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider backdrop-blur-xl transition ${
              audioSnap.enabled && !audioSnap.muted && audioSnap.playing
                ? 'border-arc/50 bg-arc/15 text-arc'
                : 'border-white/15 bg-[#070a11]/75 text-silver hover:border-arc/40 hover:text-bone'
            }`}
          >
            {audioSnap.enabled && !audioSnap.muted ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Audio</span>
          </button>

          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider backdrop-blur-xl transition ${
              hudOpen
                ? 'border-arc/50 bg-arc/15 text-arc'
                : 'border-white/15 bg-[#070a11]/75 text-silver hover:border-arc/40 hover:text-bone'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">HUD</span>
          </button>

          <Link
            to="/armors"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[#070a11]/75 px-3 font-mono text-[10.5px] font-bold uppercase tracking-wider text-silver backdrop-blur-xl transition hover:border-stark-gold/50 hover:text-stark-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Gallery</span>
          </Link>
        </div>
      </div>

      {/* Live Cinematic Reveal Banner */}
      <AnimatePresence>
        {revealing && parsedGltf && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute left-1/2 top-[156px] z-20 w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl border border-arc/35 bg-[#070a12]/88 px-5 py-3 text-center backdrop-blur-xl"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-arc">
              <span>Hero Reveal · 0{currentStep.step} / 08</span>
              <button
                type="button"
                onClick={skipReveal}
                className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-0.5 text-[9.5px] text-bone hover:border-arc"
              >
                <SkipForward className="h-2.5 w-2.5" /> Skip
              </button>
            </div>
            <p className="mt-1 font-display text-2xl leading-none text-bone">{currentStep.title}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-arc via-stark-gold to-arc transition-all duration-100"
                style={{ width: `${Math.round(assemblyProgress * 100)}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Panel */}
      <ArmoryAudioPanel
        open={mixerOpen}
        onClose={() => setMixerOpen(false)}
        masterVol={masterVol}
        musicVol={musicVol}
        sfxVol={sfxVol}
        onMasterVol={setMasterVol}
        onMusicVol={setMusicVol}
        onSfxVol={setSfxVol}
        syncEnabled={syncMusic}
        onToggleSync={() => setSyncMusic((v) => !v)}
      />

      {/* Right-Hand Diagnostics & Suit Exploration HUD */}
      <AnimatePresence>
        {hudOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.28, ease: EASE }}
            aria-label="GLB diagnostics and suit exploration"
            className="absolute right-3 top-[148px] z-20 flex max-h-[calc(100svh-296px)] w-[min(92vw,312px)] flex-col overflow-hidden rounded-2xl border border-arc/25 bg-[#070a12]/88 backdrop-blur-xl sm:right-5"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
              <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-arc">
                <Cpu className="h-3.5 w-3.5" /> Suit Diagnostics
              </span>
              <button
                type="button"
                onClick={() => setHudOpen(false)}
                aria-label="Collapse HUD panel"
                className="text-mist hover:text-bone"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-4 text-xs">
              {/* REAL GLTF DIAGNOSTICS */}
              <div className="rounded-xl border border-arc/30 bg-black/55 p-3 font-mono text-[10.5px]">
                <div className="mb-2 flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                  <span className="font-bold uppercase tracking-[0.16em] text-bone">
                    {diagnostics ? CLASSIFICATION_LABEL[diagnostics.classification] : 'MODEL STATUS'}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Status</span>
                    <span className="text-bone">{loadStatus}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Meshes (Total)</span>
                    <span className="text-bone">{diagnostics ? diagnostics.totalMeshCount : '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Skinned Meshes</span>
                    <span className="text-bone">{diagnostics ? diagnostics.skinnedMeshCount : '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Skeletons</span>
                    <span className="text-bone">{diagnostics ? diagnostics.skeletonCount : '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Bones</span>
                    <span className="text-bone">{diagnostics ? diagnostics.boneCount : '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-smoke">Animations</span>
                    <span className={diagnostics && diagnostics.clipNames.length > 0 ? 'text-emerald-300 font-bold' : 'text-stark-gold'}>
                      {diagnostics ? diagnostics.clipNames.length : '—'}
                    </span>
                  </div>
                  {activeClip && (
                    <div className="flex justify-between gap-2">
                      <span className="text-smoke">Active Clip</span>
                      <span className="truncate text-emerald-300">{activeClip}</span>
                    </div>
                  )}
                </div>

                {diagnostics && !diagnostics.hasSemanticPartNames && (
                  <p className="mt-2.5 rounded-lg border border-stark-gold/25 bg-stark-gold/[0.07] px-2.5 py-1.5 text-[9.5px] leading-snug text-stark-gold">
                    Meshes ({diagnostics.meshNames.join(', ') || 'unnamed'}) have no anatomical names. Inspection modes use approximate bounding-box camera framing.
                  </p>
                )}

                {loadError && (
                  <p className="mt-2 rounded bg-crimson/15 px-2 py-1 text-[10px] text-crimson-2">
                    {loadError}
                  </p>
                )}
              </div>

              {/* Hangar Accent Color Switcher */}
              <div>
                <p className="mb-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-mist">
                  Hangar Accent Lighting
                </p>
                <div className="grid grid-cols-4 gap-1">
                  {SUIT_FINISHES.map((f, idx) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFinishIdx(idx);
                        armoryAudio.playConfirm();
                      }}
                      className={`rounded-lg border py-1 font-mono text-[9.5px] font-bold transition ${
                        finishIdx === idx
                          ? 'border-stark-gold bg-stark-gold text-ink'
                          : 'border-white/10 bg-white/[0.03] text-silver hover:text-bone'
                      }`}
                    >
                      {f.mark.replace('MK-', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulated System Readout */}
              <div className="border-t border-white/[0.07] pt-3">
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-2xl leading-none text-bone">{currentSystem.shortLabel}</p>
                  <span className="font-mono text-xs font-bold" style={{ color: currentSystem.accent }}>
                    {currentSystem.status} · {currentSystem.nominalValue}%
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-mist">{currentSystem.summary}</p>
                <p className="mt-1 font-mono text-[9px] text-smoke">Simulated telemetry for interactive display.</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Control Deck */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 px-3 sm:bottom-5 sm:px-5">
        <div className="pointer-events-auto mx-auto max-w-[1320px] space-y-2">
          {/* Row 1: Inspection Modes (Full Suit, Helmet, Chest, Arms, Legs) + Presentation Modes (no fake walk/run/fly!) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setJarvisOpen((v) => !v)}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 font-mono text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur-xl transition ${
                jarvisOpen
                  ? 'border-arc bg-arc text-ink shadow-[0_0_24px_rgba(125,211,252,0.35)]'
                  : 'border-arc/35 bg-[#070a12]/82 text-arc hover:bg-arc/15'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Assistant
            </button>

            {/* Real skeletal clips ONLY if a rigged GLB is loaded; otherwise Cinematic Presentation Modes */}
            <div className="rail flex flex-1 items-center gap-1.5 overflow-x-auto rounded-xl border border-white/12 bg-[#070a12]/78 p-1.5 backdrop-blur-xl">
              {availableAnimations.length > 0 ? (
                <>
                  <span className="shrink-0 px-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                    Rigged Clips
                  </span>
                  {availableAnimations.map((a) => {
                    const active = animation === a.id && !explicitClip;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setExplicitClip(null);
                          setAnimation(a.id);
                          armoryAudio.playConfirm();
                        }}
                        className={`shrink-0 rounded-lg px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider transition ${
                          active
                            ? 'bg-emerald-400 text-ink'
                            : 'text-silver hover:bg-white/10 hover:text-bone'
                        }`}
                      >
                        {a.shortLabel}
                      </button>
                    );
                  })}
                </>
              ) : (
                <>
                  <span className="shrink-0 px-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-stark-gold">
                    Showcase
                  </span>
                  {PRESENTATION_MODES.map((m) => {
                    const active = presentationMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectPresentation(m.id)}
                        title={m.description}
                        className={`shrink-0 rounded-lg px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider transition ${
                          active
                            ? 'bg-gradient-to-r from-arc to-[#bae6fd] text-ink shadow-[0_0_16px_rgba(125,211,252,0.3)]'
                            : 'text-silver hover:bg-white/10 hover:text-bone'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={startReveal}
              disabled={!parsedGltf}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.15em] backdrop-blur-xl transition ${
                parsedGltf
                  ? 'border-stark-gold/40 bg-stark-gold/15 text-stark-gold hover:bg-stark-gold hover:text-ink'
                  : 'cursor-not-allowed border-white/10 bg-white/[0.03] text-smoke'
              }`}
            >
              <Play className="h-3 w-3 fill-current" />
              <span className="hidden sm:inline">Reveal</span>
            </button>
          </div>

          {/* Row 2: Suit Inspection Modes + Camera Angle Presets + Reset */}
          <div className="rail flex items-center gap-1.5 overflow-x-auto rounded-xl border border-white/10 bg-[#070a12]/74 px-2 py-1.5 backdrop-blur-xl">
            <span className="flex shrink-0 items-center gap-1 px-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-stark-gold">
              Inspect
            </span>
            {INSPECTION_MODES.map((m) => {
              const active = inspectionMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectInspection(m.id)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                    active
                      ? 'border border-stark-gold/55 bg-stark-gold/15 text-stark-gold'
                      : 'border border-transparent text-silver hover:bg-white/[0.06] hover:text-bone'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}

            <span className="mx-1 h-4 w-px shrink-0 bg-white/15" />

            <span className="flex shrink-0 items-center gap-1 px-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-arc/85">
              <Camera className="h-3.5 w-3.5" /> Angle
            </span>
            {angleViews.map((v) => {
              const active = viewId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectView(v.id)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                    active
                      ? 'border border-arc/50 bg-arc/15 text-arc'
                      : 'border border-transparent text-mist hover:bg-white/[0.06] hover:text-bone'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleResetCamera}
              className="ml-auto flex shrink-0 items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1 font-mono text-[10px] text-silver transition hover:border-stark-gold/50 hover:text-stark-gold"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
            <span className="hidden shrink-0 items-center gap-1 px-1.5 font-mono text-[9px] text-smoke xl:flex">
              <Layers className="h-3 w-3" /> Drag · Scroll
            </span>
          </div>
        </div>
      </div>

      <JarvisPanel
        open={jarvisOpen}
        onClose={() => setJarvisOpen(false)}
        onAction={handleJarvisAction}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled((v) => !v)}
        volume={masterVol}
      />
    </div>
  );
}
