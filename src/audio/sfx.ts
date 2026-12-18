class SoundEngine {
  private ctx: AudioContext | null = null;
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

  playUiClick(): void {
    this.beep(580, 0.05, 'triangle', 0.06);
  }

  playStep(): void {
    this.beep(150, 0.03, 'triangle', 0.03);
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
    this.beep(440, 0.07, 'square', 0.07, 0);
    this.beep(660, 0.09, 'square', 0.07, 0.06);
    this.beep(880, 0.14, 'triangle', 0.08, 0.13);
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
}

export const sfx = new SoundEngine();
