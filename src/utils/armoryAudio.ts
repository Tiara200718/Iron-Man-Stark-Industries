/**
 * Original Web Audio API Cinematic Music & Sound Design Engine for STARK ARMORY.
 *
 * - Zero copyrighted movie soundtracks or ripped voice/audio recordings.
 * - Composes 6 original electronic + orchestral cue movements dynamically.
 * - Respects browser autoplay restrictions (starts ONLY after explicit user click).
 * - Smooth cross-fading between scenes, zero overlapping loops, clean stop on unmount.
 * - Automatic music ducking while the JARVIS-inspired assistant speaks.
 */

export interface ArmoryTrack {
  id: 'intro' | 'reactor' | 'assembly' | 'reveal' | 'flight' | 'idle';
  title: string;
  mood: string;
  durationSec: number;
  bpm: number;
  /** Root chord progression in Hz */
  chords: number[][];
  hasPercussion: boolean;
  hasBrass: boolean;
  hasArp: boolean;
}

export const ARMORY_TRACKS: ArmoryTrack[] = [
  {
    id: 'intro',
    title: 'Hangar Prelude',
    mood: 'Atmospheric Introduction',
    durationSec: 32,
    bpm: 72,
    chords: [
      [73.42, 110.0, 146.83], // Dm
      [58.27, 116.54, 174.61], // Bb
      [65.41, 130.81, 196.0], // C
      [73.42, 110.0, 164.81], // Dm add9
    ],
    hasPercussion: false,
    hasBrass: false,
    hasArp: false,
  },
  {
    id: 'reactor',
    title: 'Arc Ignition',
    mood: 'Musical Build-Up',
    durationSec: 28,
    bpm: 92,
    chords: [
      [73.42, 110.0, 174.61, 220.0],
      [65.41, 130.81, 196.0, 261.63],
      [58.27, 116.54, 174.61, 233.08],
      [82.41, 110.0, 164.81, 220.0],
    ],
    hasPercussion: true,
    hasBrass: false,
    hasArp: true,
  },
  {
    id: 'assembly',
    title: 'Forging Mark LXXXV',
    mood: 'Rhythmic Mechanical Score',
    durationSec: 24,
    bpm: 112,
    chords: [
      [73.42, 146.83, 220.0],
      [87.31, 174.61, 261.63],
      [98.0, 146.83, 196.0],
      [110.0, 164.81, 220.0],
    ],
    hasPercussion: true,
    hasBrass: true,
    hasArp: true,
  },
  {
    id: 'reveal',
    title: 'Iron Sovereign',
    mood: 'Heroic Orchestral Climax',
    durationSec: 36,
    bpm: 108,
    chords: [
      [73.42, 146.83, 220.0, 293.66, 369.99], // D major heroic
      [98.0, 146.83, 246.94, 293.66], // G
      [110.0, 164.81, 220.0, 329.63], // A
      [73.42, 146.83, 220.0, 369.99, 440.0], // D5 climax
    ],
    hasPercussion: true,
    hasBrass: true,
    hasArp: true,
  },
  {
    id: 'flight',
    title: 'Skyward Protocol',
    mood: 'Energetic Flight Score',
    durationSec: 30,
    bpm: 126,
    chords: [
      [82.41, 164.81, 246.94, 329.63], // Em
      [65.41, 130.81, 196.0, 293.66], // Cadd9
      [73.42, 146.83, 220.0, 293.66], // D
      [98.0, 146.83, 196.0, 293.66], // G/D
    ],
    hasPercussion: true,
    hasBrass: true,
    hasArp: true,
  },
  {
    id: 'idle',
    title: 'Quiet Steel',
    mood: 'Calm Futuristic Ambience',
    durationSec: 40,
    bpm: 66,
    chords: [
      [55.0, 110.0, 164.81], // A sus
      [65.41, 130.81, 196.0], // C
      [73.42, 110.0, 164.81], // Dm9
      [55.0, 110.0, 146.83], // Asus4
    ],
    hasPercussion: false,
    hasBrass: false,
    hasArp: false,
  },
];

type StateListener = (state: {
  enabled: boolean;
  playing: boolean;
  muted: boolean;
  ducked: boolean;
  trackIndex: number;
  progress: number;
  elapsedSec: number;
}) => void;

class ArmoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private enabled = false;
  private playing = false;
  private muted = false;
  private ducked = false;
  private masterVol = 0.65;
  private musicVol = 0.5;
  private sfxVol = 0.78;

  private trackIndex = 0;
  private trackStartTime = 0;
  private stepIdx = 0;
  private seqTimer: number | null = null;
  private progressTimer: number | null = null;
  private flightNodes: AudioNode[] = [];
  private stepTimer: number | null = null;
  private listeners = new Set<StateListener>();

  public subscribe(fn: StateListener): () => void {
    this.listeners.add(fn);
    this.emitState();
    return () => this.listeners.delete(fn);
  }

  private emitState() {
    const track = ARMORY_TRACKS[this.trackIndex];
    const elapsed = this.playing ? ((performance.now() - this.trackStartTime) / 1000) % track.durationSec : 0;
    const payload = {
      enabled: this.enabled,
      playing: this.playing,
      muted: this.muted,
      ducked: this.ducked,
      trackIndex: this.trackIndex,
      elapsedSec: elapsed,
      progress: track.durationSec > 0 ? elapsed / track.durationSec : 0,
    };
    this.listeners.forEach((fn) => fn(payload));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.duckGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      // Music -> Ducking -> Master -> Output
      this.musicBus.connect(this.duckGain);
      this.duckGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.duckGain.gain.value = 1;
      this.applyGains();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private applyGains() {
    if (!this.ctx || !this.masterGain || !this.musicBus || !this.sfxGain || !this.duckGain) return;
    const t = this.ctx.currentTime;
    const live = this.enabled && !this.muted;
    this.masterGain.gain.setTargetAtTime(live ? this.masterVol : 0, t, 0.08);
    this.musicBus.gain.setTargetAtTime(this.playing ? this.musicVol : 0, t, 0.16);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol, t, 0.05);
    this.duckGain.gain.setTargetAtTime(this.ducked ? 0.22 : 1.0, t, 0.18);
  }

  public enable(initialTrackId: ArmoryTrack['id'] = 'intro') {
    this.enabled = true;
    this.muted = false;
    this.playing = true;
    this.ensureContext();
    const idx = ARMORY_TRACKS.findIndex((t) => t.id === initialTrackId);
    if (idx >= 0) this.trackIndex = idx;
    this.applyGains();
    this.startSequencer();
    this.playConfirm();
    this.emitState();
  }

  public setPlaying(play: boolean) {
    if (!this.enabled && play) {
      this.enable(ARMORY_TRACKS[this.trackIndex].id);
      return;
    }
    this.playing = play;
    if (play) {
      this.startSequencer();
    } else {
      this.stopSequencer();
    }
    this.applyGains();
    this.emitState();
  }

  public togglePlay() {
    this.setPlaying(!this.playing);
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    this.applyGains();
    this.emitState();
  }

  public setMasterVolume(v: number) {
    this.masterVol = Math.max(0, Math.min(1, v));
    this.applyGains();
  }

  public setMusicVolume(v: number) {
    this.musicVol = Math.max(0, Math.min(1, v));
    this.applyGains();
  }

  public setSfxVolume(v: number) {
    this.sfxVol = Math.max(0, Math.min(1, v));
    this.applyGains();
  }

  /** Smoothly lowers music while JARVIS speaks, then restores it afterward. */
  public setDucking(duck: boolean) {
    this.ducked = duck;
    this.applyGains();
    this.emitState();
  }

  public setTrackById(id: ArmoryTrack['id']) {
    const idx = ARMORY_TRACKS.findIndex((t) => t.id === id);
    if (idx === -1 || idx === this.trackIndex) return;
    this.trackIndex = idx;
    this.stepIdx = 0;
    this.trackStartTime = performance.now();
    if (this.enabled && this.playing) {
      this.startSequencer();
    }
    this.emitState();
  }

  public nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % ARMORY_TRACKS.length;
    this.stepIdx = 0;
    this.trackStartTime = performance.now();
    if (this.enabled && this.playing) this.startSequencer();
    this.playConfirm();
    this.emitState();
  }

  public prevTrack() {
    this.trackIndex = (this.trackIndex - 1 + ARMORY_TRACKS.length) % ARMORY_TRACKS.length;
    this.stepIdx = 0;
    this.trackStartTime = performance.now();
    if (this.enabled && this.playing) this.startSequencer();
    this.playConfirm();
    this.emitState();
  }

  private stopSequencer() {
    if (this.seqTimer !== null) {
      window.clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  /** Original electronic + orchestral real-time step synthesizer (prevents overlapping loops). */
  private startSequencer() {
    this.stopSequencer();
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;

    const track = ARMORY_TRACKS[this.trackIndex];
    const stepMs = (60 / track.bpm / 2) * 1000; // eighth-note pulse
    this.trackStartTime = performance.now();

    const triggerStep = () => {
      if (!this.enabled || !this.playing || !this.ctx || !this.musicBus) return;
      const now = this.ctx.currentTime;
      const chordIndex = Math.floor(this.stepIdx / 8) % track.chords.length;
      const chord = track.chords[chordIndex];
      const inBar = this.stepIdx % 8;

      // 1. Warm strings / atmospheric pad on bar downbeat
      if (inBar === 0) {
        const barDur = (stepMs * 8) / 1000;
        const padFilter = this.ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(track.hasBrass ? 1150 : 540, now);
        padFilter.connect(this.musicBus);

        chord.forEach((freq, i) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = i === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.detune.setValueAtTime((i - 1) * 4, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(track.hasBrass ? 0.085 : 0.06, now + 0.55);
          g.gain.setValueAtTime(track.hasBrass ? 0.07 : 0.045, now + Math.max(0.6, barDur - 0.5));
          g.gain.exponentialRampToValueAtTime(0.001, now + barDur + 0.25);
          osc.connect(g);
          g.connect(padFilter);
          osc.start(now);
          osc.stop(now + barDur + 0.3);
        });
      }

      // 2. Heroic brass stabs on strong beats
      if (track.hasBrass && (inBar === 0 || inBar === 4)) {
        const brassF = this.ctx.createBiquadFilter();
        brassF.type = 'lowpass';
        brassF.frequency.setValueAtTime(360, now);
        brassF.frequency.exponentialRampToValueAtTime(1650, now + 0.22);
        brassF.frequency.exponentialRampToValueAtTime(480, now + 0.65);
        brassF.connect(this.musicBus);

        [chord[0] * 2, chord[1] ? chord[1] * 1.5 : chord[0] * 3].forEach((f) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.065, now + 0.07);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
          osc.connect(g);
          g.connect(brassF);
          osc.start(now);
          osc.stop(now + 0.72);
        });
      }

      // 3. Futuristic pulsing synth arpeggio
      if (track.hasArp) {
        const note = chord[inBar % chord.length] * 2;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, now + stepMs / 1000 * 0.92);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + stepMs / 1000);
      }

      // 4. Cinematic taiko / sub percussion pulse
      if (track.hasPercussion && (inBar === 0 || inBar === 3 || inBar === 6)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(inBar === 0 ? 115 : 88, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        g.gain.setValueAtTime(inBar === 0 ? 0.22 : 0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + 0.26);
      }

      this.stepIdx = (this.stepIdx + 1) % 32;
    };

    triggerStep();
    this.seqTimer = window.setInterval(triggerStep, stepMs);
    this.progressTimer = window.setInterval(() => this.emitState(), 250);
  }

  private canPlaySfx() {
    return this.enabled && !this.muted;
  }

  public playConfirm() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [660, 990].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      g.gain.setValueAtTime(0.08, now + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.14);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.16);
    });
  }

  /** Original futuristic notification chime when JARVIS responds */
  public playJarvisChime() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      g.gain.setValueAtTime(0.001, now + idx * 0.055);
      g.gain.linearRampToValueAtTime(0.075, now + idx * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.3);
    });
  }

  /** Helmet visor & servo activation */
  public playHelmetActivate() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playReactorStartup() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [110, 220, 440, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.42, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 1.1);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.1 / (idx + 1), now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.48);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 1.52);
    });
  }

  public playMechanicalSlide() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.22);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(520, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playArmorLock() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playFootstep() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.11);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public setFootstepLoop(mode: 'off' | 'walk' | 'run') {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (mode === 'off') return;
    const interval = mode === 'run' ? 280 : 520;
    this.stepTimer = window.setInterval(() => this.playFootstep(), interval);
  }

  public playRepulsor() {
    if (!this.canPlaySfx()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const whine = ctx.createOscillator();
    const wg = ctx.createGain();
    whine.type = 'sine';
    whine.frequency.setValueAtTime(320, now);
    whine.frequency.exponentialRampToValueAtTime(2200, now + 0.55);
    wg.gain.setValueAtTime(0.001, now);
    wg.gain.linearRampToValueAtTime(0.12, now + 0.44);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    whine.connect(wg);
    wg.connect(this.sfxGain);
    whine.start(now);
    whine.stop(now + 0.74);
  }

  public setFlightAmbience(active: boolean) {
    if (!active || !this.canPlaySfx()) {
      this.stopNodes(this.flightNodes);
      this.flightNodes = [];
      return;
    }
    if (this.flightNodes.length > 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(250, now);
    filter.Q.setValueAtTime(0.95, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.45);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(now);

    this.flightNodes = [noise, filter, g];
  }

  private stopNodes(list: AudioNode[]) {
    list.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        /* already stopped */
      }
    });
  }

  /** Smoothly fade out and halt all audio when leaving the Armory page */
  public stopAll() {
    this.stopSequencer();
    this.setFootstepLoop('off');
    this.setFlightAmbience(false);
    this.playing = false;
    this.enabled = false;
    this.ducked = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
    this.emitState();
  }
}

export const armoryAudio = new ArmoryAudioEngine();
