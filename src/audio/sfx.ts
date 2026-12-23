import { VfxType } from '../types';

type BgmMode = 'none' | 'explore' | 'battle' | 'boss';

// Classical Chinese pentatonic scale (D major/yu pentatonic: D E F# A B)
const EXPLORE_MELODY = [
  293.66, 329.63, 369.99, 440.0, 493.88, 440.0, 369.99, 329.63,
  293.66, 0, 440.0, 369.99, 329.63, 293.66, 0, 329.63,
  369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 440.0, 0,
];

const BATTLE_MELODY = [
  293.66, 293.66, 369.99, 440.0, 493.88, 440.0, 369.99, 329.63,
  293.66, 440.0, 587.33, 493.88, 440.0, 369.99, 440.0, 587.33,
];

// Heroic D-minor pentatonic (D F G A C D5) for Boss / Tower / Tournament battles
const BOSS_MELODY = [
  293.66, 0, 349.23, 392.0, 440.0, 440.0, 523.25, 440.0,
  587.33, 523.25, 440.0, 392.0, 349.23, 392.0, 440.0, 293.66,
  293.66, 349.23, 440.0, 523.25, 587.33, 523.25, 698.46, 587.33,
  523.25, 440.0, 392.0, 440.0, 349.23, 329.63, 293.66, 0,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private bgmMode: BgmMode = 'none';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private beep(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  private sweep(
    f1: number,
    f2: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f1), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  private noiseBurst(
    duration: number,
    volume = 0.07,
    filterFreq = 1200,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.4);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
    src.stop(start + duration);
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && !this.muted && this.bgmMode !== 'none' && this.bgmTimer === null) {
      this.startBgmTimer();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopBgmTimer();
    } else if (this.bgmMode !== 'none') {
      this.startBgmTimer();
    }
  }

  public setBgmMode(mode: BgmMode): void {
    if (this.bgmMode === mode) return;
    this.bgmMode = mode;
    this.bgmStep = 0;
    this.stopBgmTimer();
    if (!this.muted && mode !== 'none') {
      this.startBgmTimer();
    }
  }

  private stopBgmTimer(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmTimer(): void {
    if (typeof window === 'undefined' || this.bgmTimer !== null || this.muted) return;
    const interval =
      this.bgmMode === 'boss' ? 195 : this.bgmMode === 'battle' ? 220 : 500;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || this.bgmMode === 'none') {
        this.stopBgmTimer();
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!this.ctx || this.ctx.state !== 'running') return;

      if (this.bgmMode === 'explore') {
        const freq = EXPLORE_MELODY[this.bgmStep % EXPLORE_MELODY.length];
        if (freq > 0) {
          // Soft guzheng pluck + octave harmonic shimmer + bamboo-flute fifth sustain
          this.beep(freq, 0.44, 'triangle', 0.022, 0);
          this.beep(freq * 2, 0.16, 'sine', 0.008, 0.02);
          if (this.bgmStep % 4 === 0) {
            this.beep(freq * 0.5, 0.95, 'sine', 0.017, 0);
            this.beep(freq * 0.75, 0.8, 'sine', 0.01, 0.08);
          }
        }
      } else if (this.bgmMode === 'battle') {
        const freq = BATTLE_MELODY[this.bgmStep % BATTLE_MELODY.length];
        if (freq > 0) {
          this.beep(freq, 0.16, 'triangle', 0.025, 0);
        }
        if (this.bgmStep % 2 === 0) {
          this.sweep(this.bgmStep % 4 === 0 ? 115 : 132, 48, 0.11, 'sine', 0.032, 0);
        } else {
          this.noiseBurst(0.035, 0.014, 2400, 0);
        }
      } else if (this.bgmMode === 'boss') {
        const freq = BOSS_MELODY[this.bgmStep % BOSS_MELODY.length];
        if (freq > 0) {
          this.beep(freq, 0.18, 'triangle', 0.028, 0);
          if (this.bgmStep % 2 === 0) {
            this.beep(freq * 0.5, 0.22, 'sawtooth', 0.011, 0);
          }
        }
        // Heavy taiko pulse + low brass fifth drone + ceremonial gong shimmer
        if (this.bgmStep % 2 === 0) {
          this.sweep(this.bgmStep % 4 === 0 ? 120 : 140, 42, 0.14, 'sine', 0.038, 0);
        } else {
          this.noiseBurst(0.032, 0.016, 2200, 0);
        }
        if (this.bgmStep % 8 === 0) {
          this.beep(146.83, 0.75, 'sawtooth', 0.012, 0);
          this.beep(220.0, 0.75, 'triangle', 0.012, 0.02);
        }
        if (this.bgmStep % 16 === 0) {
          this.noiseBurst(0.28, 0.025, 900, 0);
          this.beep(293.66, 0.45, 'triangle', 0.028, 0);
        }
      }
      this.bgmStep += 1;
    }, interval);
  }

  playUiClick(): void {
    this.beep(580, 0.05, 'triangle', 0.06);
  }

  playStep(): void {
    this.beep(150, 0.03, 'triangle', 0.028);
  }

  playEncounter(): void {
    this.beep(280, 0.08, 'sawtooth', 0.08, 0);
    this.beep(390, 0.08, 'sawtooth', 0.08, 0.08);
    this.beep(540, 0.14, 'square', 0.09, 0.16);
  }

  playHit(): void {
    this.beep(160, 0.08, 'sawtooth', 0.09, 0);
    this.beep(110, 0.1, 'square', 0.07, 0.05);
  }

  playSkill(): void {
    this.beep(440, 0.07, 'triangle', 0.08, 0);
    this.beep(659.25, 0.09, 'triangle', 0.08, 0.05);
    this.beep(880, 0.18, 'sine', 0.09, 0.11);
  }

  playResonanceBurst(): void {
    // Deep bass boom + radiant pentatonic chord arpeggio
    this.beep(110, 0.36, 'sawtooth', 0.09, 0);
    const notes = [293.66, 369.99, 440, 587.33, 739.99, 880];
    notes.forEach((n, idx) => {
      this.beep(n, 0.24, 'triangle', 0.08, idx * 0.045);
    });
  }

  playFusionBurst(): void {
    // Dramatic low resonant swell + 7-note ascending D-pentatonic fanfare chord
    this.beep(73.42, 0.55, 'sawtooth', 0.1, 0);
    this.beep(146.83, 0.45, 'triangle', 0.09, 0.06);
    const fanfare = [293.66, 369.99, 440.0, 493.88, 587.33, 739.99, 880.0];
    fanfare.forEach((n, idx) => {
      this.beep(n, 0.32, idx >= 5 ? 'sine' : 'triangle', 0.085, 0.08 + idx * 0.055);
    });
  }

  playHeal(): void {
    this.beep(523, 0.08, 'sine', 0.08, 0);
    this.beep(659, 0.08, 'sine', 0.08, 0.08);
    this.beep(784, 0.15, 'sine', 0.08, 0.16);
  }

  playAwaken(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.beep(n, 0.12, 'triangle', 0.08, idx * 0.08);
    });
  }

  playRingAbsorb(): void {
    const notes = [330, 440, 554, 659, 880];
    notes.forEach((n, idx) => {
      this.beep(n, 0.14, 'sine', 0.09, idx * 0.09);
    });
  }

  playLevelUp(): void {
    this.beep(523, 0.09, 'square', 0.07, 0);
    this.beep(659, 0.09, 'square', 0.07, 0.09);
    this.beep(784, 0.09, 'square', 0.07, 0.18);
    this.beep(1046, 0.22, 'triangle', 0.09, 0.27);
  }

  playFail(): void {
    this.beep(300, 0.12, 'sawtooth', 0.08, 0);
    this.beep(220, 0.15, 'sawtooth', 0.08, 0.12);
    this.beep(150, 0.25, 'sawtooth', 0.08, 0.26);
  }

  playBreakInterrupt(): void {
    this.noiseBurst(0.14, 0.1, 2400, 0);
    this.sweep(1320, 320, 0.18, 'sawtooth', 0.085, 0.02);
    this.beep(880, 0.22, 'triangle', 0.075, 0.08);
  }

  playBossPhase2(): void {
    this.noiseBurst(0.32, 0.1, 680, 0);
    this.sweep(110, 55, 0.48, 'sawtooth', 0.11, 0);
    this.sweep(293.66, 440, 0.36, 'triangle', 0.09, 0.08);
    this.beep(587.33, 0.42, 'triangle', 0.075, 0.18);
  }

  playSynergyCombo(): void {
    this.beep(659.25, 0.11, 'triangle', 0.075, 0);
    this.beep(987.77, 0.14, 'sine', 0.075, 0.05);
    this.beep(1318.5, 0.2, 'triangle', 0.065, 0.1);
  }

  playSkillByVfx(vfxType: VfxType, _soulId?: string | null, isBurst = false): void {
    if (isBurst) {
      this.sweep(140, 52, 0.42, 'sawtooth', 0.095, 0);
    }
    switch (vfxType) {
      case 'slash':
        this.sweep(1600, 420, 0.14, 'sawtooth', 0.065, 0);
        this.noiseBurst(0.1, 0.06, 3200, 0.01);
        this.sweep(1950, 580, 0.13, 'triangle', 0.06, 0.08);
        break;
      case 'hammer':
        this.sweep(180, 42, 0.34, 'sine', 0.14, 0);
        this.noiseBurst(0.22, 0.1, 320, 0.04);
        this.sweep(240, 68, 0.22, 'square', 0.055, 0.02);
        break;
      case 'fire':
        this.noiseBurst(0.28, 0.09, 900, 0);
        this.sweep(280, 920, 0.22, 'sawtooth', 0.05, 0);
        this.sweep(880, 260, 0.2, 'triangle', 0.055, 0.12);
        break;
      case 'pierce':
        this.sweep(2200, 680, 0.1, 'square', 0.055, 0);
        this.noiseBurst(0.12, 0.08, 2600, 0.03);
        this.beep(1040, 0.1, 'triangle', 0.055, 0.07);
        break;
      case 'vine':
        this.sweep(420, 980, 0.12, 'triangle', 0.065, 0);
        this.noiseBurst(0.14, 0.06, 1500, 0.06);
        this.sweep(720, 340, 0.12, 'sine', 0.06, 0.11);
        break;
      case 'poison':
        this.sweep(240, 520, 0.12, 'sine', 0.06, 0);
        this.sweep(560, 190, 0.18, 'triangle', 0.06, 0.08);
        this.noiseBurst(0.16, 0.05, 1100, 0.05);
        break;
      case 'shadow':
        this.sweep(920, 180, 0.14, 'sawtooth', 0.06, 0);
        this.sweep(1240, 240, 0.14, 'sawtooth', 0.055, 0.07);
        this.noiseBurst(0.12, 0.05, 2200, 0.04);
        break;
      case 'shield':
        this.beep(523.25, 0.18, 'sine', 0.065, 0);
        this.beep(659.25, 0.2, 'sine', 0.065, 0.05);
        this.beep(783.99, 0.28, 'triangle', 0.07, 0.1);
        break;
      case 'light':
        this.beep(440, 0.24, 'triangle', 0.06, 0);
        this.beep(659.25, 0.26, 'sine', 0.065, 0.04);
        this.beep(880, 0.32, 'sine', 0.07, 0.09);
        if (isBurst) this.beep(1174.66, 0.36, 'triangle', 0.06, 0.14);
        break;
    }
  }
}

export const sfx = new SoundEngine();
