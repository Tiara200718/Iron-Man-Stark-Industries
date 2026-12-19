import type { CameraViewId, SuitAnimationId, SuitSystemId } from '../data/armoryData';

export interface JarvisAction {
  reply: string;
  setAnimation?: SuitAnimationId;
  setView?: CameraViewId;
  setSystem?: SuitSystemId;
  startAssembly?: boolean;
  openDiagnostics?: boolean;
}

/**
 * Original JARVIS-inspired command interpreter.
 * Uses local intent matching to drive live UI & 3D Armory controls without
 * exposing any API keys or copying protected movie voice audio.
 */
export function interpretJarvisCommand(raw: string): JarvisAction {
  const text = raw.toLowerCase().trim();

  if (/(assembl|suit up|build the suit|reveal)/.test(text)) {
    return {
      reply: 'Initiating the eight-stage suit assembly protocol. Stand clear of the platform, please.',
      startAssembly: true,
      setView: 'overview',
    };
  }

  if (/(back|rear|behind)/.test(text)) {
    return {
      reply: 'Rotating camera telemetry to rear elevation. Dorsal stabilizers are visible.',
      setView: 'back',
    };
  }

  if (/(arc reactor|reactor|chest|core)/.test(text)) {
    return {
      reply: 'Focusing optics on the Arc Reactor housing. Magnetic containment is simulated at 98 percent.',
      setView: 'reactor',
      setSystem: 'reactor',
      openDiagnostics: true,
    };
  }

  if (/(helmet|mask|face|head|visor|eyes)/.test(text)) {
    return {
      reply: 'Inspecting cranial shell and optic array. Faceplate servos are locked.',
      setView: 'helmet',
      setSystem: 'helmet',
      openDiagnostics: true,
    };
  }

  if (/(hand|gauntlet|palm)/.test(text)) {
    return {
      reply: 'Switching viewpoint to the right gauntlet emitter.',
      setView: 'hand',
      setSystem: 'repulsor',
      openDiagnostics: true,
    };
  }

  if (/(leg|boot|greave|knee|foot)/.test(text)) {
    return {
      reply: 'Lowering camera track to inspect leg armor and boot thrusters.',
      setView: 'leg',
      setSystem: 'environment',
      openDiagnostics: true,
    };
  }

  if (/(left)/.test(text)) {
    return { reply: 'Shifting inspection camera to port side.', setView: 'left' };
  }

  if (/(right)/.test(text)) {
    return { reply: 'Shifting inspection camera to starboard side.', setView: 'right' };
  }

  if (/(front|reset camera|overview|hangar|activate armor display|display)/.test(text)) {
    return {
      reply: 'Armor display active and centered on the primary gantry.',
      setView: text.includes('front') ? 'front' : 'overview',
    };
  }

  if (/(walk|walking|patrol)/.test(text)) {
    return {
      reply: 'Activating bipedal walking sequence on the display deck.',
      setAnimation: 'walk',
    };
  }

  if (/(run|sprint|jog)/.test(text)) {
    return {
      reply: 'Engaging sprint kinematics cycle. Watch the stride stabilization.',
      setAnimation: 'run',
    };
  }

  if (/(turn|spin|rotate suit)/.test(text)) {
    return {
      reply: 'Executing controlled 360-degree showcase rotation.',
      setAnimation: 'turn',
    };
  }

  if (/(takeoff|take off|fly|flight|hover|launch)/.test(text)) {
    return {
      reply: 'Boot and palm thrusters online. Initiating vertical flight takeoff.',
      setAnimation: 'takeoff',
      setSystem: 'flight',
    };
  }

  if (/(land|landing|touchdown)/.test(text)) {
    return {
      reply: 'Throttling down thrust vectors for controlled landing sequence.',
      setAnimation: 'land',
      setSystem: 'flight',
    };
  }

  if (/(hero landing|three point|impact pose)/.test(text)) {
    return {
      reply: 'Dropping into the classic three-point hero landing stance.',
      setAnimation: 'hero-landing',
      setView: 'overview',
    };
  }

  if (/(repulsor|blast|charge|fire)/.test(text)) {
    return {
      reply: 'Charging right palm repulsor capacitor for demonstration.',
      setAnimation: 'repulsor',
      setSystem: 'repulsor',
      setView: 'front',
    };
  }

  if (/(diagnostic|status|integrity|sensor|power|system)/.test(text)) {
    return {
      reply: 'All seven simulated suit diagnostic panels are online and reading nominal.',
      setSystem: 'integrity',
      openDiagnostics: true,
    };
  }

  if (/(idle|standby|stop|reset)/.test(text)) {
    return {
      reply: 'Returning chassis to low-power idle mode.',
      setAnimation: 'idle',
      setView: 'overview',
    };
  }

  return {
    reply:
      'Command logged. Try asking me to activate walking, inspect the Arc Reactor, show the back of the suit, initiate suit assembly, or switch to the hero landing pose.',
  };
}

/** Optional Web Speech API TTS wrapper with clean mute/volume support. */
export function speakJarvis(text: string, opts: { enabled: boolean; volume: number; onStart?: () => void; onEnd?: () => void }) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  if (!opts.enabled) return;

  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.98;
  utter.pitch = 0.9;
  utter.volume = Math.max(0, Math.min(1, opts.volume));

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /en-GB/i.test(v.lang) && /male|daniel|george|oliver/i.test(v.name)) ??
    voices.find((v) => /en-GB/i.test(v.lang)) ??
    voices.find((v) => /en-/i.test(v.lang));
  if (preferred) utter.voice = preferred;

  utter.onstart = () => opts.onStart?.();
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function cancelJarvisSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function supportsSpeechRecognition(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createSpeechRecognition(): {
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
} | null {
  if (!supportsSpeechRecognition()) return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => ReturnType<typeof createSpeechRecognition>;
    webkitSpeechRecognition?: new () => ReturnType<typeof createSpeechRecognition>;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  if (!rec) return null;
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  return rec;
}
