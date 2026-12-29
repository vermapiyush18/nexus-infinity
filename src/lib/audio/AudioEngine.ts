/**
 * NEXUS INFINITY — procedural sound design.
 *
 * Everything you hear is synthesised in the browser with the Web Audio API:
 * detuned drones, filtered air, shimmer partials, a mechanical pulse and
 * layered one-shots. No audio files, no licensed samples, no autoplay —
 * the engine only starts after an explicit visitor gesture.
 */

export interface AudioMood {
  /** Drone root frequency in Hz. */
  root: number;
  /** Low-pass cutoff of the drone, Hz. */
  filter: number;
  /** 0..1 amplitude of filtered noise "air". */
  air: number;
  /** 0..1 high shimmer partials. */
  shimmer: number;
  /** 0..1 rhythmic mechanical pulse. */
  mech: number;
  /** 0..1 sub layer. */
  sub: number;
}

const DEFAULT_MOOD: AudioMood = {
  root: 55,
  filter: 380,
  air: 0.06,
  shimmer: 0.25,
  mech: 0,
  sub: 0.25,
};

export type OneShot = 'click' | 'open' | 'close' | 'warp' | 'activate' | 'surge' | 'reveal' | 'boom' | 'chime' | 'portal';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambient: GainNode | null = null;
  private droneOsc: OscillatorNode[] = [];
  private droneFilter: BiquadFilterNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  private airGain: GainNode | null = null;
  private shimmerGain: GainNode | null = null;
  private shimmerOsc: OscillatorNode[] = [];
  private mechGain: GainNode | null = null;
  private mechOsc: OscillatorNode | null = null;
  private mechFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private volume = 0.72;
  private mood: AudioMood = { ...DEFAULT_MOOD };
  private duck = 1;

  get ready(): boolean {
    return this.ctx !== null;
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  /** Must be called from a user gesture (click / key / touch). */
  init(): boolean {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    if (typeof window === 'undefined') return false;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;

    let ctx: AudioContext;
    try {
      ctx = new Ctor({ latencyHint: 'playback' });
    } catch {
      return false;
    }
    this.ctx = ctx;

    // ---- master chain -------------------------------------------------
    const master = ctx.createGain();
    master.gain.value = 0;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 22;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.32;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.master = master;

    const ambient = ctx.createGain();
    ambient.gain.value = 1;
    ambient.connect(master);
    this.ambient = ambient;

    // ---- noise buffer (soft brown-ish) --------------------------------
    const seconds = 3;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.018 * white) / 1.018;
      data[i] = last * 3.1 + white * 0.04;
    }
    // fade loop edges to avoid clicks
    const fade = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      data[i] *= k;
      data[length - 1 - i] *= k;
    }
    this.noiseBuffer = buffer;

    // ---- drone ---------------------------------------------------------
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = this.mood.filter;
    droneFilter.Q.value = 0.7;
    droneFilter.connect(ambient);
    this.droneFilter = droneFilter;

    const ratios = [1, 1.5, 2];
    const gains = [0.24, 0.11, 0.045];
    const types: OscillatorType[] = ['sine', 'sine', 'triangle'];
    const detunes = [0, 4, -5];
    ratios.forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      osc.type = types[i];
      osc.frequency.value = this.mood.root * ratio;
      osc.detune.value = detunes[i];
      const g = ctx.createGain();
      g.gain.value = gains[i];
      osc.connect(g);
      g.connect(droneFilter);
      osc.start();
      this.droneOsc.push(osc);
    });

    // ---- sub -----------------------------------------------------------
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = this.mood.root / 2;
    const subGain = ctx.createGain();
    subGain.gain.value = this.mood.sub * 0.24;
    subOsc.connect(subGain);
    subGain.connect(ambient);
    subOsc.start();
    this.subOsc = subOsc;
    this.subGain = subGain;

    // ---- air -----------------------------------------------------------
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = buffer;
    airSrc.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.4;
    const airHp = ctx.createBiquadFilter();
    airHp.type = 'highpass';
    airHp.frequency.value = 90;
    const airGain = ctx.createGain();
    airGain.gain.value = this.mood.air * 0.22;
    airSrc.connect(airFilter);
    airFilter.connect(airHp);
    airHp.connect(airGain);
    airGain.connect(ambient);
    airSrc.start();
    this.airGain = airGain;

    // slow breathing of the air layer
    this.attachLfo(0.07, 0.06, airGain.gain);

    // ---- shimmer -------------------------------------------------------
    const shimmerBus = ctx.createGain();
    const shimmerHp = ctx.createBiquadFilter();
    shimmerHp.type = 'highpass';
    shimmerHp.frequency.value = 520;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = this.mood.shimmer * 0.02;
    shimmerBus.connect(shimmerHp);
    shimmerHp.connect(shimmerGain);
    shimmerGain.connect(ambient);
    this.shimmerGain = shimmerGain;

    const shimmerMultipliers = [12, 18.02, 24.03];
    const shimmerLevels = [0.5, 0.32, 0.18];
    shimmerMultipliers.forEach((mult, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = this.mood.root * mult;
      const g = ctx.createGain();
      g.gain.value = shimmerLevels[i];
      osc.connect(g);
      g.connect(shimmerBus);
      osc.start();
      this.shimmerOsc.push(osc);
    });
    // gentle tremolo on the shimmer bus
    this.attachLfo(0.11, 0.28, shimmerBus.gain, 0.72);

    // ---- mechanical pulse ---------------------------------------------
    const mechOsc = ctx.createOscillator();
    mechOsc.type = 'sawtooth';
    mechOsc.frequency.value = this.mood.root * 2;
    const mechFilter = ctx.createBiquadFilter();
    mechFilter.type = 'lowpass';
    mechFilter.frequency.value = 240;
    mechFilter.Q.value = 1.2;
    const pulseVca = ctx.createGain();
    pulseVca.gain.value = 0.5;
    const mechGain = ctx.createGain();
    mechGain.gain.value = 0;
    mechOsc.connect(mechFilter);
    mechFilter.connect(pulseVca);
    pulseVca.connect(mechGain);
    mechGain.connect(ambient);
    mechOsc.start();
    this.attachLfo(0.82, 0.5, pulseVca.gain, 0.0);
    this.mechOsc = mechOsc;
    this.mechFilter = mechFilter;
    this.mechGain = mechGain;

    // apply saved state
    this.applyMaster(0.05);
    this.setMood(this.mood, 1.2);
    return true;
  }

  /** Connect a low-frequency oscillator to an AudioParam, with base offset. */
  private attachLfo(freq: number, depth: number, param: AudioParam, offset = 0): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = freq;
    const depthGain = ctx.createGain();
    depthGain.gain.value = depth;
    lfo.connect(depthGain);
    depthGain.connect(param);
    lfo.start();
    if (offset !== 0) param.value = offset;
  }

  private applyMaster(fade = 0.2): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const target = this.enabled ? this.volume * 0.5 : 0;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(target, now, Math.max(fade, 0.02));
  }

  async resume(): Promise<void> {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        /* ignored */
      }
    }
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) {
      if (!this.ctx) this.init();
      void this.resume();
      // nudge silent state after a suspended context resumes
      window.setTimeout(() => this.applyMaster(0.25), 60);
    }
    this.applyMaster(0.18);
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    this.applyMaster(0.12);
  }

  /** Cross-fade the ambient bed to a new chapter/domain mood. */
  setMood(mood: AudioMood, fade = 2.4): void {
    this.mood = { ...mood };
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const k = Math.max(fade / 3, 0.05);
    const ratios = [1, 1.5, 2];
    this.droneOsc.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(mood.root * ratios[i], t, k);
    });
    this.droneFilter?.frequency.setTargetAtTime(mood.filter, t, k);
    if (this.subOsc) this.subOsc.frequency.setTargetAtTime(mood.root / 2, t, k);
    this.subGain?.gain.setTargetAtTime(mood.sub * 0.24, t, k);
    this.airGain?.gain.setTargetAtTime(mood.air * 0.22, t, k);
    this.shimmerGain?.gain.setTargetAtTime(mood.shimmer * 0.02, t, k);
    const mults = [12, 18.02, 24.03];
    this.shimmerOsc.forEach((osc, i) => osc.frequency.setTargetAtTime(mood.root * mults[i], t, k));
    this.mechOsc?.frequency.setTargetAtTime(mood.root * 2, t, k);
    this.mechFilter?.frequency.setTargetAtTime(140 + mood.mech * 320, t, k);
    this.mechGain?.gain.setTargetAtTime(mood.mech * 0.075, t, k);
  }

  /** Momentarily pull the ambient bed down (e.g. the silence before the reveal). */
  setDuck(level: number, fade = 0.6): void {
    this.duck = level;
    const ctx = this.ctx;
    if (!ctx || !this.ambient) return;
    this.ambient.gain.setTargetAtTime(level, ctx.currentTime, Math.max(fade / 3, 0.03));
  }

  private noiseSource(): AudioBufferSourceNode | null {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer) return null;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    return src;
  }

  /** Envelope helper: attack to peak, exponential-ish decay to silence. */
  private env(gain: GainNode, start: number, attack: number, peak: number, hold: number, decay: number): void {
    const g = gain.gain;
    g.setValueAtTime(0.0001, start);
    g.linearRampToValueAtTime(peak, start + attack);
    g.setValueAtTime(peak, start + attack + hold);
    g.exponentialRampToValueAtTime(0.0001, start + attack + hold + decay);
  }

  play(name: OneShot): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || !this.master) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime + 0.01;
    const out = this.master;

    switch (name) {
      case 'click': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
        this.env(g, now, 0.008, 0.09, 0, 0.1);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }
      case 'chime': {
        [659.25, 987.77].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          this.env(g, now + i * 0.09, 0.02, 0.06, 0, 0.9);
          osc.connect(g);
          g.connect(out);
          osc.start(now + i * 0.09);
          osc.stop(now + 1.2);
        });
        break;
      }
      case 'open': {
        const noise = this.noiseSource();
        if (noise) {
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.value = 0.9;
          bp.frequency.setValueAtTime(420, now);
          bp.frequency.exponentialRampToValueAtTime(1700, now + 0.42);
          const g = ctx.createGain();
          this.env(g, now, 0.1, 0.14, 0, 0.35);
          noise.connect(bp);
          bp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 0.7);
        }
        const osc = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.6, now);
        osc.frequency.exponentialRampToValueAtTime(493.9, now + 0.3);
        this.env(g2, now, 0.03, 0.06, 0, 0.45);
        osc.connect(g2);
        g2.connect(out);
        osc.start(now);
        osc.stop(now + 0.6);
        break;
      }
      case 'close': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(493.9, now);
        osc.frequency.exponentialRampToValueAtTime(246.9, now + 0.22);
        this.env(g, now, 0.01, 0.06, 0, 0.24);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.36);
        break;
      }
      case 'portal': {
        // push-through whoosh with a rising ring
        const noise = this.noiseSource();
        if (noise) {
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.value = 1.6;
          bp.frequency.setValueAtTime(240, now);
          bp.frequency.exponentialRampToValueAtTime(3200, now + 0.55);
          bp.frequency.exponentialRampToValueAtTime(500, now + 1.1);
          const g = ctx.createGain();
          this.env(g, now, 0.12, 0.2, 0.05, 0.9);
          noise.connect(bp);
          bp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 1.4);
        }
        const osc = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(98, now);
        osc.frequency.exponentialRampToValueAtTime(392, now + 0.8);
        this.env(g2, now, 0.15, 0.07, 0, 0.6);
        osc.connect(g2);
        g2.connect(out);
        osc.start(now);
        osc.stop(now + 1.6);
        break;
      }
      case 'warp': {
        const noise = this.noiseSource();
        if (noise) {
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.value = 1.1;
          bp.frequency.setValueAtTime(300, now);
          bp.frequency.exponentialRampToValueAtTime(2600, now + 0.36);
          bp.frequency.exponentialRampToValueAtTime(340, now + 1.0);
          const g = ctx.createGain();
          this.env(g, now, 0.12, 0.2, 0.02, 0.8);
          noise.connect(bp);
          bp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 1.25);
        }
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(104, now);
        sub.frequency.exponentialRampToValueAtTime(49, now + 0.9);
        this.env(sg, now, 0.1, 0.16, 0, 0.8);
        sub.connect(sg);
        sg.connect(out);
        sub.start(now);
        sub.stop(now + 1.2);
        break;
      }
      case 'activate': {
        // rising harmonic + chime + air shimmer
        [110, 164.8, 220].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 2 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(f * 0.5, now);
          osc.frequency.exponentialRampToValueAtTime(f, now + 1.2);
          this.env(g, now, 0.35, 0.07, 0.1, 0.9);
          osc.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 2.4);
        });
        [659.25, 987.77, 1318.5].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          const t = now + 0.75 + i * 0.13;
          this.env(g, t, 0.04, 0.045, 0, 1.4);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 1.7);
        });
        const noise = this.noiseSource();
        if (noise) {
          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.Q.value = 0.7;
          hp.frequency.setValueAtTime(900, now);
          hp.frequency.exponentialRampToValueAtTime(3600, now + 1.4);
          const g = ctx.createGain();
          this.env(g, now, 0.7, 0.06, 0.1, 1.0);
          noise.connect(hp);
          hp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 2.6);
        }
        break;
      }
      case 'surge': {
        // energy wave travelling through the universe
        const noise = this.noiseSource();
        if (noise) {
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.Q.value = 2.2;
          lp.frequency.setValueAtTime(160, now);
          lp.frequency.exponentialRampToValueAtTime(5200, now + 1.1);
          lp.frequency.exponentialRampToValueAtTime(240, now + 2.6);
          const g = ctx.createGain();
          this.env(g, now, 0.9, 0.28, 0.15, 1.7);
          noise.connect(lp);
          lp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 3.4);
        }
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 1.6);
        this.env(g, now, 0.8, 0.2, 0.1, 1.4);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 3.0);
        break;
      }
      case 'boom': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(64, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 1.4);
        this.env(g, now, 0.012, 0.36, 0.05, 1.6);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.0);
        break;
      }
      case 'reveal': {
        // 1. sub impact
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(52, now);
        sub.frequency.exponentialRampToValueAtTime(36.7, now + 2.6);
        this.env(sg, now, 0.02, 0.5, 0.12, 3.4);
        sub.connect(sg);
        sg.connect(out);
        sub.start(now);
        sub.stop(now + 4.2);

        // 2. air / impact wash
        const noise = this.noiseSource();
        if (noise) {
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(4200, now);
          lp.frequency.exponentialRampToValueAtTime(160, now + 1.6);
          const g = ctx.createGain();
          this.env(g, now, 0.03, 0.24, 0.05, 2.2);
          noise.connect(lp);
          lp.connect(g);
          g.connect(out);
          noise.start(now);
          noise.stop(now + 2.8);
        }

        // 3. warm, resolved D-major colour moving from D minor tension
        const chord = [73.42, 110, 146.83, 185, 220, 293.66, 369.99, 440];
        const padGain = ctx.createGain();
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(600, now);
        lp.frequency.exponentialRampToValueAtTime(2600, now + 1.4);
        lp.frequency.setTargetAtTime(1100, now + 2.2, 1.6);
        padGain.gain.setValueAtTime(0.0001, now);
        padGain.gain.linearRampToValueAtTime(0.9, now + 0.22);
        padGain.gain.setTargetAtTime(0.5, now + 0.8, 1.6);
        padGain.gain.setTargetAtTime(0.0001, now + 4.2, 1.4);
        chord.forEach((f, i) => {
          [0, 1].forEach((voice) => {
            const osc = ctx.createOscillator();
            osc.type = voice === 0 ? 'triangle' : 'sawtooth';
            osc.frequency.value = f * (voice === 0 ? 1 : 1.003);
            osc.detune.value = (i % 2 === 0 ? -1 : 1) * (voice === 0 ? 3 : 7);
            const g = ctx.createGain();
            g.gain.value = (voice === 0 ? 0.09 : 0.028) / (1 + i * 0.22);
            osc.connect(g);
            g.connect(padGain);
            osc.start(now);
            osc.stop(now + 7.2);
          });
        });
        padGain.connect(lp);
        lp.connect(out);

        // 4. shimmering high partials
        [1174.66, 1760, 2349.32].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          const t = now + 0.25 + i * 0.22;
          this.env(g, t, 0.7, 0.036 / (1 + i * 0.5), 0.25, 3.6);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 5.0);
        });

        // 5. soft rise before the lock — the "breath in"
        const rise = ctx.createOscillator();
        const rg = ctx.createGain();
        rise.type = 'sine';
        rise.frequency.setValueAtTime(146.83, now - 0.9);
        rise.frequency.exponentialRampToValueAtTime(587.33, now - 0.05);
        rg.gain.setValueAtTime(0.0001, Math.max(now - 0.95, 0));
        rg.gain.linearRampToValueAtTime(0.06, now - 0.05);
        rg.gain.linearRampToValueAtTime(0.0001, now + 0.08);
        rise.connect(rg);
        rg.connect(out);
        rise.start(Math.max(now - 0.95, 0));
        rise.stop(now + 0.15);
        break;
      }
    }
  }
}

export const audio = new AudioEngine();

/* ------------------------------------------------------------------ */
/* Moods                                                               */
/* ------------------------------------------------------------------ */

export const MOODS: Record<string, AudioMood> = {
  'first-contact': { root: 55, filter: 300, air: 0.08, shimmer: 0.18, mech: 0, sub: 0.3 },
  signal: { root: 55, filter: 300, air: 0.06, shimmer: 0.18, mech: 0, sub: 0.3 },
  birth: { root: 49, filter: 460, air: 0.12, shimmer: 0.62, mech: 0, sub: 0.34 },
  connection: { root: 65.41, filter: 760, air: 0.08, shimmer: 0.46, mech: 0.05, sub: 0.2 },
  void: { root: 55, filter: 420, air: 0.06, shimmer: 0.3, mech: 0.08, sub: 0.26 },
  core: { root: 65.41, filter: 640, air: 0.05, shimmer: 0.5, mech: 0.16, sub: 0.22 },
  domains: { root: 73.42, filter: 540, air: 0.07, shimmer: 0.45, mech: 0.06, sub: 0.2 },
  intelligence: { root: 65.41, filter: 700, air: 0.05, shimmer: 0.55, mech: 0.1, sub: 0.18 },
  data: { root: 82.41, filter: 900, air: 0.12, shimmer: 0.42, mech: 0.04, sub: 0.16 },
  machine: { root: 49, filter: 420, air: 0.04, shimmer: 0.2, mech: 0.75, sub: 0.28 },
  cosmic: { root: 55, filter: 480, air: 0.1, shimmer: 0.85, mech: 0, sub: 0.24 },
  digital: { root: 73.42, filter: 760, air: 0.06, shimmer: 0.5, mech: 0.2, sub: 0.18 },
  quantum: { root: 87.31, filter: 1100, air: 0.08, shimmer: 0.75, mech: 0.05, sub: 0.14 },
  creation: { root: 61.74, filter: 620, air: 0.06, shimmer: 0.4, mech: 0.3, sub: 0.24 },
  vault: { root: 61.74, filter: 500, air: 0.1, shimmer: 0.36, mech: 0.05, sub: 0.2 },
  forge: { root: 55, filter: 380, air: 0.05, shimmer: 0.26, mech: 0.42, sub: 0.28 },
  future: { root: 73.42, filter: 620, air: 0.08, shimmer: 0.5, mech: 0.08, sub: 0.2 },
  truth: { root: 49, filter: 280, air: 0.07, shimmer: 0.22, mech: 0.12, sub: 0.34 },
  reveal: { root: 55, filter: 320, air: 0.07, shimmer: 0.3, mech: 0.08, sub: 0.3 },
  revelation: { root: 73.42, filter: 1150, air: 0.08, shimmer: 0.85, mech: 0, sub: 0.22 },
  human: { root: 82.41, filter: 950, air: 0.09, shimmer: 0.38, mech: 0, sub: 0.18 },
  portal: { root: 65.41, filter: 720, air: 0.07, shimmer: 0.48, mech: 0.06, sub: 0.2 },
};

export function moodForScene(scene: string, revealed = false): AudioMood {
  if (scene === 'revelation') return revealed ? MOODS.revelation : MOODS.reveal;
  return MOODS[scene] ?? MOODS.domains;
}
