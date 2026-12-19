/**
 * Original Web Audio API cinematic synthesizer.
 * Default audio state is OFF (muted = true) to respect user preferences.
 * Zero copyrighted audio files are bundled or played.
 */
class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private volume = 0.55;
  private activeNodes: AudioNode[] = [];
  private ambienceNodes: AudioNode[] = [];
  private ambienceRunning = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted() {
    return this.muted;
  }

  public getVolume() {
    return this.volume;
  }

  public isAmbienceRunning() {
    return this.ambienceRunning;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(mute ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
    if (mute) {
      this.stopAmbience();
    }
  }

  public stopAll() {
    this.activeNodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        /* already stopped */
      }
    });
    this.activeNodes = [];
  }

  /** Toggle subtle Arc Reactor low-frequency lab ambience drone */
  public toggleAmbience(enable?: boolean): boolean {
    const target = enable ?? !this.ambienceRunning;
    if (!target) {
      this.stopAmbience();
      return false;
    }
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return false;
    if (this.ambienceRunning) return true;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, now);
    droneGain.gain.linearRampToValueAtTime(0.16, now + 1.2);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110.4, now);

    // Gentle LFO breathing on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(42, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.master);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.ambienceNodes = [osc1, osc2, lfo, lfoGain, filter, droneGain];
    this.ambienceRunning = true;
    return true;
  }

  public stopAmbience() {
    this.ambienceNodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        /* already stopped */
      }
    });
    this.ambienceNodes = [];
    this.ambienceRunning = false;
  }

  /** Dramatic original orchestral fanfare swell */
  public playOpeningFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return false;
    this.stopAll();

    const now = ctx.currentTime;

    // 1. Deep cinematic sub-bass boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 1.8);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.68, now + 0.06);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + 2.5);
    this.activeNodes.push(sub, subGain);

    // 2. Warm strings / brass chord swell
    const chords: { freq: number; start: number; dur: number; peak: number; type: OscillatorType }[] = [
      { freq: 73.42, start: 0.2, dur: 5.4, peak: 0.2, type: 'sawtooth' },
      { freq: 110.0, start: 0.4, dur: 5.2, peak: 0.14, type: 'triangle' },
      { freq: 174.61, start: 1.1, dur: 4.5, peak: 0.12, type: 'sawtooth' },
      { freq: 220.0, start: 1.5, dur: 4.2, peak: 0.11, type: 'sawtooth' },
      { freq: 293.66, start: 2.1, dur: 3.6, peak: 0.13, type: 'sawtooth' },
      { freq: 440.0, start: 2.7, dur: 3.1, peak: 0.11, type: 'triangle' },
      { freq: 587.33, start: 3.4, dur: 2.6, peak: 0.1, type: 'sine' },
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 3.8);
    filter.frequency.exponentialRampToValueAtTime(620, now + 5.8);
    filter.connect(this.master);
    this.activeNodes.push(filter);

    chords.forEach((c) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = c.type;
      osc.frequency.setValueAtTime(c.freq, now + c.start);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 6, now + c.start);
      gain.gain.setValueAtTime(0.0001, now + c.start);
      gain.gain.linearRampToValueAtTime(c.peak, now + c.start + 1.1);
      gain.gain.setValueAtTime(c.peak * 0.85, now + c.start + c.dur - 1.0);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + c.start + c.dur);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + c.start);
      osc.stop(now + c.start + c.dur + 0.1);
      this.activeNodes.push(osc, gain);
    });

    return true;
  }

  /** Subtle futuristic interface click */
  public playUiTick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Crisp comic-panel / mechanical lock sound */
  public playPanelTick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Stark Arc Reactor power-up harmonic pulse */
  public playArcPulse() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    [220, 440, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.82, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.28, now + 0.65);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12 / (idx + 1), now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      osc.connect(gain);
      gain.connect(this.master!);
      osc.start(now);
      osc.stop(now + 0.82);
    });
  }

  /** Heroic ascending fifth swell for Assemble / armor reveals */
  public playHeroicSwell() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const notes = [146.83, 220, 293.66, 369.99, 440];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + 1.4);
    filter.connect(this.master);

    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.08 + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + idx * 0.08);
      osc.stop(now + 2.5);
    });
  }
}

export const audioEngine = new CinematicAudioEngine();
